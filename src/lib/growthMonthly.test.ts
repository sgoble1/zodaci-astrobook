import { describe, expect, it } from 'vitest';
import { monthlyRecurring, retentionShare } from './growthMonthly';

describe('month-by-month recurring revenue (from subscription records)', () => {
  const rows = [
    { month: '2026-10-01', price_id: 'pro_monthly', active: 3 },
    { month: '2026-10-01', price_id: 'cosmic_yearly', active: 1 },
    { month: '2026-11-01', price_id: 'pro_monthly', active: 4 },
    { month: '2026-11-01', price_id: 'full_access_monthly', active: 2 },
    { month: '2026-11-01', price_id: 'comic_monthly', active: 5 },
  ];
  const out = monthlyRecurring(rows, ['2026-09-01', '2026-10-01', '2026-11-01']);
  it('keeps every requested month, in order, including months with no subscribers', () => {
    expect(out.map(m => m.month)).toEqual(['2026-09-01', '2026-10-01', '2026-11-01']);
    expect(out[0]).toMatchObject({ subscribers: 0, recurringCents: 0, unpriced: 0 });
  });
  it('uses the plan price list: $9 a month for Pro, a twelfth of $179 for yearly Cosmic', () => {
    expect(out[1].subscribers).toBe(4);
    expect(out[1].recurringCents).toBe(3 * 900 + Math.round(17900 / 12));
  });
  it('counts subscribers on prices not in the list without inventing an amount for them', () => {
    expect(out[2].subscribers).toBe(11);
    expect(out[2].recurringCents).toBe(4 * 900);
    expect(out[2].unpriced).toBe(7);
  });
});

describe('sign-up retention', () => {
  it('is the share of eligible accounts seen again, in whole percent', () => {
    expect(retentionShare({ months: 3, eligible: 40, retained: 13 })).toBe(33);
  });
  it('is unknown, not zero, when no account is old enough yet', () => {
    expect(retentionShare({ months: 12, eligible: 0, retained: 0 })).toBeNull();
  });
});
