INSERT INTO public.ai_budgets (feature, user_daily_cap, unlimited_daily_cap, global_daily_cap) VALUES
  ('topic-reading', 50, 200, 20000),
  ('edition-correct', 0, 300, 300)
ON CONFLICT (feature) DO NOTHING;