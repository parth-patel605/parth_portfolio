'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCheck, Mail, MailOpen, Search, Trash2 } from 'lucide-react';
import { deleteMessage, markAllRead, setMessageRead } from '@/lib/mutations/messages';
import type { ContactMessageRow, EmailStatus } from '@/types/database.types';
import { Badge, Button, ConfirmDialog, Panel, inputClass } from '@/components/admin/ui';
import { cn, formatDateTime } from '@/lib/utils';

type Filter = 'all' | 'unread' | 'read' | 'failed';

/** Delivery state of the notification email for a message. */
const EMAIL_STATUS: Record<EmailStatus, { label: string; tone: 'green' | 'amber' | 'slate' }> = {
  delivered: { label: 'Delivered', tone: 'green' },
  failed: { label: 'Failed', tone: 'amber' },
  pending: { label: 'Pending', tone: 'slate' },
};

export function MessagesClient({
  rows,
  loadError,
}: {
  rows: ContactMessageRow[];
  loadError: string | null;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ContactMessageRow | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((m) => {
      if (filter === 'unread' && m.is_read) return false;
      if (filter === 'read' && !m.is_read) return false;
      if (filter === 'failed' && m.email_status !== 'failed') return false;
      if (!q) return true;
      return [m.name, m.email, m.subject ?? '', m.message]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [rows, query, filter]);

  const unread = rows.filter((m) => !m.is_read).length;

  async function toggleRead(m: ContactMessageRow) {
    setBusyId(m.id);
    const result = await setMessageRead(m.id, !m.is_read);
    setBusyId(null);
    setNote({ ok: result.ok, text: result.message });
    if (result.ok) router.refresh();
  }

  async function onDelete() {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    const result = await deleteMessage(pendingDelete.id);
    setBusyId(null);
    setPendingDelete(null);
    setNote({ ok: result.ok, text: result.message });
    if (result.ok) router.refresh();
  }

  async function onMarkAll() {
    const result = await markAllRead();
    setNote({ ok: result.ok, text: result.message });
    if (result.ok) router.refresh();
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white">Messages</h1>
          <p className="mt-1 text-[13px] text-slate-400">
            {rows.length} total · {unread} unread
          </p>
        </div>
        {unread > 0 ? (
          <Button type="button" variant="ghost" onClick={onMarkAll}>
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        ) : null}
      </div>

      {loadError ? (
        <p className="mb-4 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-[12.5px] text-amber-200">
          {loadError}
        </p>
      ) : null}

      {note ? (
        <p
          role="status"
          aria-live="polite"
          className={cn(
            'mb-4 rounded-lg border px-3 py-2.5 text-[12.5px]',
            note.ok
              ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/25 bg-rose-500/10 text-rose-300',
          )}
        >
          {note.text}
        </p>
      ) : null}

      <Panel>
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, subject or body…"
              aria-label="Search messages"
              className={cn(inputClass, 'pl-9')}
            />
          </div>
          {(['all', 'unread', 'read', 'failed'] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                'rounded-lg px-3.5 py-2 text-[12.5px] font-semibold capitalize transition',
                filter === f
                  ? 'bg-violet-600 text-white'
                  : 'border border-white/10 bg-white/5 text-slate-400 hover:text-white',
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="py-10 text-center text-[13px] text-slate-500">
            {rows.length === 0
              ? 'No messages yet. Submissions from the contact form land here.'
              : 'Nothing matches that filter.'}
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {visible.map((m) => {
              const open = expanded === m.id;
              return (
                <li key={m.id} className="py-3">
                  <div className="flex flex-wrap items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : m.id)}
                      aria-expanded={open}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        {!m.is_read ? (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                        ) : null}
                        <p
                          className={cn(
                            'truncate text-[13.5px]',
                            m.is_read ? 'font-medium text-slate-300' : 'font-bold text-white',
                          )}
                        >
                          {m.subject || '(no subject)'}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                        {m.name} · {m.email} ·{' '}
                        {formatDateTime(m.created_at)}
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {/* Delivery state of the notification email for this message. */}
                      <Badge tone={EMAIL_STATUS[m.email_status]?.tone ?? 'slate'}>
                        {EMAIL_STATUS[m.email_status]?.label ?? m.email_status}
                      </Badge>
                      <Badge tone={m.is_read ? 'slate' : 'violet'}>
                        {m.is_read ? 'Read' : 'New'}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => toggleRead(m)}
                        disabled={busyId === m.id}
                        aria-label={m.is_read ? 'Mark unread' : 'Mark read'}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                      >
                        {m.is_read ? (
                          <Mail className="h-4 w-4" />
                        ) : (
                          <MailOpen className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(m)}
                        aria-label="Delete message"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {open ? (
                    <div className="mt-3 rounded-lg border border-white/10 bg-black/20 p-4">
                      {/* Rendered as text, never HTML — a submitted <script> is inert. */}
                      <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-slate-300">
                        {m.message}
                      </p>

                      {/* Redacted SMTP response, so a misconfiguration is
                          diagnosable without reading server logs. */}
                      {m.email_status === 'failed' && m.email_error ? (
                        <p className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11.5px] leading-relaxed text-amber-200">
                          <span className="font-bold">Email delivery failed:</span>{' '}
                          <span className="break-words font-mono">{m.email_error}</span>
                        </p>
                      ) : null}
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent(
                          `Re: ${m.subject ?? 'your message'}`,
                        )}`}
                        className="mt-3 inline-block text-[12.5px] font-semibold text-violet-300 hover:text-violet-200"
                      >
                        Reply by email →
                      </a>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this message?"
        body={`The message from ${pendingDelete?.name ?? ''} will be permanently removed.`}
        loading={busyId === pendingDelete?.id}
        onConfirm={onDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
