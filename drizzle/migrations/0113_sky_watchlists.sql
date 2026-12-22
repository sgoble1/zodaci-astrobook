CREATE TABLE public.sky_watchlists (
  owner_id uuid PRIMARY KEY DEFAULT auth.uid(),
  kinds text[] NOT NULL DEFAULT '{}' CHECK (kinds <@ ARRAY['new-moon','full-moon','ingress','station','personal']::text[] AND cardinality(kinds) <= 5),
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.sky_watchlists FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sky_watchlists TO authenticated;
GRANT ALL ON public.sky_watchlists TO service_role;
ALTER TABLE public.sky_watchlists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read their own watchlist" ON public.sky_watchlists FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Members save their own watchlist" ON public.sky_watchlists FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Members change their own watchlist" ON public.sky_watchlists FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Members remove their own watchlist" ON public.sky_watchlists FOR DELETE TO authenticated USING (owner_id = auth.uid());