CREATE OR REPLACE FUNCTION public.admin_integration_diagnostics()
 RETURNS TABLE(integration text, state text, total integer, last_at timestamptz)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE since timestamptz := now() - interval '30 days';
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  SELECT 'email'::text, e.status, count(*)::int, max(coalesce(e.completed_at, e.lease_at)) FROM public.app_email_deliveries e WHERE coalesce(e.completed_at, e.lease_at) >= since GROUP BY e.status
  UNION ALL
  SELECT 'payments'::text, p.status, count(*)::int, max(coalesce(p.processed_at, p.received_at)) FROM public.payment_webhook_events p WHERE p.received_at >= since GROUP BY p.status
  UNION ALL
  SELECT 'shop'::text, s.state, count(*)::int, max(coalesce(s.finished_at, s.received_at)) FROM public.shopify_webhook_events s WHERE s.received_at >= since GROUP BY s.state
  UNION ALL
  SELECT 'book-printing'::text, l.environment || ':' || l.status, count(*)::int, max(l.updated_at) FROM public.lulu_print_jobs l WHERE l.updated_at >= since GROUP BY l.environment, l.status
  UNION ALL
  SELECT 'comic-printing'::text, c.environment || ':' || c.status, count(*)::int, max(c.updated_at) FROM public.comic_lulu_print_jobs c WHERE c.updated_at >= since GROUP BY c.environment, c.status
  UNION ALL
  SELECT 'gifts'::text, g.st, count(*)::int, max(g.at) FROM (
    SELECT CASE WHEN b.claimed_at IS NOT NULL THEN 'claimed' WHEN b.revoked_at IS NOT NULL THEN 'revoked' WHEN b.expires_at < now() THEN 'expired' ELSE 'waiting' END AS st,
      coalesce(b.claimed_at, b.revoked_at, b.created_at) AS at FROM public.book_gift_claims b WHERE b.created_at >= since) g GROUP BY g.st
  ORDER BY 1, 2;
END $$;
REVOKE ALL ON FUNCTION public.admin_integration_diagnostics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_integration_diagnostics() TO authenticated, service_role;

REVOKE UPDATE, DELETE, TRUNCATE ON public.edition_document_checks FROM authenticated, anon;