import { useMemo } from 'react';
import type { ChartResult } from '@/lib/astro';
import { comparisonGrid } from '@/lib/chartDiagrams';
import { possessive } from '@/lib/synastry';

/**
 * Two charts compared: a grid of the calculated contacts (first person down, second across) and the same contacts as a
 * list. It reports geometry only and gives no score.
 */
export function ChartComparison({ a, b, aLabel, bLabel }: { a: ChartResult; b: ChartResult; aLabel: string; bLabel: string }) {
  const g = useMemo(() => comparisonGrid(a, b, aLabel, bLabel), [a, b, aLabel, bLabel]);
  return <section aria-label={`Contact grid for ${aLabel} and ${bLabel}`} className="space-y-3">
    <p className="text-sm text-muted-foreground">{g.count} calculated {g.count === 1 ? 'contact' : 'contacts'}. {possessive(aLabel)} points run down, {possessive(bLabel)} run across. An empty square means no aspect within orb. Nothing here is a score.</p>
    {g.notes.map(n => <p key={n} className="text-sm">{n}</p>)}
    <div className="relative w-full max-w-full overflow-x-auto rounded-lg border border-border bg-card [contain:inline-size]" tabIndex={0} role="region" aria-label="Contact grid, scrolls sideways">
      <table className="w-max min-w-full border-collapse text-center text-xs">
        <caption className="sr-only">Aspects between {possessive(aLabel)} points (rows) and {possessive(bLabel)} points (columns)</caption>
        <thead><tr><td className="p-1.5" />{g.cols.map(c => <th key={c.key} scope="col" className="p-1.5 font-medium">{c.name}</th>)}</tr></thead>
        <tbody>{g.rows.map(r => <tr key={r.key} className="border-t border-border">
          <th scope="row" className="p-1.5 text-left font-medium">{r.name}</th>
          {g.cols.map(c => { const cell = g.cell(r.key, c.key); return <td key={c.key} className="h-9 min-w-9 border-l border-border p-1" data-contact={cell ? cell.type : undefined}>{cell ? <><span aria-hidden className="text-base text-[hsl(var(--inspect))]">{cell.symbol}</span><span className="sr-only">{cell.type}, orb {cell.orb.toFixed(1)}°{cell.uncertain ? ', approximate' : ''}</span></> : <span className="sr-only">none</span>}</td>; })}
        </tr>)}</tbody>
      </table>
    </div>
    <details><summary className="min-h-11 cursor-pointer content-center font-medium">Read the contacts as a list</summary>
      <ul className="mt-2 divide-y divide-border border-y border-border text-sm">{g.list.map((c, i) => <li key={i} className="py-1.5">{c.text}.</li>)}</ul>
    </details>
  </section>;
}
