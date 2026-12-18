CREATE TABLE public.ai_budgets (
  feature text PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT true,
  user_daily_cap integer NOT NULL CHECK (user_daily_cap >= 0),
  unlimited_daily_cap integer NOT NULL CHECK (unlimited_daily_cap >= 0),
  global_daily_cap integer NOT NULL CHECK (global_daily_cap >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_budgets TO authenticated;
GRANT ALL ON public.ai_budgets TO service_role;
ALTER TABLE public.ai_budgets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read ai budgets" ON public.ai_budgets FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
COMMENT ON TABLE public.ai_budgets IS 'Operational daily limits per AI feature. Row ''*'' is the default. Limits are adjustable starting values, not commercial promises.';

INSERT INTO public.ai_budgets (feature, user_daily_cap, unlimited_daily_cap, global_daily_cap) VALUES
  ('*', 50, 200, 2000),
  ('book-cover-request', 9, 9, 500),
  ('comic-art', 200, 200, 400);

CREATE TABLE public.ai_admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  feature text NOT NULL,
  idempotency_key text NOT NULL,
  mode text NOT NULL CHECK (mode IN ('credits', 'included')),
  cost integer NOT NULL CHECK (cost >= 0),
  status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'settled', 'released')),
  provider_state text NOT NULL DEFAULT 'none' CHECK (provider_state IN ('none', 'started', 'completed', 'failed', 'interrupted')),
  provider_calls integer NOT NULL DEFAULT 0,
  provider_attempts integer NOT NULL DEFAULT 0,
  attempts integer NOT NULL DEFAULT 1,
  artifact_ref text,
  usage_id uuid,
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  release_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  settled_at timestamptz,
  UNIQUE (user_id, feature, idempotency_key)
);
CREATE INDEX ai_admissions_user_created_idx ON public.ai_admissions (user_id, created_at);
CREATE INDEX ai_admissions_feature_created_idx ON public.ai_admissions (feature, created_at);
CREATE INDEX ai_admissions_open_idx ON public.ai_admissions (status, expires_at);
GRANT SELECT ON public.ai_admissions TO authenticated;
GRANT ALL ON public.ai_admissions TO service_role;
ALTER TABLE public.ai_admissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ai admissions read" ON public.ai_admissions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "admins read ai admissions" ON public.ai_admissions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
COMMENT ON TABLE public.ai_admissions IS 'One row per AI request: credit hold (status), provider activity (provider_state/calls) and the saved result it settled against (artifact_ref). Provider spend and customer charge are tracked separately.';

