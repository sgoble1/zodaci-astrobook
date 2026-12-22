import { useMemo, useState } from 'react';
import type { ChartInput } from '@/lib/astro';
import { houseSystemsCompared, sensitivitySummary, systemsSummary, timeSensitivity, type TimeSensitivity } from '@/lib/chartCertainty';
import { Button } from '@/components/ui/button';

/**
 * "How firm is this chart?" (provisional name): the house each planet falls in under every house system offered, and
 * how far the birth time would have to move before something changes. Recalculated on this page from the saved birth
 * details; nothing is sent anywhere and nothing is saved.
 */
export function ChartCertainty({ input }: { input: ChartInput }) {
  const systems = useMemo(() => { try { return houseSystemsCompared(input); } catch { return null; } }, [input]);
  const [range, setRange] = useState(30);
  const [result, setResult] = useState<TimeSensitivity | null | 'failed'>(null);
  const run = (r: number) => { setRange(r); try { setResult(timeSensitivity(input, r)); } catch { setResult('failed'); } };
  return <section aria-labelledby="firm-h" className="space-y-5">
    <div><h2 id="firm-h" className="font-display text-2xl">How firm is this chart?</h2>
      <p className="text-sm text-muted-foreground">Planet signs depend on the date. Houses and the rising sign also depend on the birth time and on which house system is used. These two checks show how much.</p></div>
    <div className="space-y-2">
      <h3 className="text-lg">House systems side by side</h3>
      {!systems ? <p role="alert" className="text-sm text-destructive">The comparison could not be worked out. Reload the page to try again.</p> : <>
        <p className="text-sm" role="status">{systemsSummary(systems)}</p>
        {systems.timed && <div className="overflow-x-auto"><table className="w-full min-w-[26rem] text-sm">
          <caption className="sr-only">House of each planet under each house system</caption>
          <thead><tr className="border-b border-border text-left"><th scope="col" className="py-2 pr-3 font-medium">Planet</th>{systems.systems.map(s => <th key={s.id} scope="col" className="py-2 pr-3 font-medium">{s.label}</th>)}</tr></thead>
          <tbody>{systems.rows.map(r => <tr key={r.key} className="border-b border-border/60"><th scope="row" className="py-2 pr-3 text-left font-normal">{r.name}{!r.agrees && <span className="sr-only"> (differs between systems)</span>}</th>{systems.systems.map(s => <td key={s.id} className={`py-2 pr-3 tabular-nums ${r.agrees ? 'text-muted-foreground' : 'font-medium'}`}>{r.houses[s.id] ?? 'not calculated'}</td>)}</tr>)}</tbody>
        </table></div>}
        <details><summary className="min-h-11 cursor-pointer content-center text-sm font-medium">What each system does</summary>
          <dl className="mt-1 space-y-2 text-sm">{systems.systems.map(s => <div key={s.id}><dt className="font-medium">{s.label}</dt><dd className="text-muted-foreground">{s.note}</dd></div>)}</dl>
          <p className="mt-2 text-xs text-muted-foreground">These are different conventions for dividing the sky, each with a long tradition. The calculation cannot say one is correct; where they disagree, read both houses as possible.</p>
        </details></>}
    </div>
    <div className="space-y-2">
      <h3 className="text-lg">If the birth time is a little off</h3>
      {!input.time ? <p className="text-sm text-muted-foreground">{sensitivitySummary({ timed: false, range, changes: [], steady: [], firstChange: null })}</p> : <>
        <p className="text-sm text-muted-foreground">Recorded birth times are often rounded. Choose how far off yours might be to see what would read differently. This uses your saved house system.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="How far off the birth time might be">{[15, 30, 60, 120].map(r => <Button key={r} type="button" size="sm" variant={result && result !== 'failed' && range === r ? 'default' : 'outline'} aria-pressed={!!result && result !== 'failed' && range === r} className="min-h-11" onClick={() => run(r)}>Up to {r} minutes</Button>)}</div>
        {result === 'failed' && <p role="alert" className="text-sm text-destructive">The check could not be worked out. Reload the page to try again.</p>}
        {result && result !== 'failed' && <div role="status" className="space-y-2 text-sm">
          <p>{sensitivitySummary(result)}</p>
          {result.changes.length > 0 && <ul className="divide-y divide-border border-y border-border">{result.changes.map(c => <li key={`${c.what}${c.direction}`} className="py-2"><span className="font-medium">{c.what}:</span> {c.from} → {c.to} if born {c.minutes} {c.minutes === 1 ? 'minute' : 'minutes'} {c.direction}</li>)}</ul>}
          {result.steady.length > 0 && <p className="text-muted-foreground">Unchanged within {result.range} minutes either way: {result.steady.join(', ')}.</p>}
          <p className="text-xs text-muted-foreground">This shows what the calculation would give at other times. It does not say what your real birth time was.</p>
        </div>}</>}
    </div>
  </section>;
}
