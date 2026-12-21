import { PLAN_AMOUNT, PRICE_TIER } from './plans';

/** One row from admin_growth_monthly(): live subscriptions still running at the end of a month, by price. */
export type MonthlySubs = { month: string; price_id: string; active: number };
export type MonthlyRecurring = { month: string; subscribers: number; recurringCents: number; unpriced: number };

/** Monthly amount in cents for the four prices on today's list; other prices (legacy plans, comic subscriptions) have no recorded amount here. */
const MONTHLY_CENTS: Record<string, number> = Object.fromEntries((['pro', 'cosmic'] as const).flatMap(name => {
  const tier = PRICE_TIER[`${name}_monthly`];
  return [[`${name}_monthly`, PLAN_AMOUNT[tier].month * 100], [`${name}_yearly`, Math.round((PLAN_AMOUNT[tier].year * 100) / 12)]];
}));

/**
 * Recurring revenue per month from subscription records and the current price list. It is an estimate of the
 * monthly run-rate, not money received: discounts, refunds and taxes are not in it, and subscribers on a price
 * without a listed amount are counted but add no dollars.
 */
export function monthlyRecurring(rows: MonthlySubs[], months: string[]): MonthlyRecurring[] {
  return months.map(month => {
    const mine = rows.filter(r => r.month.slice(0, 10) === month);
    return {
      month,
      subscribers: mine.reduce((n, r) => n + r.active, 0),
      recurringCents: mine.reduce((n, r) => n + (MONTHLY_CENTS[r.price_id] ?? 0) * r.active, 0),
      unpriced: mine.filter(r => !(r.price_id in MONTHLY_CENTS)).reduce((n, r) => n + r.active, 0),
    };
  });
}

export type RetentionRow = { months: number; eligible: number; retained: number };
/** Whole-percent share of accounts old enough for the checkpoint that were active again at or after it; null when none are old enough. */
export const retentionShare = (r: RetentionRow): number | null => r.eligible > 0 ? Math.round((r.retained / r.eligible) * 100) : null;