CREATE FUNCTION public.admit_ai_request(_user_id uuid, _feature text, _key text, _mode text DEFAULT 'credits', _gate_cost integer DEFAULT NULL, _snapshot jsonb DEFAULT '{}'::jsonb, _ttl_seconds integer DEFAULT 900)
RETURNS TABLE(admission_id uuid, outcome text, cost integer, artifact_ref text, allowance integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b public.ai_budgets%ROWTYPE; a public.ai_admissions%ROWTYPE; base record; had boolean := false;
  c int; cap int; n int; used_n int; bal int; debited int; held int; allow int := NULL; new_id uuid;
BEGIN
  IF _user_id IS NULL OR coalesce(btrim(_feature), '') = '' OR length(_feature) > 80 OR coalesce(btrim(_key), '') = '' OR length(_key) > 200
     OR _mode IS NULL OR _mode NOT IN ('credits', 'included') OR (_gate_cost IS NOT NULL AND (_gate_cost < 1 OR _gate_cost > 50))
     OR _ttl_seconds IS NULL OR _ttl_seconds < 30 OR _ttl_seconds > 3600
     OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id) THEN
    RETURN QUERY SELECT NULL::uuid, 'invalid'::text, 0, NULL::text, NULL::int; RETURN;
  END IF;
  -- Lock order is always feature, then member. claim_topic_reading_job shares the member lock.
  PERFORM pg_advisory_xact_lock(hashtextextended('ai-admit:' || _feature, 0));
  PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text, 0));
  UPDATE public.ai_admissions SET status = 'released', release_reason = 'expired', updated_at = now()
    WHERE user_id = _user_id AND status = 'reserved' AND expires_at < now();
  SELECT * INTO a FROM public.ai_admissions WHERE user_id = _user_id AND feature = _feature AND idempotency_key = _key FOR UPDATE;
  had := FOUND;
  IF had AND a.status = 'settled' THEN RETURN QUERY SELECT a.id, 'replay'::text, a.cost, a.artifact_ref, NULL::int; RETURN; END IF;
  IF had AND a.status = 'reserved' THEN RETURN QUERY SELECT a.id, 'in_progress'::text, a.cost, NULL::text, NULL::int; RETURN; END IF;

  SELECT * INTO b FROM public.ai_budgets WHERE feature = _feature;
  IF NOT FOUND THEN SELECT * INTO b FROM public.ai_budgets WHERE feature = '*'; END IF;
  IF NOT FOUND OR NOT b.enabled THEN RETURN QUERY SELECT NULL::uuid, 'disabled'::text, 0, NULL::text, NULL::int; RETURN; END IF;

  SELECT * INTO base FROM public.credit_base(_user_id);
  IF base IS NULL OR base.unlimited IS NULL OR base.base IS NULL THEN RETURN QUERY SELECT NULL::uuid, 'invalid'::text, 0, NULL::text, NULL::int; RETURN; END IF;
  -- Daily limits count every admitted attempt and every attempt that reached a provider, charged or not.
  cap := CASE WHEN base.unlimited THEN b.unlimited_daily_cap ELSE b.user_daily_cap END;
  SELECT coalesce(sum(CASE WHEN status = 'released' THEN provider_attempts ELSE attempts END), 0)::int INTO n
    FROM public.ai_admissions WHERE user_id = _user_id AND feature = _feature AND created_at >= now() - interval '24 hours';
  IF n >= cap THEN RETURN QUERY SELECT NULL::uuid, 'user_cap'::text, 0, NULL::text, NULL::int; RETURN; END IF;
  SELECT coalesce(sum(CASE WHEN status = 'released' THEN provider_attempts ELSE attempts END), 0)::int INTO n
    FROM public.ai_admissions WHERE feature = _feature AND created_at >= now() - interval '24 hours';
  IF n >= b.global_daily_cap THEN RETURN QUERY SELECT NULL::uuid, 'global_cap'::text, 0, NULL::text, NULL::int; RETURN; END IF;

  c := greatest(public.credit_cost(_feature), coalesce(_gate_cost, 0));
  IF _mode = 'included' THEN c := 0; END IF;
  IF _mode = 'credits' AND NOT base.unlimited THEN
    SELECT coalesce(sum(delta), 0)::int INTO bal FROM public.credit_ledger WHERE user_id = _user_id AND environment = 'live';
    SELECT coalesce(-sum(delta), 0)::int INTO debited FROM public.credit_ledger WHERE user_id = _user_id AND environment = 'live' AND delta < 0 AND created_at >= date_trunc('month', now());
    SELECT coalesce(sum(public.credit_cost(u.feature)), 0)::int INTO used_n FROM public.ai_usage u WHERE u.user_id = _user_id AND u.created_at >= date_trunc('month', now());
    SELECT coalesce(sum(r.cost), 0)::int INTO held FROM public.ai_admissions r WHERE r.user_id = _user_id AND r.status = 'reserved' AND r.mode = 'credits';
    allow := base.base + greatest(bal, 0) + debited;
    IF used_n + held + c > allow THEN RETURN QUERY SELECT NULL::uuid, 'exhausted'::text, c, NULL::text, allow; RETURN; END IF;
  END IF;

  IF had THEN
    UPDATE public.ai_admissions SET status = 'reserved', mode = _mode, cost = c, attempts = attempts + 1, provider_state = 'none', release_reason = NULL,
      snapshot = coalesce(_snapshot, '{}'::jsonb), expires_at = now() + make_interval(secs => _ttl_seconds), updated_at = now() WHERE id = a.id;
    new_id := a.id;
  ELSE
    INSERT INTO public.ai_admissions (user_id, feature, idempotency_key, mode, cost, snapshot, expires_at)
      VALUES (_user_id, _feature, _key, _mode, c, coalesce(_snapshot, '{}'::jsonb), now() + make_interval(secs => _ttl_seconds)) RETURNING id INTO new_id;
  END IF;
  RETURN QUERY SELECT new_id, 'admitted'::text, c, NULL::text, allow;
END $$;

