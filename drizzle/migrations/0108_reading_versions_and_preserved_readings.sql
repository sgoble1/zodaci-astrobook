CREATE TABLE public.reading_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  page_key text NOT NULL,
  version_no integer NOT NULL,
  section text NOT NULL DEFAULT 'Topic Reading',
  title text NOT NULL DEFAULT '',
  content text NOT NULL,
  content_sha256 text NOT NULL,
  status text NOT NULL CHECK (status IN ('ready','preview','hidden')),
  chart_snapshot text,
  tone text,
  library_revision text,
  model text,
  origin text NOT NULL DEFAULT 'saved' CHECK (origin IN ('saved','backfill')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, page_key, version_no)
);
GRANT SELECT ON public.reading_versions TO authenticated;
GRANT ALL ON public.reading_versions TO service_role;
ALTER TABLE public.reading_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read versions of their visible readings" ON public.reading_versions FOR SELECT TO authenticated
  USING (owner_id = auth.uid() AND status IN ('ready','preview') AND EXISTS (
    SELECT 1 FROM public.generated_pages g WHERE g.owner_id = reading_versions.owner_id AND g.page_key = reading_versions.page_key AND g.status IN ('ready','preview')));
CREATE POLICY "Admins read reading versions" ON public.reading_versions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.guard_reading_versions() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN RAISE EXCEPTION 'Reading versions cannot be changed'; END IF;
  -- Removal exists only for deleting an account's data; members and admins signed in to the app can never remove a version.
  IF coalesce(auth.role(), '') IN ('authenticated','anon') THEN RAISE EXCEPTION 'Reading versions cannot be removed'; END IF;
  RETURN OLD;
END $$;
CREATE TRIGGER reading_versions_immutable BEFORE UPDATE OR DELETE ON public.reading_versions FOR EACH ROW EXECUTE FUNCTION public.guard_reading_versions();

CREATE OR REPLACE FUNCTION public.record_reading_version() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE h text; last_hash text; last_no integer; prov jsonb; raw text;
BEGIN
  IF NEW.status NOT IN ('ready','preview','hidden') OR NEW.content = '' THEN RETURN NEW; END IF;
  h := encode(sha256(convert_to(NEW.content, 'UTF8')), 'hex');
  SELECT v.content_sha256, v.version_no INTO last_hash, last_no FROM public.reading_versions v
    WHERE v.owner_id = NEW.owner_id AND v.page_key = NEW.page_key ORDER BY v.version_no DESC LIMIT 1;
  IF last_hash IS NOT DISTINCT FROM h THEN RETURN NEW; END IF;
  raw := nullif(current_setting('zodaci.reading_provenance', true), '');
  BEGIN prov := raw::jsonb; EXCEPTION WHEN others THEN prov := NULL; END;
  INSERT INTO public.reading_versions(owner_id, page_key, version_no, section, title, content, content_sha256, status, chart_snapshot, tone, library_revision, model)
    VALUES (NEW.owner_id, NEW.page_key, coalesce(last_no, 0) + 1, NEW.section, NEW.title, NEW.content, h, NEW.status, NEW.chart_snapshot,
      left(prov->>'tone', 40), left(prov->>'library_revision', 80), left(prov->>'model', 120));
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.record_reading_version() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER generated_pages_version AFTER INSERT OR UPDATE OF content, status ON public.generated_pages FOR EACH ROW EXECUTE FUNCTION public.record_reading_version();

-- Preserve what exists today as version 1.
INSERT INTO public.reading_versions(owner_id, page_key, version_no, section, title, content, content_sha256, status, chart_snapshot, origin, created_at)
  SELECT g.owner_id, g.page_key, 1, g.section, g.title, g.content, encode(sha256(convert_to(g.content, 'UTF8')), 'hex'), g.status, g.chart_snapshot, 'backfill', g.updated_at
  FROM public.generated_pages g WHERE g.status IN ('ready','preview','hidden') AND g.content <> ''
  ON CONFLICT DO NOTHING;

