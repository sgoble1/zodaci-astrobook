CREATE OR REPLACE FUNCTION public.admin_ai_usage_report(_days integer DEFAULT 30)
 RETURNS TABLE(feature text, model text, calls integer, calls_with_tokens integer, input_tokens bigint, output_tokens bigint, calls_with_cost integer, cost_usd numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d integer := least(greatest(coalesce(_days, 30), 1), 366);
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  WITH rep AS (
    SELECT u.feature AS f, u.model AS m, count(*)::int AS n,
      count(*) FILTER (WHERE u.input_tokens IS NOT NULL OR u.output_tokens IS NOT NULL)::int AS nt,
      sum(u.input_tokens)::bigint AS i, sum(u.output_tokens)::bigint AS o,
      count(*) FILTER (WHERE u.cost_usd IS NOT NULL)::int AS nc, sum(u.cost_usd) AS c
    FROM public.ai_provider_usage u WHERE u.created_at >= now() - make_interval(days => d) GROUP BY u.feature, u.model
  ), missing AS (
    -- Counted per answer: the calls an admission made, less the reports saved for that same admission.
    SELECT a.feature AS f, sum(greatest(coalesce(a.provider_calls, 0) - coalesce(r.n, 0), 0))::int AS n
    FROM public.ai_admissions a
    LEFT JOIN LATERAL (SELECT count(*)::int AS n FROM public.ai_provider_usage u WHERE u.admission_id = a.id) r ON true
    WHERE a.created_at >= now() - make_interval(days => d) GROUP BY a.feature
  )
  SELECT r.f, r.m, r.n, r.nt, r.i, r.o, r.nc, r.c FROM rep r
  UNION ALL
  SELECT m.f, NULL::text, m.n, 0, NULL::bigint, NULL::bigint, 0, NULL::numeric FROM missing m WHERE m.n > 0
  ORDER BY 1, 2 NULLS LAST;
END $$;
REVOKE ALL ON FUNCTION public.admin_ai_usage_report(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_usage_report(integer) TO authenticated, service_role;

-- A record that a text was written by the server: fingerprint and where it came from. Never the text itself.
CREATE TABLE public.written_text_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_id uuid NOT NULL UNIQUE,
  owner_id uuid NOT NULL,
  feature text NOT NULL,
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
  chart_snapshot text,
  library_revision text,
  model text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX written_text_records_owner_idx ON public.written_text_records (owner_id, content_sha256);
GRANT SELECT ON public.written_text_records TO authenticated;
GRANT ALL ON public.written_text_records TO service_role;
ALTER TABLE public.written_text_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their own writing records" ON public.written_text_records FOR SELECT TO authenticated USING (owner_id = auth.uid());

CREATE OR REPLACE FUNCTION public.written_text_records_immutable() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP = 'DELETE' AND coalesce(auth.role(), '') <> 'authenticated' THEN RETURN OLD; END IF;
  RAISE EXCEPTION 'Writing records cannot be changed' USING ERRCODE = '42501';
END $$;
CREATE TRIGGER written_text_records_no_change BEFORE UPDATE OR DELETE ON public.written_text_records FOR EACH ROW EXECUTE FUNCTION public.written_text_records_immutable();

CREATE OR REPLACE FUNCTION public.record_written_text(_admission_id uuid, _sha256 text, _provenance jsonb)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE a public.ai_admissions%ROWTYPE;
BEGIN
  IF _admission_id IS NULL OR _sha256 IS NULL OR _sha256 !~ '^[0-9a-f]{64}$' THEN RETURN false; END IF;
  SELECT * INTO a FROM public.ai_admissions WHERE id = _admission_id;
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO public.written_text_records(admission_id, owner_id, feature, content_sha256, chart_snapshot, library_revision, model)
    VALUES (a.id, a.user_id, a.feature, _sha256, nullif(left(_provenance->>'chart_snapshot', 200), ''), nullif(left(_provenance->>'library_revision', 80), ''), nullif(left(_provenance->>'model', 120), ''))
    ON CONFLICT (admission_id) DO NOTHING;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.record_written_text(uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_written_text(uuid,text,jsonb) TO service_role;

-- Saves a new written page together with where it came from, so its version entry carries the same details.
CREATE OR REPLACE FUNCTION public.save_written_page(p_owner_id uuid, p_page_key text, p_section text, p_title text, p_content text, p_provenance jsonb)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE new_id uuid;
BEGIN
  IF p_owner_id IS NULL OR coalesce(p_page_key, '') = '' OR coalesce(btrim(p_content), '') = '' THEN RAISE EXCEPTION 'Nothing to save' USING ERRCODE = '22023'; END IF;
  PERFORM set_config('zodaci.reading_provenance', coalesce(p_provenance, '{}'::jsonb)::text, true);
  INSERT INTO public.generated_pages(owner_id, page_key, section, title, content, status, chart_snapshot)
    VALUES (p_owner_id, p_page_key, p_section, p_title, p_content, 'ready', nullif(left(p_provenance->>'chart_snapshot', 200), ''))
    RETURNING id INTO new_id;
  PERFORM set_config('zodaci.reading_provenance', '', true);
  RETURN new_id;
END $$;
REVOKE ALL ON FUNCTION public.save_written_page(uuid,text,text,text,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_written_page(uuid,text,text,text,text,jsonb) TO service_role;