CREATE FUNCTION public.mark_ai_provider(_admission_id uuid, _state text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n int;
BEGIN
  IF _admission_id IS NULL OR _state IS NULL OR _state NOT IN ('started', 'completed', 'failed', 'interrupted') THEN RETURN false; END IF;
  UPDATE public.ai_admissions SET
    provider_attempts = provider_attempts + (CASE WHEN _state = 'started' AND provider_state = 'none' THEN 1 ELSE 0 END),
    provider_calls = provider_calls + (CASE WHEN _state = 'started' THEN 1 ELSE 0 END),
    provider_state = _state, updated_at = now()
    WHERE id = _admission_id AND (_state <> 'started' OR status = 'reserved');
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;

CREATE FUNCTION public.settle_ai_request(_admission_id uuid, _artifact_ref text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE a public.ai_admissions%ROWTYPE; owner uuid; uid uuid := NULL;
BEGIN
  SELECT user_id INTO owner FROM public.ai_admissions WHERE id = _admission_id;
  IF NOT FOUND THEN RETURN 'missing'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(owner::text, 0));
  SELECT * INTO a FROM public.ai_admissions WHERE id = _admission_id FOR UPDATE;
  IF a.status = 'settled' THEN RETURN 'already_settled'; END IF;
  IF a.status = 'reserved' AND a.expires_at < now() THEN
    UPDATE public.ai_admissions SET status = 'released', release_reason = 'expired', updated_at = now() WHERE id = a.id;
    RETURN 'released';
  END IF;
  IF a.status <> 'reserved' THEN RETURN 'released'; END IF;
  IF a.mode = 'credits' THEN INSERT INTO public.ai_usage (user_id, feature) VALUES (a.user_id, a.feature) RETURNING id INTO uid; END IF;
  UPDATE public.ai_admissions SET status = 'settled', artifact_ref = _artifact_ref, usage_id = uid, settled_at = now(), updated_at = now(),
    provider_state = CASE WHEN provider_state = 'started' THEN 'completed' ELSE provider_state END WHERE id = a.id;
  RETURN 'settled';
END $$;

CREATE FUNCTION public.release_ai_request(_admission_id uuid, _reason text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n int;
BEGIN
  UPDATE public.ai_admissions SET status = 'released', release_reason = left(coalesce(_reason, 'released'), 120), updated_at = now()
    WHERE id = _admission_id AND status = 'reserved';
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;

CREATE FUNCTION public.effective_entitlement(_user_id uuid)
RETURNS TABLE(tier text, paid boolean, is_admin boolean, shared_space boolean, unlimited boolean, editions text[])
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE em text; t text; adm boolean; sh boolean;
BEGIN
  SELECT lower(coalesce(email, '')) INTO em FROM auth.users WHERE id = _user_id;
  IF NOT FOUND THEN RETURN; END IF;
  t := public.plan_tier(_user_id);
  adm := public.has_role(_user_id, 'admin');
  sh := public.is_shared_space_user_id(_user_id);
  RETURN QUERY SELECT t, (t <> 'free' OR adm OR sh), adm, sh, (adm OR sh),
    coalesce((SELECT array_agg(DISTINCT x.edition ORDER BY x.edition) FROM (
      SELECT e.edition FROM public.official_editions e WHERE em <> '' AND em = ANY (e.owner_emails)
      UNION SELECT a.edition FROM public.edition_access a WHERE em <> '' AND a.email = em) x), '{}'::text[]);
END $$;

CREATE FUNCTION public.admin_ai_admission_exceptions()
RETURNS TABLE(admission_id uuid, user_id uuid, feature text, kind text, status text, provider_state text, created_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' AND NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  RETURN QUERY SELECT a.id, a.user_id, a.feature,
    CASE WHEN a.status = 'released' THEN 'provider_spend_not_charged' WHEN a.status = 'reserved' THEN 'reservation_overdue' ELSE 'charged_without_saved_result' END,
    a.status, a.provider_state, a.created_at
  FROM public.ai_admissions a
  WHERE (a.status = 'released' AND a.provider_attempts > 0)
     OR (a.status = 'reserved' AND a.expires_at < now())
     OR (a.status = 'settled' AND a.mode = 'credits' AND a.artifact_ref IS NULL)
  ORDER BY a.created_at;
END $$;

REVOKE ALL ON FUNCTION public.admit_ai_request(uuid, text, text, text, integer, jsonb, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_ai_provider(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.settle_ai_request(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_ai_request(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.effective_entitlement(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_ai_admission_exceptions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admit_ai_request(uuid, text, text, text, integer, jsonb, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.mark_ai_provider(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.settle_ai_request(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_ai_request(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.effective_entitlement(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_ai_admission_exceptions() TO authenticated, service_role;