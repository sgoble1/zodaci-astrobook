import { useState } from 'react';
import { useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { featureLabel, reportedNumber, usageTotals, type UsageReportRow } from '@/lib/aiBudgets';

const RANGES = [7, 30, 90] as const;
/**
 * Admin: the model and token counts the AI service reported, by feature. Nothing is estimated. Calls for which the
 * service reported nothing are listed as such, and dollar cost appears only if a service reports it.
 */
export function AiUsageReport() {
  const [days, setDays] = useState<number>(30);
  const report = useAsyncData(async () => {
    const { data, error } = await supabase.rpc('admin_ai_usage_report', { _days: days });
    if (error) throw error;
    return (data ?? []) as UsageReportRow[];
  }, `usage-${days}`);
  const t = report.data ? usageTotals(report.data) : null;
  return <section aria-labelledby="ai-usage-h" className="space-y-3">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h3 id="ai-usage-h" className="text-lg">Models and tokens, as reported</h3><p className="text-sm text-muted-foreground">Only figures the AI service returned with an answer. A failed or cut-off answer reports nothing, and no dollar cost is shown unless a service reports one.</p></div>
      <div role="group" aria-label="Period" className="flex gap-2">{RANGES.map(d => <Button key={d} size="sm" className="min-h-11" variant={d === days ? 'default' : 'outline'} aria-pressed={d === days} onClick={() => setDays(d)}>{d} days</Button>)}</div>
    </div>
    {report.isLoading && !report.data && <p role="status" className="text-sm text-muted-foreground">Loading reported usage…</p>}
    {report.isError && <div role="alert" className="space-y-2 text-sm"><p className="text-destructive">Reported usage could not be loaded.</p><Button size="sm" variant="outline" onClick={() => void report.refetch()}>Try again</Button></div>}
    {report.data && (report.data.length === 0
      ? <p className="text-sm text-muted-foreground">No AI calls in the last {days} days.</p>
      : <div className="max-w-full overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">AI calls, reported tokens and reported cost by feature and model for the last {days} days</caption>
          <thead><tr className="text-xs text-muted-foreground"><th scope="col" className="py-1 pr-3">Feature</th><th scope="col" className="py-1 pr-3">Model</th><th scope="col" className="py-1 pr-3 text-right">AI calls</th><th scope="col" className="py-1 pr-3 text-right">Tokens in</th><th scope="col" className="py-1 pr-3 text-right">Tokens out</th><th scope="col" className="py-1 text-right">Cost (USD)</th></tr></thead>
          <tbody>{report.data.map(r => <tr key={`${r.feature}|${r.model ?? ''}`} className="border-t border-border">
            <th scope="row" className="py-2 pr-3 font-normal">{featureLabel(r.feature)}</th>
            <td className="py-2 pr-3">{r.model ?? <span className="text-muted-foreground">Not reported</span>}</td>
            <td className="py-2 pr-3 text-right tabular-nums">{r.calls}</td>
            <td className="py-2 pr-3 text-right tabular-nums">{reportedNumber(r.input_tokens)}</td>
            <td className="py-2 pr-3 text-right tabular-nums">{reportedNumber(r.output_tokens)}</td>
            <td className="py-2 text-right tabular-nums">{r.cost_usd === null ? 'Not reported' : Number(r.cost_usd).toFixed(4)}</td>
          </tr>)}</tbody>
          {t && <tfoot><tr className="border-t-2 border-border font-medium"><th scope="row" colSpan={2} className="py-2 pr-3 text-left">Total · {t.reported} of {t.calls} calls reported</th><td className="py-2 pr-3 text-right tabular-nums">{t.calls}</td><td className="py-2 pr-3 text-right tabular-nums">{reportedNumber(t.input)}</td><td className="py-2 pr-3 text-right tabular-nums">{reportedNumber(t.output)}</td><td className="py-2 text-right tabular-nums">{t.cost === null ? 'Not reported' : t.cost.toFixed(4)}</td></tr></tfoot>}
        </table></div>)}
  </section>;
}
