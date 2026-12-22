CREATE TABLE public.ai_provider_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_id uuid NOT NULL,
  user_id uuid NOT NULL,
  feature text NOT NULL,
  model text,
  input_tokens integer CHECK (input_tokens IS NULL OR input_tokens >= 0),
  output_tokens integer CHECK (output_tokens IS NULL OR output_tokens >= 0),
  total_tokens integer CHECK (total_tokens IS NULL OR total_tokens >= 0),
  cost_usd numeric(12,6) CHECK (cost_usd IS NULL OR cost_usd >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_provider_usage_created_idx ON public.ai_provider_usage (created_at);
CREATE INDEX ai_provider_usage_admission_idx ON public.ai_provider_usage (admission_id);
GRANT ALL ON public.ai_provider_usage TO service_role;
ALTER TABLE public.ai_provider_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read reported AI usage" ON public.ai_provider_usage FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
GRANT SELECT ON public.ai_provider_usage TO authenticated;

-- Stores only what the AI service reported for one answer. Missing or invalid figures stay empty.
CREATE OR REPLACE FUNCTION public.record_ai_provider_usage(_admission_id uuid, _model text, _input integer, _output integer, _total integer, _cost numeric)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE a public.ai_admissions%ROWTYPE;
BEGIN
  IF _admission_id IS NULL THEN RETURN false; END IF;
  SELECT * INTO a FROM public.ai_admissions WHERE id = _admission_id;
  IF NOT FOUND THEN RETURN false; END IF;
  IF nullif(btrim(coalesce(_model, '')), '') IS NULL AND _input IS NULL AND _output IS NULL AND _total IS NULL AND _cost IS NULL THEN RETURN false; END IF;
  INSERT INTO public.ai_provider_usage(admission_id, user_id, feature, model, input_tokens, output_tokens, total_tokens, cost_usd)
    VALUES (a.id, a.user_id, a.feature, nullif(left(btrim(coalesce(_model, '')), 120), ''),
      CASE WHEN _input >= 0 THEN _input END, CASE WHEN _output >= 0 THEN _output END, CASE WHEN _total >= 0 THEN _total END, CASE WHEN _cost >= 0 THEN _cost END);
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_ai_provider_usage(uuid,text,integer,integer,integer,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ai_provider_usage(uuid,text,integer,integer,integer,numeric) TO service_role;

-- Per feature and model: how many AI calls were made, how many of them came with reported figures, and the reported sums.
-- A row with no model is the calls for which nothing was reported. Sums are empty, never zero, when nothing was reported.
CREATE OR REPLACE FUNCTION public.admin_ai_usage_report(_days integer DEFAULT 30)
 RETURNS TABLE(feature text, model text, calls integer, calls_with_tokens integer, input_tokens bigint, output_tokens bigint, calls_with_cost integer, cost_usd numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d integer := least(greatest(coalesce(_days, 30), 1), 366);
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  WITH made AS (
    SELECT a.feature AS f, coalesce(sum(a.provider_calls), 0)::int AS n FROM public.ai_admissions a WHERE a.created_at >= now() - make_interval(days => d) GROUP BY a.feature
  ), rep AS (
    SELECT u.feature AS f, u.model AS m, count(*)::int AS n,
      count(*) FILTER (WHERE u.input_tokens IS NOT NULL OR u.output_tokens IS NOT NULL)::int AS nt,
      sum(u.input_tokens)::bigint AS i, sum(u.output_tokens)::bigint AS o,
      count(*) FILTER (WHERE u.cost_usd IS NOT NULL)::int AS nc, sum(u.cost_usd) AS c
    FROM public.ai_provider_usage u WHERE u.created_at >= now() - make_interval(days => d) GROUP BY u.feature, u.model
  ), tot AS (SELECT r.f, sum(r.n)::int AS n FROM rep r GROUP BY r.f)
  SELECT r.f, r.m, r.n, r.nt, r.i, r.o, r.nc, r.c FROM rep r
  UNION ALL
  SELECT m.f, NULL::text, (m.n - coalesce(t.n, 0)), 0, NULL::bigint, NULL::bigint, 0, NULL::numeric
    FROM made m LEFT JOIN tot t ON t.f = m.f WHERE m.n - coalesce(t.n, 0) > 0
  ORDER BY 1, 2 NULLS LAST;
END $$;
REVOKE ALL ON FUNCTION public.admin_ai_usage_report(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_usage_report(integer) TO authenticated, service_role;

-- Pen names: private and off until the member switches one on.
ALTER TABLE public.profiles ADD COLUMN pen_name text, ADD COLUMN pen_name_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_pen_name_format CHECK (pen_name IS NULL OR (pen_name ~ '^[A-Za-z0-9][A-Za-z0-9 ._-]{1,28}[A-Za-z0-9]$' AND lower(pen_name) !~ '(zodaci|admin|official|support|staff|moderator)'));
ALTER TABLE public.profiles ADD CONSTRAINT profiles_pen_name_enabled_needs_name CHECK (NOT pen_name_enabled OR pen_name IS NOT NULL);
CREATE UNIQUE INDEX profiles_pen_name_unique ON public.profiles (lower(pen_name)) WHERE pen_name IS NOT NULL;

CREATE OR REPLACE FUNCTION public.apply_pen_name() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n text;
BEGIN
  SELECT p.pen_name INTO n FROM public.profiles p WHERE p.id = NEW.author_id AND p.pen_name_enabled AND p.pen_name IS NOT NULL;
  IF n IS NOT NULL THEN NEW.author_name := n; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.apply_pen_name() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER community_posts_pen_name BEFORE INSERT ON public.community_posts FOR EACH ROW EXECUTE FUNCTION public.apply_pen_name();
CREATE TRIGGER community_replies_pen_name BEFORE INSERT ON public.community_replies FOR EACH ROW EXECUTE FUNCTION public.apply_pen_name();

-- Founder document checks: a dated record that a document was compared with a saved chapter. Fingerprints and counts only.
CREATE TABLE public.edition_document_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  area text NOT NULL CHECK (area IN ('april','shane','zac')),
  chapter_key text NOT NULL CHECK (length(chapter_key) BETWEEN 1 AND 120),
  file_name text NOT NULL CHECK (length(file_name) BETWEEN 1 AND 200),
  file_bytes integer NOT NULL CHECK (file_bytes >= 0),
  file_sha256 text NOT NULL CHECK (file_sha256 ~ '^[0-9a-f]{64}$'),
  chapter_sha256 text NOT NULL CHECK (chapter_sha256 ~ '^[0-9a-f]{64}$'),
  paragraphs_same integer NOT NULL CHECK (paragraphs_same >= 0),
  paragraphs_changed integer NOT NULL CHECK (paragraphs_changed >= 0),
  paragraphs_only_document integer NOT NULL CHECK (paragraphs_only_document >= 0),
  paragraphs_only_saved integer NOT NULL CHECK (paragraphs_only_saved >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX edition_document_checks_owner_idx ON public.edition_document_checks (owner_id, area, chapter_key, created_at DESC);
GRANT SELECT, INSERT ON public.edition_document_checks TO authenticated;
GRANT ALL ON public.edition_document_checks TO service_role;
ALTER TABLE public.edition_document_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "edition owners record document checks" ON public.edition_document_checks FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND public.owns_official_edition(area));
CREATE POLICY "owners read own document checks" ON public.edition_document_checks FOR SELECT TO authenticated USING (owner_id = auth.uid());