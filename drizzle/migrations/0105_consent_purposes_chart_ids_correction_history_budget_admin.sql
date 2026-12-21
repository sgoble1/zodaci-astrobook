ALTER TABLE public.personal_context ADD COLUMN purposes text[];
ALTER TABLE public.personal_context ADD CONSTRAINT personal_context_purposes_known
  CHECK (purposes IS NULL OR purposes <@ ARRAY['readings','consult','audio','studio']::text[]);
COMMENT ON COLUMN public.personal_context.purposes IS 'Uses the owner allowed for this note (readings, consult, audio, studio). NULL = every use, the meaning use_in_generation had before purposes existed. Only read when use_in_generation is true.';

ALTER TABLE public.library_items ADD COLUMN chart_snapshot text;
ALTER TABLE public.book_orders ADD COLUMN chart_snapshot text;
ALTER TABLE public.comic_issues ADD COLUMN chart_snapshot text;
COMMENT ON COLUMN public.library_items.chart_snapshot IS 'Chart id (birth facts hash + calculation version) the piece was made from; NULL when not recorded.';
COMMENT ON COLUMN public.book_orders.chart_snapshot IS 'Chart id of the birth details the frozen manuscript was written from; NULL for orders placed before this was recorded.';
COMMENT ON COLUMN public.comic_issues.chart_snapshot IS 'Chart id of the subscriber birth details the issue script was drafted from; NULL when not recorded.';

CREATE TABLE public.archive_correction_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  area text NOT NULL CHECK (area IN ('april','shane','zac')),
  chapter_key text NOT NULL CHECK (length(chapter_key) BETWEEN 1 AND 120),
  source_checksum text NOT NULL CHECK (length(source_checksum) BETWEEN 8 AND 80),
  chart_snapshot text NOT NULL CHECK (length(chart_snapshot) BETWEEN 8 AND 80),
  notes jsonb NOT NULL CHECK (jsonb_typeof(notes) = 'array' AND pg_column_size(notes) < 200000),
  differs integer NOT NULL DEFAULT 0 CHECK (differs >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, area, chapter_key, source_checksum, chart_snapshot)
);
GRANT SELECT, INSERT ON public.archive_correction_notes TO authenticated;
GRANT ALL ON public.archive_correction_notes TO service_role;
ALTER TABLE public.archive_correction_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners read own correction history" ON public.archive_correction_notes FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "edition owners add correction history" ON public.archive_correction_notes FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid() AND public.owns_official_edition(area));
COMMENT ON TABLE public.archive_correction_notes IS 'Append-only history of comparisons between an archive chapter (identified by a checksum of its text, never the text) and the owner''s calculated chart. No update or delete policy: entries are never changed, and the chapters are never edited from here.';

CREATE FUNCTION public.admin_ai_budget_overview()
RETURNS TABLE(feature text, enabled boolean, user_daily_cap integer, unlimited_daily_cap integer, global_daily_cap integer, updated_at timestamptz, used_24h integer, members_24h integer, reserved_now integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  WITH used AS (
    SELECT a.feature AS f,
      coalesce(sum(CASE WHEN a.status = 'released' THEN a.provider_attempts ELSE a.attempts END), 0)::int AS n,
      count(DISTINCT a.user_id)::int AS m,
      count(*) FILTER (WHERE a.status = 'reserved' AND a.expires_at >= now())::int AS r
    FROM public.ai_admissions a WHERE a.created_at >= now() - interval '24 hours' GROUP BY a.feature
  ), names AS (SELECT b.feature AS f FROM public.ai_budgets b UNION SELECT u.f FROM used u)
  SELECT n.f, coalesce(b.enabled, d.enabled), coalesce(b.user_daily_cap, d.user_daily_cap), coalesce(b.unlimited_daily_cap, d.unlimited_daily_cap),
    coalesce(b.global_daily_cap, d.global_daily_cap), b.updated_at, coalesce(u.n, 0), coalesce(u.m, 0), coalesce(u.r, 0)
  FROM names n
  LEFT JOIN public.ai_budgets b ON b.feature = n.f
  LEFT JOIN public.ai_budgets d ON d.feature = '*'
  LEFT JOIN used u ON u.f = n.f
  ORDER BY (n.f = '*') DESC, n.f;
END $$;
REVOKE ALL ON FUNCTION public.admin_ai_budget_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_budget_overview() TO authenticated;

CREATE FUNCTION public.admin_set_ai_budget(_feature text, _enabled boolean, _user_daily_cap integer, _unlimited_daily_cap integer, _global_daily_cap integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501'; END IF;
  IF _enabled IS NULL OR _user_daily_cap IS NULL OR _unlimited_daily_cap IS NULL OR _global_daily_cap IS NULL
     OR _user_daily_cap < 0 OR _unlimited_daily_cap < 0 OR _global_daily_cap < 0
     OR _user_daily_cap > 100000 OR _unlimited_daily_cap > 100000 OR _global_daily_cap > 1000000
     OR _user_daily_cap > _global_daily_cap OR _unlimited_daily_cap > _global_daily_cap THEN
    RAISE EXCEPTION 'Limits must be whole numbers from 0, and a per-member limit cannot be above the site-wide limit' USING ERRCODE = '22023';
  END IF;
  UPDATE public.ai_budgets SET enabled = _enabled, user_daily_cap = _user_daily_cap, unlimited_daily_cap = _unlimited_daily_cap,
    global_daily_cap = _global_daily_cap, updated_at = now() WHERE feature = _feature;
  IF NOT FOUND THEN RAISE EXCEPTION 'No limit row exists for that feature' USING ERRCODE = '22023'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_ai_budget(text, boolean, integer, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_ai_budget(text, boolean, integer, integer, integer) TO authenticated;