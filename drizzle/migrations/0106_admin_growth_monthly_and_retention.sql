CREATE OR REPLACE FUNCTION public.admin_growth_monthly(_months integer DEFAULT 12)
RETURNS TABLE(month date, price_id text, active bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  RETURN QUERY
  WITH m AS (
    SELECT generate_series(date_trunc('month', now()) - make_interval(months => greatest(1, least(_months, 36)) - 1), date_trunc('month', now()), interval '1 month') AS start
  ), s AS (
    SELECT b.price_id, b.created_at,
      CASE WHEN b.status IN ('active', 'trialing', 'past_due') THEN NULL ELSE coalesce(b.current_period_end, b.updated_at) END AS ended_at
    FROM billing_subscriptions b WHERE b.environment = 'live'
  )
  SELECT m.start::date, s.price_id, count(*)
  FROM m JOIN s ON s.created_at < m.start + interval '1 month' AND (s.ended_at IS NULL OR s.ended_at >= m.start + interval '1 month')
  GROUP BY 1, 2 ORDER BY 1, 2;
END $function$;

CREATE OR REPLACE FUNCTION public.admin_signup_retention()
RETURNS TABLE(months integer, eligible bigint, retained bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  RETURN QUERY
  SELECT n.months,
    count(p.id),
    count(p.id) FILTER (WHERE EXISTS (SELECT 1 FROM activity_events a WHERE a.user_id = p.id AND a.created_at >= p.created_at + make_interval(months => n.months)))
  FROM (VALUES (1), (3), (6), (12)) AS n(months)
  LEFT JOIN profiles p ON p.created_at <= now() - make_interval(months => n.months)
  GROUP BY n.months ORDER BY n.months;
END $function$;

REVOKE ALL ON FUNCTION public.admin_growth_monthly(integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_signup_retention() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_growth_monthly(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_signup_retention() TO authenticated;