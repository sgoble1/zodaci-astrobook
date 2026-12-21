import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAsyncData } from '@/hooks/useAsyncData';
import { money } from '@/lib/books';
import { monthlyRecurring, retentionShare, type MonthlySubs, type RetentionRow } from '@/lib/growthMonthly';

const MONTHS = 12;
const monthList = () => { const n = new Date(); return Array.from({ length: MONTHS }, (_, i) => new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - (MONTHS - 1 - i), 1)).toISOString().slice(0, 10)); };
const label = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, { month: 'short', year: '2-digit', timeZone: 'UTC' });

/** Admin-only: recurring revenue by month and sign-up retention, both from real records through role-checked functions. */
export function GrowthMonthly() {
  const { data, isLoading, isError, refetch } = useAsyncData(async () => {
    const [subs, kept] = await Promise.all([supabase.rpc('admin_growth_monthly', { _months: MONTHS }), supabase.rpc('admin_signup_retention')]);
    if (subs.error || kept.error) throw new Error('load');
    return { months: monthlyRecurring((subs.data ?? []) as MonthlySubs[], monthList()), retention: (kept.data ?? []) as RetentionRow[] };
  }, 'growth-monthly');
  if (isLoading) return <p role="status" className="text-sm text-muted-foreground">Loading monthly numbers…</p>;
  if (isError || !data) return <div role="alert" className="text-sm text-destructive">Monthly numbers could not load.<Button variant="outline" className="ml-3" onClick={() => void refetch()}>Try again</Button></div>;
  const top = Math.max(1, ...data.months.map(m => m.recurringCents));
  const none = data.months.every(m => m.subscribers === 0);
  const unpriced = data.months[data.months.length - 1]?.unpriced ?? 0;
  return (
    <section className="space-y-8" aria-labelledby="growth-monthly-h">
      <div className="space-y-3">
        <h2 id="growth-monthly-h" className="font-display text-2xl">Recurring revenue by month</h2>
        {none ? <p className="parchment p-4 text-sm">No real subscriptions are on record for the last {MONTHS} months, so there is nothing to chart yet.</p> : <>
          <div role="img" aria-label={`Recurring revenue for the last ${MONTHS} months; the same figures are in the table below`} className="flex h-40 items-end gap-1 border-b border-border">
            {data.months.map(m => <div key={m.month} className="flex-1 bg-primary" style={{ height: `${Math.max(m.recurringCents ? 2 : 0, (m.recurringCents / top) * 100)}%` }} />)}
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[28rem] text-left text-sm">
            <caption className="sr-only">Subscribers and estimated recurring revenue at the end of each month</caption>
            <thead><tr className="border-b border-border"><th scope="col" className="py-1 pr-3">Month</th><th scope="col" className="py-1 pr-3">Subscribers</th><th scope="col" className="py-1">Recurring revenue</th></tr></thead>
            <tbody>{data.months.map(m => <tr key={m.month} className="border-b border-border/50"><th scope="row" className="py-1 pr-3 font-normal">{label(m.month)}</th><td className="py-1 pr-3">{m.subscribers}</td><td className="py-1">{money(m.recurringCents)}{m.unpriced ? ` · ${m.unpriced} on a price without a listed amount` : ''}</td></tr>)}</tbody>
          </table></div>
        </>}
        <p className="text-xs text-muted-foreground">Real (live) subscriptions still running at the end of each month, priced from today’s plan list (yearly plans as a twelfth). It is a run-rate estimate, not money received: discounts, refunds and tax are not included{unpriced ? ', and subscribers on older or comic prices are counted without a dollar amount' : ''}.</p>
      </div>
      <div className="space-y-3">
        <h2 className="font-display text-2xl">Sign-up retention</h2>
        <dl className="grid gap-3 sm:grid-cols-4">{data.retention.map(r => { const share = retentionShare(r); return (
          <div key={r.months} className="parchment p-4"><dt className="text-xs text-muted-foreground">After {r.months} month{r.months === 1 ? '' : 's'}</dt><dd className="mt-1 font-display text-3xl">{share == null ? '—' : `${share}%`}</dd><dd className="mt-1 text-xs text-muted-foreground">{share == null ? 'No account is old enough yet' : `${r.retained} of ${r.eligible} accounts came back`}</dd></div>); })}</dl>
        <p className="text-xs text-muted-foreground">Of the accounts old enough to reach each point, the share with a recorded visit at or after it. Visits are only recorded since activity tracking began, so older accounts can read low.</p>
      </div>
    </section>
  );
}