-- What the earlier reading looked like when a rewrite was claimed, so it can be put back exactly.
ALTER TABLE public.topic_reading_jobs ADD COLUMN prior_status text, ADD COLUMN prior_updated_at timestamptz;

CREATE OR REPLACE FUNCTION public.claim_topic_reading_job(p_owner_id uuid, p_page_key text, p_regenerate boolean DEFAULT false)
 RETURNS TABLE(job_id uuid, job_status text, claimed boolean, quota_exceeded boolean)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE j public.topic_reading_jobs%ROWTYPE; n integer; g_status text; g_updated timestamptz; g_content text; keep_status text; keep_updated timestamptz;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(p_owner_id::text,0));
  SELECT * INTO j FROM public.topic_reading_jobs WHERE owner_id=p_owner_id AND page_key=p_page_key FOR UPDATE;
  IF FOUND AND j.status='running' AND j.updated_at>now()-interval '8 minutes' THEN RETURN QUERY SELECT j.claim_token,j.status,false,false; RETURN; END IF;
  IF FOUND AND j.status='succeeded' AND NOT p_regenerate AND EXISTS(SELECT 1 FROM public.generated_pages WHERE owner_id=p_owner_id AND page_key=p_page_key AND status IN ('ready','preview')) THEN RETURN QUERY SELECT j.claim_token,j.status,false,false; RETURN; END IF;
  SELECT count(*) INTO n FROM public.ai_usage WHERE user_id=p_owner_id AND feature='topic-reading' AND created_at>=now()-interval '24 hours';
  IF n >= (CASE WHEN public.is_shared_space_user_id(p_owner_id) THEN 200 ELSE 50 END) THEN RETURN QUERY SELECT NULL::uuid,NULL::text,false,true; RETURN; END IF;
  -- Remember an earlier finished reading. A page an interrupted writer left as "writing" keeps what was remembered before.
  SELECT g.status, g.updated_at, g.content INTO g_status, g_updated, g_content FROM public.generated_pages g WHERE g.owner_id=p_owner_id AND g.page_key=p_page_key;
  IF g_status IN ('ready','preview','hidden') AND g_content <> '' THEN keep_status := g_status; keep_updated := g_updated;
  ELSIF g_status = 'writing' AND g_content <> '' AND j.prior_status IS NOT NULL THEN keep_status := j.prior_status; keep_updated := j.prior_updated_at;
  END IF;
  INSERT INTO public.ai_usage(user_id,feature) VALUES(p_owner_id,'topic-reading');
  INSERT INTO public.topic_reading_jobs(owner_id,page_key,status,claim_token,prior_status,prior_updated_at) VALUES(p_owner_id,p_page_key,'running',gen_random_uuid(),keep_status,keep_updated)
    ON CONFLICT(owner_id,page_key) DO UPDATE SET status='running',claim_token=gen_random_uuid(),updated_at=now(),prior_status=EXCLUDED.prior_status,prior_updated_at=EXCLUDED.prior_updated_at RETURNING * INTO j;
  RETURN QUERY SELECT j.claim_token,j.status,true,false;
END
$function$;

