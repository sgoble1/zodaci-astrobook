/** Admin daily-limit rules and labels. The database step admin_set_ai_budget enforces the same limits. */
export type BudgetRow = { feature: string; enabled: boolean; user_daily_cap: number; unlimited_daily_cap: number; global_daily_cap: number; updated_at: string | null; used_24h: number; members_24h: number; reserved_now: number };
export type ExceptionRow = { admission_id: string; user_id: string; feature: string; kind: string; status: string; provider_state: string; created_at: string };

export function budgetProblem(v: { user: number; unlimited: number; global: number }): string | null {
  const all = [v.user, v.unlimited, v.global];
  if (all.some(n => !Number.isInteger(n) || n < 0)) return 'Each limit must be a whole number from 0.';
  if (v.user > 100_000 || v.unlimited > 100_000 || v.global > 1_000_000) return 'That limit is too large.';
  if (v.user > v.global || v.unlimited > v.global) return 'A per-member limit cannot be above the site-wide limit.';
  return null;
}

/** Use in the last 24 hours against the site-wide limit. A limit of 0 is full by definition, with no percentage invented. */
export function usageState(used: number, cap: number): { pct: number; state: 'ok' | 'near' | 'full' } {
  if (cap <= 0) return { pct: 0, state: 'full' };
  const pct = Math.min(100, Math.round(used / cap * 100));
  return { pct, state: used >= cap ? 'full' : pct >= 80 ? 'near' : 'ok' };
}

export const featureLabel = (feature: string) => feature === '*' ? 'Every other feature (default)' : feature;

export const EXCEPTION_KINDS: Record<string, { label: string; meaning: string }> = {
  provider_spend_not_charged: { label: 'AI was used, member not charged', meaning: 'The request reached the AI service but no result was saved, so the member was not charged. Expected for failures and stopped requests; a run of these on one feature points to a fault.' },
  reservation_overdue: { label: 'Hold not closed', meaning: 'A credit hold passed its time limit without being charged or released. It is released automatically the next time that member starts a request.' },
  charged_without_saved_result: { label: 'Charged with no saved result', meaning: 'A charge was recorded without a saved result. This should not happen; check the feature before it is used again.' },
};

export type BudgetAlert = { feature: string; level: 'full' | 'near' | 'off'; message: string };
/** In-app alerts for admins, from the same figures as the limits table: reached, close (80%+), or switched off. */
export function budgetAlerts(rows: BudgetRow[]): BudgetAlert[] {
  const out: BudgetAlert[] = [];
  for (const r of rows) {
    const name = featureLabel(r.feature);
    if (!r.enabled) { out.push({ feature: r.feature, level: 'off', message: `${name} is switched off. Requests are refused.` }); continue; }
    if (r.global_daily_cap <= 0) continue;
    const u = usageState(r.used_24h, r.global_daily_cap);
    if (u.state === 'full') out.push({ feature: r.feature, level: 'full', message: `${name} has reached its site-wide daily limit (${r.used_24h} of ${r.global_daily_cap}). New requests are refused until use falls.` });
    else if (u.state === 'near') out.push({ feature: r.feature, level: 'near', message: `${name} is close to its site-wide daily limit (${r.used_24h} of ${r.global_daily_cap}).` });
  }
  const order = { full: 0, near: 1, off: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}

/** One line of the admin usage report. A row with no model is the AI calls for which the service reported nothing. */
export type UsageReportRow = { feature: string; model: string | null; calls: number; calls_with_tokens: number; input_tokens: number | null; output_tokens: number | null; calls_with_cost: number; cost_usd: number | null };
export const reportedNumber = (n: number | null) => n === null ? 'Not reported' : Number(n).toLocaleString('en-US');
/** Totals over the report. A sum stays unknown (null) when no row reported that figure; it is never shown as 0. */
export function usageTotals(rows: UsageReportRow[]) {
  const sum = (pick: (r: UsageReportRow) => number | null) => rows.some(r => pick(r) !== null) ? rows.reduce((n, r) => n + Number(pick(r) ?? 0), 0) : null;
  return { calls: rows.reduce((n, r) => n + r.calls, 0), reported: rows.reduce((n, r) => n + r.calls_with_tokens, 0), input: sum(r => r.input_tokens), output: sum(r => r.output_tokens), cost: sum(r => r.cost_usd) };
}
