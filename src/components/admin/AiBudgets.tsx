import { useState } from 'react';
import { useAsyncAction, useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { budgetProblem, EXCEPTION_KINDS, featureLabel, usageState, type BudgetRow, type ExceptionRow } from '@/lib/aiBudgets';

type Draft = { enabled: boolean; user: string; unlimited: string; global: string };
const draftOf = (r: BudgetRow): Draft => ({ enabled: r.enabled, user: String(r.user_daily_cap), unlimited: String(r.unlimited_daily_cap), global: String(r.global_daily_cap) });

function BudgetEditor({ row, onSaved }: { row: BudgetRow; onSaved: () => void }) {
  const [d, setD] = useState<Draft>(draftOf(row));
  const values = { user: Number(d.user), unlimited: Number(d.unlimited), global: Number(d.global) };
  const problem = [d.user, d.unlimited, d.global].some(v => v.trim() === '') ? 'Each limit must be a whole number from 0.' : budgetProblem(values);
  const changed = JSON.stringify(d) !== JSON.stringify(draftOf(row));
  const save = useAsyncAction(async () => {
    const { error } = await supabase.rpc('admin_set_ai_budget', { _feature: row.feature, _enabled: d.enabled, _user_daily_cap: values.user, _unlimited_daily_cap: values.unlimited, _global_daily_cap: values.global });
    if (error) throw error;
  }, onSaved);
  const field = (k: 'user' | 'unlimited' | 'global', label: string) => <label className="block text-xs">{label}<Input className="mt-1 h-11 w-28" inputMode="numeric" value={d[k]} onChange={e => setD({ ...d, [k]: e.target.value.replace(/[^\d]/g, '') })} aria-label={`${label} for ${featureLabel(row.feature)}`} /></label>;
  return <form className="mt-3 space-y-3" onSubmit={e => { e.preventDefault(); if (!problem && changed) void save.mutate(); }}>
    <div className="flex flex-wrap items-end gap-3">
      {field('user', 'Per member, per day')}{field('unlimited', 'Admin and shared-space accounts')}{field('global', 'Whole site, per day')}
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={d.enabled} onChange={e => setD({ ...d, enabled: e.target.checked })} />Switched on</label>
    </div>
    {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
    {save.isError && <p role="alert" className="text-sm text-destructive">The limits were not saved. Nothing changed.</p>}
    <div className="flex gap-2"><Button size="sm" disabled={!!problem || !changed || save.isPending}>{save.isPending ? 'Saving…' : 'Save limits'}</Button>{changed && <Button type="button" size="sm" variant="outline" onClick={() => setD(draftOf(row))}>Undo changes</Button>}</div>
  </form>;
}

/** Admin daily limits per AI feature with the last 24 hours of use, and the reconciliation list of requests that did not end in a normal charge. */
export function AiBudgets() {
  const budgets = useAsyncData(async () => { const { data, error } = await supabase.rpc('admin_ai_budget_overview'); if (error) throw error; return (data ?? []) as BudgetRow[]; }, 'budgets');
  const exceptions = useAsyncData(async () => { const { data, error } = await supabase.rpc('admin_ai_admission_exceptions'); if (error) throw error; return (data ?? []) as ExceptionRow[]; }, 'exceptions');
  const [open, setOpen] = useState<string | null>(null);
  const byKind = (exceptions.data ?? []).reduce<Record<string, ExceptionRow[]>>((m, r) => ({ ...m, [r.kind]: [...(m[r.kind] ?? []), r] }), {});
  return <div className="space-y-8 border-t border-border pt-8">
    <section aria-labelledby="ai-limits" className="space-y-3">
      <div><h2 id="ai-limits" className="text-2xl">Daily limits</h2><p className="text-sm text-muted-foreground">How many times each AI feature may run in 24 hours. A request that reaches the AI service counts even when nothing was charged. A feature without its own row follows the default.</p></div>
      {budgets.isLoading && !budgets.data && <p role="status" className="text-sm text-muted-foreground">Loading daily limits…</p>}
      {budgets.isError && <div role="alert" className="space-y-2"><p className="text-sm text-destructive">Daily limits couldn’t be loaded.</p><Button size="sm" variant="outline" onClick={() => void budgets.refetch()}>Try again</Button></div>}
      {budgets.data && <ul className="divide-y divide-border border-y border-border">{budgets.data.map(r => { const u = usageState(r.used_24h, r.global_daily_cap); const own = r.updated_at !== null; return <li key={r.feature} className="py-3" data-feature={r.feature}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="font-medium">{featureLabel(r.feature)}{!r.enabled && <span className="ml-2 text-sm text-destructive">switched off</span>}{!own && <span className="ml-2 text-xs text-muted-foreground">follows the default</span>}</p>
          <p className="text-sm tabular-nums">{r.used_24h} of {r.global_daily_cap} site-wide{u.state === 'full' ? ' · limit reached' : u.state === 'near' ? ' · close to the limit' : ''} · {r.members_24h} {r.members_24h === 1 ? 'member' : 'members'}{r.reserved_now ? ` · ${r.reserved_now} in progress` : ''}</p>
        </div>
        <p className="text-xs text-muted-foreground">Per member {r.user_daily_cap} · admin and shared-space {r.unlimited_daily_cap} · whole site {r.global_daily_cap}</p>
        {own && (open === r.feature
          ? <BudgetEditor row={r} onSaved={() => { setOpen(null); void budgets.refetch(); }} />
          : <Button className="mt-2" size="sm" variant="outline" onClick={() => setOpen(r.feature)}>Change limits<span className="sr-only"> for {featureLabel(r.feature)}</span></Button>)}
      </li>; })}</ul>}
    </section>
    <section aria-labelledby="ai-recon" className="space-y-3">
      <div><h2 id="ai-recon" className="text-2xl">Reconciliation</h2><p className="text-sm text-muted-foreground">Requests that did not end in a normal charge against a saved result. This list is read-only; refunds and credit grants stay under Credits &amp; grants.</p></div>
      {exceptions.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading the reconciliation list…</p>}
      {exceptions.isError && <div role="alert" className="space-y-2"><p className="text-sm text-destructive">The reconciliation list couldn’t be loaded.</p><Button size="sm" variant="outline" onClick={() => void exceptions.refetch()}>Try again</Button></div>}
      {exceptions.data && (exceptions.data.length === 0 ? <p className="text-sm">Nothing to reconcile: every request was either charged against a saved result or released without reaching the AI service.</p>
        : Object.entries(EXCEPTION_KINDS).filter(([k]) => byKind[k]?.length).map(([k, info]) => <details key={k} className="rounded-lg border border-border bg-card p-4">
          <summary className="min-h-11 cursor-pointer content-center font-medium">{info.label} · {byKind[k].length}</summary>
          <p className="mt-1 text-sm text-muted-foreground">{info.meaning}</p>
          <div className="mt-2 max-w-full overflow-x-auto"><table className="w-full min-w-[32rem] text-left text-sm"><thead><tr className="text-xs text-muted-foreground"><th scope="col" className="py-1 pr-3">When</th><th scope="col" className="py-1 pr-3">Feature</th><th scope="col" className="py-1 pr-3">Member</th><th scope="col" className="py-1">AI service</th></tr></thead>
            <tbody>{byKind[k].slice(0, 100).map(r => <tr key={r.admission_id} className="border-t border-border"><td className="py-1 pr-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td><td className="py-1 pr-3">{r.feature}</td><td className="py-1 pr-3 font-mono text-xs">{r.user_id.slice(0, 8)}</td><td className="py-1">{r.provider_state}</td></tr>)}</tbody></table></div>
          {byKind[k].length > 100 && <p className="mt-2 text-xs text-muted-foreground">Showing the oldest 100 of {byKind[k].length}.</p>}
        </details>))}
    </section>
  </div>;
}
