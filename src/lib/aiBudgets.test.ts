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
