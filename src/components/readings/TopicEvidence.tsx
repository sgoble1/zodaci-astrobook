import { useMemo, useState } from 'react';
import { computeChart, type ChartInput } from '@/lib/astro';
import { FINDINGS_NOTE, topicFindings } from '@/lib/topicFindings';

const CERTAINTY = { calculated: 'Calculated', provisional: 'Provisional', unavailable: 'Not calculated' } as const;
/**
 * "What this reading rests on": calculated positions, the traditional link to the topic, and whether the text names
 * each one, kept as three separate labelled things. Worked out on this page when opened; no request, no charge.
 */
export function TopicEvidence({ slug, input, content }: { slug: string; input: ChartInput; content: string }) {
  const [open, setOpen] = useState(false);
  const f = useMemo(() => { if (!open) return null; try { return topicFindings(slug, computeChart(input), content); } catch { return 'failed' as const; } }, [open, slug, input, content]);
  return <details className="border-t border-border pt-3 text-sm" onToggle={e => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
    <summary className="min-h-11 cursor-pointer content-center font-medium">What this reading rests on</summary>
    {f === 'failed' && <p role="alert" className="text-destructive">This could not be worked out. Reload the page to try again.</p>}
    {f && f !== 'failed' && <div className="mt-2 space-y-4">
      {f.scope === 'none' ? <p className="text-muted-foreground">{f.leftOut[0]}</p> : <>
        <div className="overflow-x-auto"><table className="w-full min-w-[30rem]">
          <caption className="pb-2 text-left text-xs text-muted-foreground">Chart points commonly read for this topic</caption>
          <thead><tr className="border-b border-border text-left"><th scope="col" className="py-2 pr-3 font-medium">Calculated position</th><th scope="col" className="py-2 pr-3 font-medium">Traditional link (a convention)</th><th scope="col" className="py-2 font-medium">Named in this reading</th></tr></thead>
          <tbody>{f.points.map(p => <tr key={p.id} className="border-b border-border/60 align-top">
            <th scope="row" className="py-2 pr-3 text-left font-normal"><span className="font-medium">{p.fact.label}:</span> {p.fact.value}<span className="block text-xs text-muted-foreground">{CERTAINTY[p.fact.certainty]}{p.fact.note ? `. ${p.fact.note}` : ''}</span></th>
            <td className="py-2 pr-3 text-muted-foreground">{p.link}</td>
            <td className="py-2">{p.inText == null ? 'Not checked' : p.inText ? 'Yes' : 'No'}</td>
          </tr>)}</tbody>
        </table></div>
        {f.houses.length > 0 && <div><p className="font-medium">Houses commonly read for this topic</p>
          <ul className="mt-1 space-y-1">{f.houses.map(h => <li key={h.house}>House {h.house} <span className="text-muted-foreground">({h.link}, by convention)</span>: {h.occupants.length ? h.occupants.join(', ') : 'no planets here'}</li>)}</ul></div>}
        {f.aspects.length > 0 && <div><p className="font-medium">Calculated aspects between these points</p>
          <ul className="mt-1 space-y-1">{f.aspects.map(a => <li key={a.id}>{a.label}: {a.value}{a.certainty !== 'calculated' && <span className="text-muted-foreground"> ({CERTAINTY[a.certainty].toLowerCase()})</span>}</li>)}</ul></div>}
        {f.leftOut.length > 0 && <div><p className="font-medium">Left out</p><ul className="mt-1 space-y-1 text-muted-foreground">{f.leftOut.map(t => <li key={t}>{t}</li>)}</ul></div>}
      </>}
      <p className="text-xs leading-snug text-muted-foreground">{FINDINGS_NOTE}</p>
    </div>}
  </details>;
}
