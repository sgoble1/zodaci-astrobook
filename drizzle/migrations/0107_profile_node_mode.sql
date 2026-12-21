ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS node_mode text NOT NULL DEFAULT 'mean';
ALTER TABLE public.profiles ADD CONSTRAINT profiles_node_mode_valid CHECK (node_mode IN ('mean','true'));
COMMENT ON COLUMN public.profiles.node_mode IS 'Lunar node method the member prefers on chart display pages (mean or true). Display only: saved charts, readings and orders keep the mean node.';