-- ============================================================================
--  Reinstate about.image_url
--
--  Migration 006 dropped this column, correctly at the time: the About
--  section rendered a decorative "</>" tile and nothing read the value, so an
--  admin upload control for it would have been a field with no visible
--  effect.
--
--  That is no longer true. The About visual is now a real photo card fed
--  from the dashboard, so the column has a rendering consumer and an admin
--  field again. Nullable with no default: when it is empty the card falls
--  back to the monogram treatment rather than a broken image.
-- ============================================================================

alter table public.about
  add column if not exists image_url text;
