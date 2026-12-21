import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ScanSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChartWheel } from '@/components/chart/ChartWheel';
import { ChartFactRegister } from '@/components/chart/ChartFactRegister';
import type { ChartResult } from '@/lib/astro';
import type { EditionPage } from '@/content/sampleEdition';
import { PROVENANCE, pageProvenance, passageSources } from '@/lib/provenance';

export type SampleView = 'focused' | 'full' | 'positions';
export const SAMPLE_VIEWS: { id: SampleView; label: string; note: string }[] = [
  { id: 'focused', label: 'Focused view', note: 'Only the points this passage uses stay bright.' },
  { id: 'full', label: 'Full wheel', note: 'The whole chart, every planet and line.' },
  { id: 'positions', label: 'Positions', note: 'The same chart as a table.' },
];

/**
 * One illustrated passage of the fictional sample reader, tied to the exact chart points it draws on. The wheel, the
 * source list and the table all read the same calculated facts; nothing here is typed by hand.
 */
export function SampleResult({ chart, page, paragraphs, view, onView, onContinue, comicTo, defaultOpen = false }: {
  chart: ChartResult; page: EditionPage; paragraphs: string[]; view: SampleView; onView: (v: SampleView) => void; onContinue: () => void; /** Address of the matching sample comic page, when one exists. */ comicTo?: string; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const sources = useMemo(() => passageSources(chart, page.drawsOn), [chart, page]);
  const kinds = pageProvenance(page);
  const panel = useId();
  const marked = open || view === 'focused' ? page.drawsOn : undefined;
  return <section className="sample-result" aria-labelledby={`${panel}-title`}>
    <header className="sample-starfield">
      <p className="font-label text-sm tracking-[0.14em]">Fictional sample · {PROVENANCE[kinds.reader].label}</p>
      <h2 id={`${panel}-title`} className="text-3xl sm:text-4xl">{page.title}</h2>
      <p className="text-sm">{page.placement}</p>
    </header>
    <div className="sample-paper">
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <img src={page.image} alt={page.imageAlt} width={900} height={1100} className="sample-plate mx-auto w-full max-w-60 object-contain" />
        <div className="min-w-0 space-y-4">
          <p className="font-label text-sm text-primary">{page.volume}</p>
          {paragraphs.map((p, i) => <p key={i} className="max-w-prose leading-relaxed">{p}</p>)}
          <p className="text-xs text-muted-foreground">{PROVENANCE[kinds.body].label}: {PROVENANCE[kinds.body].note}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="button" variant="outline" className="sample-inspect" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(v => !v)}><ScanSearch className="h-4 w-4" aria-hidden />What this draws on</Button>
            <Button type="button" variant="primary" className="sample-cta" onClick={onContinue}>Continue this chapter<ArrowRight className="h-4 w-4" aria-hidden /></Button>
          </div>
          {comicTo && <p className="text-sm"><Link to={comicTo} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">See this passage as a comic page</Link></p>}
        </div>
      </div>
      <div id={panel} hidden={!open} className="sample-sources">
        <h3 className="text-xl">What this passage draws on</h3>
        <p className="text-sm text-muted-foreground">{PROVENANCE.calculated.label}: {PROVENANCE.calculated.note} These {sources.points.length} points are ringed on the chart below.</p>
        <ul aria-label="Chart points this passage draws on" className="grid gap-3 sm:grid-cols-2">{sources.points.map(f => <li key={f.id} data-source-point={f.id} className="sample-source">
          <p className="font-medium">{f.label} <span className="font-normal">· {f.value}</span></p>
          <p className="text-xs text-muted-foreground">{f.method}. {f.source}.</p>
        </li>)}</ul>
        {sources.aspects.length > 0 && <><h4 className="font-label text-sm text-primary">Angles between them</h4>
          <ul aria-label="Aspects between these points" className="flex flex-wrap gap-x-5 gap-y-1 text-sm">{sources.aspects.map(a => <li key={a.id}>{a.label} · {a.value}</li>)}</ul></>}
        <p className="text-xs text-muted-foreground">Chart id <span className="font-mono">{sources.snapshot}</span>. The closing question on each page is {PROVENANCE[kinds.reflection].label.toLowerCase()}, not a chart fact.</p>
      </div>
      <div className="space-y-4 border-t border-border pt-5">
        <div role="group" aria-label="Chart view" className="sample-views">{SAMPLE_VIEWS.map(v => <button key={v.id} type="button" aria-pressed={view === v.id} title={v.note} onClick={() => onView(v.id)}>{v.label}</button>)}</div>
        <p className="text-sm text-muted-foreground" aria-live="polite">{SAMPLE_VIEWS.find(v => v.id === view)!.note}</p>
        {view === 'positions'
          ? <ChartFactRegister chart={chart} drawn={page.drawsOn} fileName="rosalind-sample-fact-sheet" />
          : <ChartWheel r={chart} presentation="paper" highlight={marked} focus={view === 'focused'} />}
      </div>
    </div>
  </section>;
}
