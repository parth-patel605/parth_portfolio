-- ============================================================================
--  CMS audit cleanup, round 2 — same rule as 006: no column may exist with
--  no admin field and no frontend consumer.
--
--    about_stats.icon          — had a full 7-option admin Select field, but
--                                 the About strip renders value/label as
--                                 plain text only; there is no icon slot in
--                                 the markup at all.
--
--  projects.description and projects.gallery were dropped here too in the
--  original version of this migration, for the same reason. Migration 009
--  re-adds both: a dedicated Project Details page (/projects/[slug]) now
--  renders the full description and a real screenshot gallery, so they have
--  a genuine admin field and a genuine frontend consumer again.
-- ============================================================================

alter table public.about_stats
  drop column if exists icon;