CREATE OR REPLACE FUNCTION public.finish_topic_reading_core(p_owner_id uuid, p_page_key text, p_token uuid, p_content text, p_status text, p_birth_saved_at timestamptz, p_provenance jsonb)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE j public.topic_reading_jobs%ROWTYPE; p public.profiles%ROWTYPE; cur text; restoring boolean;
BEGIN
  SELECT * INTO j FROM public.topic_reading_jobs WHERE owner_id=p_owner_id AND page_key=p_page_key FOR UPDATE;
  IF NOT FOUND OR j.claim_token<>p_token OR j.status<>'running' THEN RETURN false; END IF;
  IF p_status NOT IN ('ready','preview','hidden','failed') THEN RAISE EXCEPTION 'Invalid terminal reading status'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id=p_owner_id FOR SHARE;
  SELECT g.content INTO cur FROM public.generated_pages g WHERE g.owner_id=p_owner_id AND g.page_key=p_page_key FOR UPDATE;
  -- No finished replacement: stopped, birth details changed, failed, or the writer handing back the earlier words.
  restoring := p.generation_cancelled OR p.onboarded_at IS DISTINCT FROM p_birth_saved_at OR p_status='failed'
    OR (j.prior_status IS NOT NULL AND p_content IS NOT DISTINCT FROM cur);
  IF restoring THEN
    UPDATE public.topic_reading_jobs SET status='failed',updated_at=now() WHERE id=j.id;
    IF j.prior_status IS NOT NULL AND coalesce(cur,'') <> '' THEN
      -- The earlier reading goes back exactly as it was: same words, same standing, same save date.
      UPDATE public.generated_pages SET status=j.prior_status, updated_at=j.prior_updated_at
        WHERE owner_id=p_owner_id AND page_key=p_page_key AND (status IS DISTINCT FROM j.prior_status OR updated_at IS DISTINCT FROM j.prior_updated_at);
    ELSE
      -- Nothing finished before: mark it failed, and never blank words that are there.
      UPDATE public.generated_pages SET status='failed',updated_at=now() WHERE owner_id=p_owner_id AND page_key=p_page_key;
    END IF;
    RETURN (p_status='failed' OR (j.prior_status IS NOT NULL AND p_content IS NOT DISTINCT FROM cur)) AND NOT (p.generation_cancelled OR p.onboarded_at IS DISTINCT FROM p_birth_saved_at);
  END IF;
  PERFORM set_config('zodaci.reading_provenance', coalesce(p_provenance, '{}'::jsonb)::text, true);
  UPDATE public.generated_pages SET content=p_content, status=p_status, updated_at=now(),
      chart_snapshot=CASE WHEN p_provenance ? 'chart_snapshot' THEN nullif(left(p_provenance->>'chart_snapshot', 200), '') ELSE chart_snapshot END
    WHERE owner_id=p_owner_id AND page_key=p_page_key;
  PERFORM set_config('zodaci.reading_provenance', '', true);
  UPDATE public.topic_reading_jobs SET status='succeeded',updated_at=now() WHERE id=j.id;
  RETURN true;
END $function$;
REVOKE ALL ON FUNCTION public.finish_topic_reading_core(uuid,text,uuid,text,text,timestamptz,jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.finish_topic_reading_job(p_owner_id uuid, p_page_key text, p_token uuid, p_content text, p_status text, p_birth_saved_at timestamp with time zone)
 RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path TO 'public'
AS $function$ SELECT public.finish_topic_reading_core(p_owner_id, p_page_key, p_token, p_content, p_status, p_birth_saved_at, NULL::jsonb) $function$;
REVOKE ALL ON FUNCTION public.finish_topic_reading_job(uuid,text,uuid,text,text,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finish_topic_reading_job(uuid,text,uuid,text,text,timestamptz) TO service_role;

CREATE OR REPLACE FUNCTION public.complete_topic_reading_job(p_owner_id uuid, p_page_key text, p_token uuid, p_content text, p_status text, p_birth_saved_at timestamptz, p_provenance jsonb)
 RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path TO 'public'
AS $function$ SELECT public.finish_topic_reading_core(p_owner_id, p_page_key, p_token, p_content, p_status, p_birth_saved_at, p_provenance) $function$;
REVOKE ALL ON FUNCTION public.complete_topic_reading_job(uuid,text,uuid,text,text,timestamptz,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_topic_reading_job(uuid,text,uuid,text,text,timestamptz,jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.claim_topic_reading_job(uuid,text,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_topic_reading_job(uuid,text,boolean) TO service_role;

CREATE INDEX reading_versions_owner_page_idx ON public.reading_versions (owner_id, page_key, version_no DESC);