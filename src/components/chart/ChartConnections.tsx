import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import type { ChartResult } from '@/lib/astro';
import { ASPECT_TYPES, balance, connectionAtlas, rulerNetwork, type BalanceRow } from '@/lib/chartDiagrams';

const END: Record<string, string> = { 'own sign': 'which is in its own sign', mutual: 'and the two rule each other’s signs', loop: 'and the trail circles back' };

function Bars({ title, rows, total }: { title: string; rows: BalanceRow[]; total: number }) {
  return <div>
    <h4 className="font-medium">{title}</h4>
    <ul className="mt-2 space-y-2">{rows.map(r => <li key={r.name} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-3 text-sm">
      <span>{r.name}</span>
      <span className="flex items-center gap-2"><span aria-hidden className="h-3 rounded-sm bg-[hsl(var(--inspect))]" style={{ width: `${total ? Math.max(r.count / total * 100, r.count ? 6 : 0) : 0}%` }} /><span className="shrink-0 tabular-nums">{r.count} of {total}</span></span>
      <span className="col-start-2 text-xs text-muted-foreground">{r.points.length ? r.points.join(', ') : 'None'}</span>
    </li>)}</ul>
  </div>;
}

/**
 * Three diagrams drawn from the calculated chart, each with its plain list: element and mode balance (actual counts),
 * the ruler network, and the connection atlas of aspects with filters. Nothing is scored or generated.
 */
export function ChartConnections({ chart }: { chart: ChartResult }) {
  const [params, setParams] = useSearchParams();
  const type = ASPECT_TYPES.find(t => t === params.get('aspect')) ?? null;
  const bal = useMemo(() => balance(chart), [chart]);
  const net = useMemo(() => rulerNetwork(chart), [chart]);
  const whole = useMemo(() => connectionAtlas(chart), [chart]);
  const point = whole.nodes.find(n => n.name === params.get('point'))?.name ?? null;
  const atlas = useMemo(() => connectionAtlas(chart, { type, point }), [chart, type, point]);
  const set = (key: 'aspect' | 'point', value: string | null) => setParams(prev => { const next = new URLSearchParams(prev); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  const R = 118, C = 150;
  const xy = (lon: number, r = R) => { const a = (180 - lon) * Math.PI / 180; return [C + r * Math.cos(a), C - r * Math.sin(a)] as const; };
  const pos = new Map(whole.nodes.map(n => [n.name, xy(n.lon)]));
  const shown = new Set(atlas.links.flatMap(l => [l.a, l.b]));
  return <div className="space-y-8">
    <section aria-labelledby="cc-balance" className="space-y-3">
      <h3 id="cc-balance" className="text-xl">Element and mode balance</h3>
      <p className="text-sm text-muted-foreground">A count of where the {bal.total === 10 ? 'ten planets' : `${bal.total} planets with a settled sign`} sit. It describes the chart’s make-up, not a score.{bal.left.length ? ` Left out: ${bal.left.join(', ')}, because the sign is not certain without a birth time.` : ''}</p>
      <div className="grid gap-6 sm:grid-cols-2"><Bars title="Elements" rows={bal.elements} total={bal.total} /><Bars title="Modes" rows={bal.modes} total={bal.total} /></div>
    </section>
    <section aria-labelledby="cc-rulers" className="space-y-3">
      <h3 id="cc-rulers" className="text-xl">Ruler network</h3>
      <p className="text-sm text-muted-foreground">Each planet answers to the ruler of the sign it is in (traditional rulerships). Follow the trail to see where it ends.{net.finals.length ? ` In its own sign: ${net.finals.join(', ')}.` : ' No planet is in its own sign.'}{net.mutual.length ? ` Ruling each other’s signs: ${net.mutual.map(m => m.join(' and ')).join('; ')}.` : ''}</p>
      <ol className="divide-y divide-border border-y border-border text-sm">{net.rows.map(r => <li key={r.key} className="flex flex-wrap items-baseline gap-x-2 py-2">
        <span className="font-medium">{r.name} in {r.sign}</span>
        <span className="text-muted-foreground">{r.ownSign ? 'rules its own sign' : `${r.chain.slice(1).map(n => `→ ${n}`).join(' ')}, ${END[r.ends]}`}</span>
      </li>)}</ol>
    </section>
    <section aria-labelledby="cc-atlas" className="space-y-3">
      <h3 id="cc-atlas" className="text-xl">Connection atlas</h3>
      <p className="text-sm text-muted-foreground">Every calculated aspect in this chart. Narrow it by kind or by point; the list underneath always says the same thing as the drawing.</p>
      <div role="group" aria-label="Kind of connection" className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant={type ? 'outline' : 'default'} aria-pressed={!type} onClick={() => set('aspect', null)}>All kinds</Button>
        {ASPECT_TYPES.map(t => <Button key={t} type="button" size="sm" variant={type === t ? 'default' : 'outline'} aria-pressed={type === t} onClick={() => set('aspect', type === t ? null : t)}>{t}</Button>)}
      </div>
      <div role="group" aria-label="Point" className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant={point ? 'outline' : 'default'} aria-pressed={!point} onClick={() => set('point', null)}>All points</Button>
        {whole.nodes.map(n => <Button key={n.name} type="button" size="sm" variant={point === n.name ? 'default' : 'outline'} aria-pressed={point === n.name} onClick={() => set('point', point === n.name ? null : n.name)}>{n.name.replace(/ \(.*\)$/, '')}</Button>)}
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <svg viewBox="0 0 300 300" role="img" aria-label={`Drawing of ${atlas.links.length} ${atlas.links.length === 1 ? 'connection' : 'connections'} between points placed by their zodiac longitude. The list gives each one.`} className="mx-auto w-full max-w-[300px]">
          <circle cx={C} cy={C} r={R} fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
          {atlas.links.map(l => { const a = pos.get(l.a), b = pos.get(l.b); return a && b ? <line key={`${l.a}|${l.type}|${l.b}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="hsl(var(--inspect))" strokeWidth={Math.max(0.8, 2.4 - l.orb * 0.25)} strokeDasharray={l.type === 'Square' || l.type === 'Opposition' ? '5 3' : undefined} opacity="0.85" /> : null; })}
          {whole.nodes.map(n => { const [x, y] = pos.get(n.name)!; const [tx, ty] = xy(n.lon, R + 18); const on = shown.has(n.name); return <g key={n.name} opacity={on ? 1 : 0.3}><circle cx={x} cy={y} r={on && point === n.name ? 6 : 4} fill="hsl(var(--inspect))" /><text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize="13" fill="currentColor">{n.glyph}</text></g>; })}
        </svg>
        <div>
          <p role="status" className="text-sm text-muted-foreground">{atlas.links.length} of {whole.links.length} connections{type || point ? ` · ${[type, point].filter(Boolean).join(' · ')}` : ''}. Dashed lines are squares and oppositions; thicker lines are closer to exact.</p>
          {atlas.links.length ? <ul className="mt-2 divide-y divide-border border-y border-border text-sm">{atlas.links.map(l => <li key={`${l.a}|${l.type}|${l.b}`} className="py-2"><span aria-hidden className="mr-2">{l.symbol}</span>{l.text}</li>)}</ul>
            : <div className="mt-2 space-y-2 border-y border-border py-4 text-sm"><p>No connections match this choice.</p><Button type="button" size="sm" variant="outline" onClick={() => setParams(prev => { const next = new URLSearchParams(prev); next.delete('aspect'); next.delete('point'); return next; }, { replace: true })}>Show all connections</Button></div>}
        </div>
      </div>
    </section>
  </div>;
}
