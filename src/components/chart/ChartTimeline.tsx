import type { Timeline, TimelineMarkKind } from '@/lib/chartDiagrams';

const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const LANES: { label: string; kinds: TimelineMarkKind[]; dot: string }[] = [
  { label: 'New Moon', kinds: ['new-moon'], dot: 'bg-foreground' },
  { label: 'Full Moon', kinds: ['full-moon'], dot: 'border border-foreground bg-card' },
  { label: 'Transits', kinds: ['transit'], dot: 'bg-[hsl(var(--inspect))]' },
  { label: 'Year marks', kinds: ['solar-return', 'profection'], dot: 'bg-[hsl(var(--action,var(--primary)))]' },
];

/** A dated track of calculated periods and marks, with the same dates as ordered lists. The drawing is decorative; the lists carry every date. */
export function ChartTimeline({ timeline, title, empty = 'No periods fall in this window.' }: { timeline: Timeline; title: string; empty?: string }) {
  const id = `tl-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const lanes = LANES.map(l => ({ ...l, marks: timeline.marks.filter(m => l.kinds.includes(m.kind)) })).filter(l => l.marks.length > 0);
  const nothing = timeline.rows.length === 0 && timeline.marks.length === 0;
  return <section aria-labelledby={id} className="space-y-3">
    <h3 id={id} className="text-xl">{title}</h3>
    <p className="text-sm text-muted-foreground">{day(timeline.start)} to {day(timeline.end)}, in UTC days. Bars show when each planet is retrograde{lanes.length ? '; dots show New and Full Moons, slow-planet transits to personal points, the solar return and the start of the profection year' : ''}. The lists underneath give the same dates.</p>
    {timeline.notes.map(n => <p key={n} role="note" className="border-l-2 border-accent pl-3 text-sm text-muted-foreground">{n}</p>)}
    {nothing ? <p className="text-sm">{empty}</p> : <>
      <div aria-hidden className="relative space-y-1.5 rounded-lg border border-border bg-card p-3 [contain:inline-size]">
        <div className="relative ml-20 h-4 text-[10px] text-muted-foreground">{timeline.months.map((m, i) => <span key={`${m.label}${m.at}`} className={`absolute -translate-x-1/2 ${i % 2 ? 'hidden sm:inline' : ''}`} style={{ left: `${m.at}%` }}>{m.label}</span>)}</div>
        {timeline.rows.map(r => <div key={`${r.key}${r.start.getTime()}`} className="flex items-center gap-2 text-xs">
          <span className="w-[4.5rem] shrink-0 truncate">{r.label}</span>
          <span className="relative h-3 min-w-0 flex-1 rounded-sm bg-muted"><span data-bar className="absolute inset-y-0 rounded-sm bg-[hsl(var(--inspect))]" style={{ left: `${r.from}%`, width: `${Math.max(r.to - r.from, 0.8)}%` }} /></span>
        </div>)}
        {lanes.map(l => <div key={l.label} className="flex items-center gap-2 text-xs">
          <span className="w-[4.5rem] shrink-0 truncate">{l.label}</span>
          <span className="relative h-3 min-w-0 flex-1 rounded-sm bg-muted/50">{l.marks.map(m => <span key={`${m.kind}${m.date.getTime()}`} data-mark={m.kind} className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${l.dot}`} style={{ left: `${m.at}%` }} />)}</span>
        </div>)}
      </div>
      {timeline.rows.length > 0 && <>
        <h4 className="font-label text-sm text-primary">Retrograde periods</h4>
        <ol aria-label="Retrograde periods" className="divide-y divide-border border-y border-border text-sm">{timeline.rows.map(r => <li key={`${r.key}${r.start.getTime()}`} className="py-2">{r.text}{r.startsBefore ? ' (already under way)' : ''}{r.endsAfter ? ' (continues past this window)' : ''}.</li>)}</ol>
      </>}
      {timeline.marks.length > 0 && <details className="text-sm">
        <summary className="min-h-11 cursor-pointer content-center font-medium">Moon phases, transits and year marks ({timeline.marks.length} dates)</summary>
        <ol aria-label="Moon phases, transits and year marks" className="mt-2 divide-y divide-border border-y border-border">{timeline.marks.map(m => <li key={`${m.kind}${m.date.getTime()}`} data-kind={m.kind} className="py-2">{m.text}.</li>)}</ol>
      </details>}
    </>}
  </section>;
}
