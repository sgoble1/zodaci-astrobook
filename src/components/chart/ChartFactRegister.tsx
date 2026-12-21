import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ChartResult } from '@/lib/astro';
import { chartFacts, chartSnapshotId, factsCsv, type FactCertainty } from '@/lib/chartFacts';

const CERTAINTY: Record<FactCertainty, string> = { calculated: 'Calculated', provisional: 'Provisional', unavailable: 'Not calculated' };

/**
 * The table equivalent of the wheel: every printed value with how it was calculated, its source and how certain it is.
 * Values come from the same register and formatter as the wheel and the chapters. `drawn` marks rows a passage uses.
 */
export function ChartFactRegister({ chart, drawn = [], aspects = false, fileName = 'chart-fact-sheet' }: { chart: ChartResult; drawn?: string[]; aspects?: boolean; fileName?: string }) {
  const all = useMemo(() => chartFacts(chart), [chart]);
  const rows = aspects ? all : all.filter(f => !f.id.startsWith('aspect:'));
  const snapshot = chartSnapshotId(chart.input);
  const download = () => {
    const url = URL.createObjectURL(new Blob([factsCsv(all, snapshot)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `${fileName}-${snapshot}.csv`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="fact-register space-y-3">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <caption className="pb-2 text-left text-sm text-muted-foreground">How each value was calculated. Chart id <span className="font-mono">{snapshot}</span></caption>
        <thead><tr className="border-b border-border"><th scope="col" className="py-2 pr-3 font-medium">Value</th><th scope="col" className="py-2 pr-3 font-medium">Reads</th><th scope="col" className="py-2 pr-3 font-medium">Certainty</th><th scope="col" className="py-2 font-medium">Method and source</th></tr></thead>
        <tbody>{rows.map(f => { const on = drawn.includes(f.id); return <tr key={f.id} {...(on ? { 'data-drawn': 'true' } : {})} className={`border-b border-border/60 align-top ${on ? 'fact-row-drawn' : ''}`}>
          <th scope="row" className="py-2 pr-3 font-medium">{f.label}</th>
          <td className="py-2 pr-3">{f.value}{on && <span className="sr-only"> (used by this passage)</span>}</td>
          <td className="py-2 pr-3 whitespace-nowrap">{CERTAINTY[f.certainty]}</td>
          <td className="py-2 text-muted-foreground">{f.method}. <span className="italic">{f.source}</span>{f.note ? ` — ${f.note}` : ''}</td>
        </tr>; })}</tbody>
      </table>
    </div>
    <Button type="button" variant="outline" size="sm" onClick={download}><Download className="h-4 w-4" aria-hidden />Download this fact sheet</Button>
  </div>;
}
