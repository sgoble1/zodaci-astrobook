import type { Timeline } from '@/lib/chartDiagrams';

const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** A dated track of calculated periods with the same periods as an ordered list. The drawing is decorative; the list carries every date. */
export function ChartTimeline({ timeline, title, empty = 'No periods fall in this window.' }: { timeline: Timeline; title: string; empty?: string }) {
  const id = `tl-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return <section aria-labelledby={id} className="space-y-3">
    <h3 id={id} className="text-xl">{title}</h3>
    <p className="text-sm text-muted-foreground">{day(timeline.start)} to {day(timeline.end)}, in UTC days. Bars show when each planet is retrograde; the list underneath gives the same dates and degrees.</p>
    {timeline.rows.length === 0 ? <p className="text-sm">{empty}</p> : <>
      <div aria-hidden className="space-y-1.5 rounded-lg border border-border bg-card p-3">
        <div className="relative ml-20 h-4 text-[10px] text-muted-foreground">{timeline.months.map((m, i) => <span key={`${m.label}${m.at}`} className={`absolute -translate-x-1/2 ${i % 2 ? 'hidden sm:inline' : ''}`} style={{ left: `${m.at}%` }}>{m.label}</span>)}</div>
        {timeline.rows.map(r => <div key={`${r.key}${r.start.getTime()}`} className="flex items-center gap-2 text-xs">
          <span className="w-[4.5rem] shrink-0 truncate">{r.label}</span>
          <span className="relative h-3 min-w-0 flex-1 rounded-sm bg-muted"><span data-bar className="absolute inset-y-0 rounded-sm bg-[hsl(var(--inspect))]" style={{ left: `${r.from}%`, width: `${Math.max(r.to - r.from, 0.8)}%` }} /></span>
        </div>)}
      </div>
      <ol className="divide-y divide-border border-y border-border text-sm">{timeline.rows.map(r => <li key={`${r.key}${r.start.getTime()}`} className="py-2">{r.text}{r.startsBefore ? ' (already under way)' : ''}{r.endsAfter ? ' (continues past this window)' : ''}.</li>)}</ol>
    </>}
  </section>;
}
