-- ============================================================================
--  About headline from the CMS
--
--  The section heading was three hardcoded strings in about.tsx:
--
--      Turning Ideas
--      Into <gradient>Powerful Digital Solutions</gradient>
--
--  Split into three columns rather than one, because the third is styled
--  differently (the two-tone gradient treatment) and a single string could
--  not express where that highlight begins without embedding markup in the
--  content — which would put HTML in the database and force the renderer to
--  trust it.
--
--  Seeded with the exact wording that was hardcoded, so applying this
--  migration changes nothing visually until the values are edited.
-- ============================================================================

alter table public.about
  add column if not exists headline_line_1   text,
  add column if not exists headline_line_2   text,
  add column if not exists headline_highlight text;

update public.about
   set headline_line_1   = coalesce(headline_line_1, 'Turning Ideas'),
       headline_line_2   = coalesce(headline_line_2, 'Into'),
       headline_highlight = coalesce(headline_highlight, 'Powerful Digital Solutions');
