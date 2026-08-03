-- ============================================================================
--  SMTP delivery status for contact messages
--
--  The only schema change the email feature needs. The admin inbox shows a
--  per-message delivery state, and a failed send has to stay visible after
--  the request that produced it is long gone — neither is possible without
--  persisting it, so these two columns are genuinely required rather than
--  convenient.
--
--    email_status    'pending'   — row saved, notification not sent yet
--                    'delivered' — SMTP accepted the notification
--                    'failed'    — SMTP rejected it or was unreachable
--    email_error     the SMTP response / error text for a failed send, so a
--                    misconfiguration is diagnosable from the dashboard. Only
--                    ever written from server code, and never contains
--                    credentials (see lib/email/transport.ts redaction).
--
--  Defaults to 'pending' so rows written before this migration — and any row
--  whose send never completes — read as pending rather than silently looking
--  delivered.
-- ============================================================================

alter table public.contact_messages
  add column if not exists email_status text not null default 'pending',
  add column if not exists email_error  text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'contact_messages_email_status_check'
  ) then
    alter table public.contact_messages
      add constraint contact_messages_email_status_check
      check (email_status in ('pending', 'delivered', 'failed'));
  end if;
end $$;

-- The inbox filters on this, and a partial index keeps the common
-- "show me what failed" lookup cheap without indexing every delivered row.
create index if not exists contact_messages_email_status_idx
  on public.contact_messages (email_status)
  where email_status <> 'delivered';

-- ---------------------------------------------------------------------------
--  record_email_status()
--
--  A visitor submitting the form is anon. Anon may INSERT a message but has
--  no UPDATE policy — correctly, since it must never edit an inbox — yet the
--  send happens after the insert and its outcome has to be written back.
--  This function is the only way anon can touch that column, and it is
--  deliberately narrow:
--
--    * writes email_status/email_error and nothing else
--    * one-way: only a row still 'pending' can transition, so a delivered or
--      failed result cannot be overwritten or replayed
--    * expires after 10 minutes, so an id leaked later is useless
--    * rejects any status outside the two terminal values
--
--  Worst case for a caller who somehow guesses a fresh row's uuid is marking
--  one message failed instead of delivered. No message content is readable
--  or writable through it.
-- ---------------------------------------------------------------------------
create or replace function public.record_email_status(
  message_id uuid,
  status     text,
  error_text text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if status not in ('delivered', 'failed') then
    raise exception 'Invalid email status: %', status using errcode = '22023';
  end if;

  update public.contact_messages
     set email_status = status,
         -- Cap it: an SMTP server can return a very long response, and this
         -- is only ever read as a diagnostic hint in the dashboard.
         email_error  = left(error_text, 500)
   where id = message_id
     and email_status = 'pending'
     and created_at > now() - interval '10 minutes';
end;
$$;

revoke all on function public.record_email_status(uuid, text, text) from public;
grant execute on function public.record_email_status(uuid, text, text) to anon, authenticated;
