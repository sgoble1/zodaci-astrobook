import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SAMPLE_READER, SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';
import { chartSnapshotId } from '@/lib/chartFacts';
import { pointName, type SampleJourney } from '@/lib/sampleJourney';

/**
 * The drawn sample-comic page that matches the sample chapter a visitor came from, with the way back to that chapter.
 * Both belong to the same fictional reader and the same calculated chart; the chart id printed here is the one the
 * chapter shows.
 */
export function SampleComicMatch({ journey }: { journey: SampleJourney }) {
  const { chapter, match, back } = journey;
  const chartId = chartSnapshotId(SAMPLE_READER_INPUT);
  return <section id="from-chapter" tabIndex={-1} aria-labelledby="from-chapter-h" className="sample-result scroll-mt-6 outline-none">
    <header className="sample-starfield">
      <p className="font-label text-sm tracking-[0.14em]">Fictional sample · {SAMPLE_READER.name} · same chart as the chapter</p>
      <h2 id="from-chapter-h" className="text-3xl sm:text-4xl">{match ? match.page.actTitle : 'No drawn page for this chapter'}</h2>
      <p className="text-sm">{match ? `Comic page ${match.page.pageNumber} · ${match.page.placement}` : chapter.placement}</p>
    </header>
    <div className="sample-paper space-y-5">
      <p className="text-sm">You came from the sample chapter <span className="font-medium">“{chapter.title}”</span> ({chapter.volume}).{match ? ' This is the comic page drawn from the same part of her chart.' : ' None of the six drawn sample pages uses the chart points that chapter draws on.'}</p>
      {match && <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <img src={match.page.art} alt={match.page.panels[0].visualPrompt} width={1536} height={1024} loading="lazy" className="w-full border border-border" />
        <div className="min-w-0 space-y-3">
          <ol aria-label="Script for this comic page" className="space-y-3 text-sm">{match.page.panels.map((p, i) => <li key={i} className="border-l-2 border-border pl-3"><p>{p.narration}</p>{p.dialogue && <p className="mt-1 italic">{p.dialogue}</p>}</li>)}</ol>
          <p className="text-sm"><span className="font-medium">Chart points both use:</span> {match.shared.length ? match.shared.map(pointName).join(', ') : 'none named on the page; the pages share a title'}.</p>
        </div>
      </div>}
      <p className="text-xs text-muted-foreground">Chart id <span className="font-mono">{chartId}</span>, the same id the chapter shows under “What this draws on”. The story is illustration, not biography.</p>
      <Button asChild variant="outline" className="sample-inspect min-h-11"><Link to={back}><ArrowLeft className="h-4 w-4" aria-hidden />Back to the chapter “{chapter.title}”</Link></Button>
    </div>
  </section>;
}
