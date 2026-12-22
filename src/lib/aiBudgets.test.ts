import { describe, expect, it } from 'vitest';
import { budgetProblem, usageState, featureLabel, EXCEPTION_KINDS } from './aiBudgets';

describe('admin daily limits (C02/C07)', () => {
  it('accepts whole numbers from 0 where no per-member limit is above the site-wide limit', () => {
    expect(budgetProblem({ user: 50, unlimited: 200, global: 2000 })).toBeNull();
    expect(budgetProblem({ user: 0, unlimited: 0, global: 0 })).toBeNull();
    expect(budgetProblem({ user: -1, unlimited: 1, global: 1 })).toMatch(/whole number/);
    expect(budgetProblem({ user: 1.5, unlimited: 2, global: 3 })).toMatch(/whole number/);
    expect(budgetProblem({ user: NaN, unlimited: 2, global: 3 })).toMatch(/whole number/);
    expect(budgetProblem({ user: 5, unlimited: 2, global: 3 })).toMatch(/site-wide/);
    expect(budgetProblem({ user: 1, unlimited: 9, global: 3 })).toMatch(/site-wide/);
    expect(budgetProblem({ user: 1, unlimited: 1, global: 2_000_000 })).toMatch(/too large/);
  });
  it('reports use against the site-wide limit without inventing a percentage for a zero limit', () => {
    expect(usageState(0, 100)).toEqual({ pct: 0, state: 'ok' });
    expect(usageState(80, 100)).toEqual({ pct: 80, state: 'near' });
    expect(usageState(100, 100)).toEqual({ pct: 100, state: 'full' });
    expect(usageState(140, 100)).toEqual({ pct: 100, state: 'full' });
    expect(usageState(0, 0)).toEqual({ pct: 0, state: 'full' });
  });
  it('names the default row and every reconciliation kind the server returns', () => {
    expect(featureLabel('*')).toMatch(/default/i);
    expect(featureLabel('topic-reading')).toBe('topic-reading');
    expect(Object.keys(EXCEPTION_KINDS).sort()).toEqual(['charged_without_saved_result', 'provider_spend_not_charged', 'reservation_overdue']);
  });
});

import { budgetAlerts, reportedNumber, usageTotals, type BudgetRow, type UsageReportRow } from './aiBudgets';
describe('admin alerts and reported usage (Slice 6)', () => {
  const b = (feature: string, used: number, cap: number, enabled = true): BudgetRow => ({ feature, enabled, user_daily_cap: 1, unlimited_daily_cap: 1, global_daily_cap: cap, updated_at: null, used_24h: used, members_24h: 1, reserved_now: 0 });
  it('raises an alert at 80% of a site-wide daily limit and when it is reached, and for a feature that is switched off', () => {
    expect(budgetAlerts([b('a', 10, 100), b('b', 80, 100), b('c', 100, 100), b('d', 0, 100, false), b('*', 0, 2000)])).toEqual([
      { feature: 'c', level: 'full', message: 'c has reached its site-wide daily limit (100 of 100). New requests are refused until use falls.' },
      { feature: 'b', level: 'near', message: 'b is close to its site-wide daily limit (80 of 100).' },
      { feature: 'd', level: 'off', message: 'd is switched off. Requests are refused.' },
    ]);
  });
  it('says nothing when all is well', () => expect(budgetAlerts([b('a', 1, 100)])).toEqual([]));
  it('never turns an unreported figure into a number', () => {
    expect(reportedNumber(null)).toBe('Not reported');
    expect(reportedNumber(12345)).toBe('12,345');
    const rows: UsageReportRow[] = [
      { feature: 'x', model: 'm', calls: 2, calls_with_tokens: 2, input_tokens: 100, output_tokens: 50, calls_with_cost: 0, cost_usd: null },
      { feature: 'x', model: null, calls: 3, calls_with_tokens: 0, input_tokens: null, output_tokens: null, calls_with_cost: 0, cost_usd: null },
    ];
    expect(usageTotals(rows)).toEqual({ calls: 5, reported: 2, input: 100, output: 50, cost: null });
    expect(usageTotals([rows[1]])).toEqual({ calls: 3, reported: 0, input: null, output: null, cost: null });
  });
});
