import { useMemo } from 'react';
import type { ChartResult } from '@/lib/astro';
import { traditionView } from '@/lib/chartDiagrams';

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const DIR_NAME: Record<string, string> = { N: 'North', NE: 'North-east', E: 'East', SE: 'South-east', S: 'South', SW: 'South-west', W: 'West', NW: 'North-west' };

/**
 * Three tradition-specific diagrams, each kept to its own method: the Ba Zi pillars as calculated, the Lo Shu square
 * from the birth date's digits, and the Eight Mansions compass. Every drawing has its table or list beside it.
 */
export function TraditionDiagrams({ chart }: { chart: ChartResult }) {
  const v = useMemo(() => traditionView(chart, chart.input.sex ?? 'unspecified'), [chart]);
  const by = new Map(v.kua?.directions.map(d => [d.dir, d]) ?? []);
  return <div className="space-y-8">
    <section aria-labelledby="td-pillars" className="space-y-3">
      <h3 id="td-pillars" className="text-xl">Ba Zi pillars</h3>
      <p className="text-sm text-muted-foreground">Stem above branch for each pillar, from solar-term boundaries. A pillar that depends on the birth hour is marked when the time is uncertain.</p>
      <div className="relative w-full max-w-full overflow-x-auto [contain:inline-size]"><table className="w-full min-w-[20rem] border-collapse text-center text-sm">
        <caption className="sr-only">Ba Zi pillars: stem, branch, elements and animal</caption>
        <thead><tr><td />{v.pillars.map(p => <th key={p.label} scope="col" className="p-2 font-label text-xs tracking-[0.12em]">{p.label}</th>)}</tr></thead>
        <tbody>
          <tr className="border-t border-border"><th scope="row" className="p-2 text-left font-medium">Stem</th>{v.pillars.map(p => <td key={p.label} className="p-2"><span className="block text-2xl" lang="zh">{p.stem}</span><span className="text-xs text-muted-foreground">{p.polarity} {p.stemElement}</span></td>)}</tr>
          <tr className="border-t border-border"><th scope="row" className="p-2 text-left font-medium">Branch</th>{v.pillars.map(p => <td key={p.label} className="p-2"><span className="block text-2xl" lang="zh">{p.branch}</span><span className="text-xs text-muted-foreground">{p.animal} · {p.branchElement}</span></td>)}</tr>
          <tr className="border-y border-border"><th scope="row" className="p-2 text-left font-medium">Reading</th>{v.pillars.map(p => <td key={p.label} className="p-2 text-xs">{p.romanized}{p.confidence !== 'calculated' ? <span className="block text-muted-foreground">{p.note}</span> : null}</td>)}</tr>
        </tbody>
      </table></div>
    </section>
    <section aria-labelledby="td-loshu" className="space-y-3">
      <h3 id="td-loshu" className="text-xl">Lo Shu square</h3>
      <p className="text-sm text-muted-foreground">How often each digit of the birth date appears, placed on the Lo Shu square. Zeros have no square. A symbolic convention, not a measurement.</p>
      <div className="flex flex-wrap items-start gap-6">
        <table className="border-collapse text-center"><caption className="sr-only">Lo Shu square with the count of each digit in the birth date</caption>
          <tbody>{[0, 1, 2].map(row => <tr key={row}>{v.loShu.slice(row * 3, row * 3 + 3).map(c => <td key={c.n} data-count={c.count} className={`h-16 w-16 border border-border ${c.count ? 'bg-card' : 'bg-muted/40 text-muted-foreground'}`}><span className="block text-lg font-medium">{c.n}</span><span className="text-xs">{c.count ? `×${c.count}` : 'absent'}</span></td>)}</tr>)}</tbody>
        </table>
        <ul className="min-w-0 flex-1 space-y-1 text-sm">
          <li>Complete lines: {v.loShuComplete.length ? v.loShuComplete.map(l => l.join('–')).join(', ') : 'none'}.</li>
          <li>Empty lines: {v.loShuAbsent.length ? v.loShuAbsent.map(l => l.join('–')).join(', ') : 'none'}.</li>
        </ul>
      </div>
    </section>
    <section aria-labelledby="td-kua" className="space-y-3">
      <h3 id="td-kua" className="text-xl">Eight Mansions compass</h3>
      {!v.kua ? <p className="text-sm">{v.kuaMissing}</p> : <>
        <p className="text-sm text-muted-foreground">{v.kua.text}. Four supportive and four challenging directions from the standard Eight Mansions table.</p>
        <div className="grid items-start gap-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <svg viewBox="0 0 200 200" role="img" aria-label={`Compass for Kua ${v.kua.kua}: supportive directions ${v.kua.directions.filter(d => d.good).map(d => DIR_NAME[d.dir]).join(', ')}`} className="w-full max-w-60">
            <circle cx="100" cy="100" r="92" fill="none" stroke="hsl(var(--border))" />
            {DIRS.map((d, i) => { const a = (i * 45 - 90) * Math.PI / 180, x = 100 + 68 * Math.cos(a), y = 100 + 68 * Math.sin(a), m = by.get(d); return <g key={d} data-dir={d} data-good={m?.good ? 'yes' : 'no'}>
              <circle cx={x} cy={y} r="17" fill={m?.good ? 'hsl(var(--inspect))' : 'hsl(var(--card))'} stroke="hsl(var(--inspect))" strokeDasharray={m?.good ? undefined : '3 3'} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill={m?.good ? 'hsl(var(--inspect-foreground))' : 'hsl(var(--foreground))'}>{d}</text>
            </g>; })}
            <text x="100" y="97" textAnchor="middle" fontSize="11" fill="hsl(var(--muted-foreground))">Kua</text>
            <text x="100" y="116" textAnchor="middle" fontSize="20" fill="hsl(var(--foreground))">{v.kua.kua}</text>
          </svg>
          <ol className="divide-y divide-border border-y border-border text-sm">{v.kua.directions.map(d => <li key={d.dir} className="py-1.5"><span className="font-medium">{DIR_NAME[d.dir] ?? d.dir}</span> · {d.mansion} · {d.good ? 'supportive' : 'challenging'}: {d.meaning}</li>)}</ol>
        </div>
        <details className="text-sm"><summary className="min-h-11 cursor-pointer content-center font-medium">How the Kua number was worked out</summary><ol className="mt-1 list-decimal space-y-1 pl-5">{v.kua.steps.map(s => <li key={s}>{s}</li>)}</ol></details>
      </>}
    </section>
  </div>;
}
