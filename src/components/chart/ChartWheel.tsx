import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { spreadAngles } from '@/lib/labelSpread';
import { Link } from 'react-router-dom';
import { ChartProjection, type ChartDevice, type ChartLook } from './ChartProjection';
import { Button } from '@/components/ui/button';
import { SIGNS, SIGN_GLYPH, SIGN_KEYWORDS, BODY_KEYWORDS, fmtLon, type ChartResult } from '@/lib/astro';
import { FIXED_STARS, type SourceRef } from '@/content/compendium';
import { ConfidenceBadge } from '@/components/common/ConfidenceBadge';
import { Cite } from '@/components/common/Cite';
import type { ConfidenceLevel } from '@/content/confidence';

const CALC: SourceRef = { doc: 'Calculated in the app', section: 'astronomy-engine ephemeris · Placidus houses' };
const BAZI_SRC: SourceRef = { doc: 'Calculated in the app', section: 'Four Pillars — solar terms & sexagenary cycle' };

/** Parse "Libra 24°08′" style longitudes from the Compendium into ecliptic degrees. */
const parseLon = (s: string) => {
  const m = s.match(/(Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)\s*~?(\d+)°(?:(\d+)′)?/);
  return m ? SIGNS.indexOf(m[1] as typeof SIGNS[number]) * 30 + +m[2] + (m[3] ? +m[3] / 60 : 0) : null;
};
const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

/** Fixed stars from the Compendium within `orb` degrees of any computed body or angle. */
export function starContacts(r: ChartResult, orb = 1.5) {
  const pts = [...r.bodies.map(b => ({ name: b.name, lon: b.lon })), ...(r.asc != null ? [{ name: 'Ascendant', lon: r.asc }, { name: 'Midheaven', lon: r.mc! }] : [])];
  const out: { star: typeof FIXED_STARS[number]; point: string; orb: number }[] = [];
  FIXED_STARS.forEach(s => { const l = parseLon(s.degree); if (l == null) return; pts.forEach(p => { const o = sep(l, p.lon); if (o <= orb) out.push({ star: s, point: p.name, orb: o }); }); });
  return out.sort((a, b) => a.orb - b.orb);
}

type Sel = { kind: 'body' | 'angle' | 'aspect' | 'pillar' | 'sign' | 'star'; id: string } | null;
const ASPECT_TONE: Record<string, string> = { Conjunction: 'hsl(var(--chart-ink))', Trine: 'hsl(var(--chart-harmony))', Sextile: 'hsl(var(--chart-harmony))', Square: 'hsl(var(--chart-signal))', Opposition: 'hsl(var(--chart-signal))' };

/**
 * Computed natal wheel: zodiac ring, houses, planets, aspect lines and an outer Ba Zi ring.
 * Every element is clickable and opens a detail panel with its confidence badge and source citation.
 */
export function ChartWheel({ r, sourcesFor, device = 'projector', presentation, highlight, focus = false }: {
  r: ChartResult; sourcesFor?: (key: string) => { label: string; href: string }[]; device?: ChartDevice; presentation?: ChartLook;
  /** Point keys (planet keys, 'asc', 'mc') to ring on the wheel. Marks only; positions are never moved. */
  highlight?: string[];
  /** With a highlight, fade every other planet and every aspect that does not join two highlighted points. */
  focus?: boolean;
}) {
  const [sel, setSel] = useState<Sel>(null);
  const lit = useMemo(() => new Set(highlight ?? []), [highlight]);
  const dimming = focus && lit.size > 0;
  const litNames = useMemo(() => new Set([...r.bodies.filter(b => lit.has(b.key)).map(b => b.name), ...(lit.has('asc') ? ['Ascendant'] : []), ...(lit.has('mc') ? ['Midheaven'] : [])]), [r, lit]);
  const mark = (key: string) => ({ 'data-point': key, ...(lit.has(key) ? { 'data-highlight': 'true' } : dimming ? { 'data-dim': 'true', opacity: 0.28 } : {}) });
  const asc = r.asc ?? 0;
  const S = 440, C = S / 2;
  // Place the Ascendant on the left (9 o'clock), zodiac running counter-clockwise.
  const ang = (lon: number) => (180 + (lon - asc)) * Math.PI / 180;
  const xy = (lon: number, rad: number) => [C + rad * Math.cos(ang(lon)), C - rad * Math.sin(ang(lon))] as const;
  const stars = useMemo(() => starContacts(r), [r]);

  // Spread glyphs that sit close together.
  const placed = useMemo(() => {
    // 11° keeps the 12-unit discs from touching at this radius, also across 0°; a line still runs to each true position.
    const shown = spreadAngles(r.bodies.map(b => b.lon), 11);
    return r.bodies.map((b, i) => ({ b, shown: shown[i] })).sort((a, b) => a.b.lon - b.b.lon);
  }, [r]);

  const detail = (() => {
    if (!sel) return null;
    if (sel.kind === 'body') {
      const b = r.bodies.find(x => x.key === sel.id)!; const extra = sourcesFor?.(b.key) ?? [];
      return { title: `${b.glyph} ${b.name} in ${b.sign}`, sub: `${b.deg}°${String(b.min).padStart(2, '0')}′${b.retro && !b.key.includes('Node') ? ' retrograde' : ''}${b.house ? ` · house ${b.house}` : ''}`, body: `${BODY_KEYWORDS[b.key]} expressed through ${b.sign}: ${SIGN_KEYWORDS[b.sign]}.`, level: b.confidence, note: b.note ?? 'Calculated from the ephemeris.', src: CALC, links: [...extra, ...stars.filter(s => s.point === b.name).map(s => ({ label: `★ ${s.star.name} (${s.orb.toFixed(1)}°)`, href: `/compendium#${s.star.id}` })), ...r.aspects.filter(a => a.a === b.name || a.b === b.name).slice(0, 6).map(a => ({ label: `${a.a} ${a.symbol} ${a.b}`, href: '' }))] };
    }
    if (sel.kind === 'angle') { const l = sel.id === 'Ascendant' ? r.asc! : r.mc!; return { title: sel.id, sub: fmtLon(l).text, body: `${sel.id === 'Ascendant' ? 'How you meet the world' : 'Public direction and vocation'}: ${SIGN_KEYWORDS[fmtLon(l).sign]}.`, level: (r.input.time ? 'derived' : 'ambiguous') as ConfidenceLevel, note: 'Angles move about 1° every 4 minutes of birth time.', src: CALC, links: sourcesFor?.(sel.id === 'Ascendant' ? 'asc' : 'mc') ?? [] }; }
    if (sel.kind === 'aspect') { const a = r.aspects[+sel.id]; return { title: `${a.a} ${a.symbol} ${a.b}`, sub: `${a.type} · ${a.orb.toFixed(2)}° orb · ${a.direction === 'undetermined' ? 'direction not determined' : a.direction}`, body: `A ${a.type.toLowerCase()} links ${a.a} and ${a.b}. The smaller the orb, the stronger the link.`, level: 'derived' as ConfidenceLevel, note: 'Angle between two calculated longitudes.', src: CALC, links: [] }; }
    if (sel.kind === 'pillar') { const p = r.bazi.find(x => x.label === sel.id)!; return { title: `${p.label} pillar · ${p.stem}${p.branch}`, sub: `${p.romanized} · ${p.polarity} ${p.stemElement} ${p.animal}`, body: `${p.note} Heavenly stem ${p.stemElement}, earthly branch ${p.branchElement} (${p.animal}).`, level: p.confidence, note: p.note, src: BAZI_SRC, links: [{ label: 'Chinese astrology page', href: '/chinese' }] }; }
    if (sel.kind === 'star') { const s = stars[+sel.id]; return { title: `★ ${s.star.name}`, sub: `${s.star.degree} · conjunct ${s.point} (${s.orb.toFixed(2)}°)`, body: s.star.meaning, level: 'derived' as ConfidenceLevel, note: 'Star degree from the Compendium; contact found by comparing with the calculated position.', src: s.star.source, links: [{ label: 'Open full entry', href: `/compendium#${s.star.id}` }, { label: 'On the star map', href: `/star-map#${s.star.id}` }] }; }
    const i = +sel.id; return { title: `${SIGN_GLYPH[i]} ${SIGNS[i]}`, sub: `${i * 30}°–${i * 30 + 30}° ecliptic`, body: SIGN_KEYWORDS[SIGNS[i]], level: 'confirmed' as ConfidenceLevel, note: 'Tropical zodiac boundaries.', src: CALC, links: [] };
  })();

  const is = (k: Sel) => sel?.kind === k?.kind && sel?.id === k?.id;
  // Every interactive mark is keyboard reachable, with a hit area larger than the glyph it covers.
  const press = (k: NonNullable<Sel>) => ({
    role: 'button' as const, tabIndex: 0, className: 'cursor-pointer outline-none [&:focus-visible>.hit]:stroke-[hsl(var(--ring))]',
    onClick: () => setSel(k),
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(k); } },
  });
  const uid = useId().replace(/:/g, '');
  return (
    <div className="chart-wheel-host"><div className="chart-wheel-grid">
      <ChartProjection device={device} variant={presentation}>
      <svg viewBox={`0 0 ${S} ${S}`} className="w-full max-w-[460px] mx-auto" role="group" aria-label="Natal chart wheel — choose any planet, sign, aspect or pillar for details">
        <defs>
          <radialGradient id={`vellum-${uid}`} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="hsl(var(--chart-soft))" />
            <stop offset="100%" stopColor="hsl(var(--chart-screen))" />
          </radialGradient>
          <radialGradient id={`sky-${uid}`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="hsl(var(--chart-soft))" />
            <stop offset="100%" stopColor="hsl(var(--chart-screen))" />
          </radialGradient>
          <radialGradient id={`orb-${uid}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="hsl(var(--chart-signal) / .18)" />
            <stop offset="100%" stopColor="hsl(var(--chart-screen))" />
          </radialGradient>
        </defs>
        <g>
          {/* Illuminated rings: vellum zodiac band, night-sky house field */}
          <circle cx={C} cy={C} r={185} fill={`url(#vellum-${uid})`} stroke="hsl(var(--chart-ink))" strokeWidth={1.5} />
          <circle cx={C} cy={C} r={189} fill="none" stroke="hsl(var(--chart-ink) / .35)" strokeWidth={0.6} />
          <circle cx={C} cy={C} r={155} fill={`url(#sky-${uid})`} stroke="hsl(var(--chart-ink) / .7)" />
          <circle cx={C} cy={C} r={95} fill="none" stroke="hsl(var(--chart-ink) / .35)" strokeWidth={0.6} />
          {/* Ba Zi outer ring */}
          {r.bazi.map((p, i) => { const a0 = (i * 90 - 45) * Math.PI / 180; const x = C + 207 * Math.cos(a0 - Math.PI / 2 + Math.PI / 4), y = C + 207 * Math.sin(a0 - Math.PI / 2 + Math.PI / 4);
            return <g key={p.label} {...press({ kind: 'pillar', id: p.label })} aria-label={`${p.label} pillar ${p.romanized}`}><circle className="hit" cx={x} cy={y} r={18} fill={is({ kind: 'pillar', id: p.label }) ? 'hsl(var(--chart-select))' : 'hsl(var(--chart-soft))'} stroke="hsl(var(--chart-ink))" strokeWidth={1.2} /><text x={x} y={y + 5} textAnchor="middle" fontSize="13" fill="hsl(var(--chart-ink))">{p.stem}{p.branch}</text><title>{p.label} pillar {p.romanized}</title></g>; })}
          {SIGNS.map((s, i) => { const [x1, y1] = xy(i * 30, 155), [x2, y2] = xy(i * 30, 185), [tx, ty] = xy(i * 30 + 15, 170); const on = is({ kind: 'sign', id: String(i) });
            const [a1x, a1y] = xy(i * 30, 185), [a2x, a2y] = xy(i * 30 + 30, 185), [b1x, b1y] = xy(i * 30 + 30, 155), [b2x, b2y] = xy(i * 30, 155);
            return <g key={s} {...press({ kind: 'sign', id: String(i) })} aria-label={s}>
              <path className="hit" d={`M${a1x},${a1y} A185,185 0 0 0 ${a2x},${a2y} L${b1x},${b1y} A155,155 0 0 1 ${b2x},${b2y} Z`} fill={on ? 'hsl(var(--chart-select))' : 'transparent'} stroke="transparent" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="hsl(var(--chart-ink) / .7)" strokeWidth={0.8} />
              <text x={tx} y={ty + 5} textAnchor="middle" fontSize="20" fill={on ? 'hsl(var(--chart-signal))' : 'hsl(var(--chart-ink))'}>{`${SIGN_GLYPH[i]}\uFE0E`}</text>
            </g>; })}
          {r.cusps?.map((c, i) => { const [x1, y1] = xy(c, 95), [x2, y2] = xy(c, 155), [tx, ty] = xy(c + 4, 102); const angle = i % 3 === 0;
            return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={angle ? 'hsl(var(--chart-ink))' : 'hsl(var(--chart-line) / .55)'} strokeWidth={angle ? 1.6 : 0.6} strokeDasharray={angle ? undefined : '2 3'} /><text x={tx} y={ty + 3} fontSize="8" className="wheel-house-no" textAnchor="middle" fill="hsl(var(--chart-line) / .8)">{i + 1}</text></g>; })}
          {r.aspects.map((a, i) => { const A = r.bodies.find(b => b.name === a.a), B = r.bodies.find(b => b.name === a.b); if (!A || !B) return null; const [x1, y1] = xy(A.lon, 92), [x2, y2] = xy(B.lon, 92); const on = is({ kind: 'aspect', id: String(i) });
            return <g key={i} {...press({ kind: 'aspect', id: String(i) })} {...(dimming && !(litNames.has(a.a) && litNames.has(a.b)) ? { 'data-dim': 'true', opacity: 0.18 } : {})} aria-label={`${a.a} ${a.type} ${a.b}`}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={10} /><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ASPECT_TONE[a.type] ?? 'hsl(var(--muted-foreground))'} strokeOpacity={on ? 1 : 0.5} strokeWidth={on ? 3 : 1.2} /><title>{a.a} {a.type} {a.b}</title></g>; })}
          {placed.map(({ b, shown }) => { const [x, y] = xy(shown, 130), [dx, dy] = xy(b.lon, 155); const on = is({ kind: 'body', id: b.key }); const sure = b.confidence === 'confirmed' || b.confidence === 'derived';
            return <g key={b.key} {...press({ kind: 'body', id: b.key })} {...mark(b.key)} aria-label={`${b.name} in ${b.sign} ${b.deg} degrees`}>{lit.has(b.key) && <circle className="focus-ring" cx={x} cy={y} r={16} fill="none" stroke="hsl(var(--chart-focus, var(--ring)))" strokeWidth={2.4} />}<line x1={dx} y1={dy} x2={x} y2={y} stroke="hsl(var(--chart-ink) / .45)" strokeWidth={0.6} /><circle cx={x} cy={y} r={17} fill="transparent" /><circle className="hit" cx={x} cy={y} r={12} fill={on ? 'hsl(var(--chart-select))' : `url(#orb-${uid})`} stroke={sure ? 'hsl(var(--chart-ink) / .8)' : 'hsl(var(--destructive))'} strokeWidth={on ? 1.8 : 1} /><text x={x} y={y + 5} textAnchor="middle" fontSize="14" fill="hsl(var(--chart-ink))">{b.glyph}</text><title>{b.name} {b.sign} {b.deg}°</title></g>; })}
          {stars.map((s, i) => { const l = parseLon(s.star.degree)!; const [x, y] = xy(l, 190);
            return <g key={i} {...press({ kind: 'star', id: String(i) })} aria-label={`Fixed star ${s.star.name}`}><circle cx={x} cy={y} r={9} fill="transparent" /><text x={x} y={y + 4} textAnchor="middle" fontSize="12" fill="hsl(var(--chart-signal))">★</text><title>{s.star.name}</title></g>; })}
          {r.asc != null && [['Ascendant', r.asc, 'AC'], ['Midheaven', r.mc!, 'MC']].map(([n, l, t]) => { const [x, y] = xy(l as number, 70);
            const key = n === 'Ascendant' ? 'asc' : 'mc'; return <g key={n as string} {...press({ kind: 'angle', id: n as string })} {...mark(key)} aria-label={n as string}>{lit.has(key) && <circle className="focus-ring" cx={x} cy={y - 1} r={14} fill="none" stroke="hsl(var(--chart-focus, var(--ring)))" strokeWidth={2.4} />}<circle cx={x} cy={y - 1} r={12} fill="transparent" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" className="wheel-angle" fontWeight={700} fill="hsl(var(--chart-ink))">{t as string}</text></g>; })}
        </g>
      </svg>
      </ChartProjection>

      <aside className="chart-projection-detail min-h-[220px]" aria-live="polite">
        {!detail ? (
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="font-display text-lg text-foreground">Tap anything on the wheel</p>
            <p>Planets, signs, aspect lines, the AC/MC angles, gold ★ fixed-star contacts and the four Ba Zi pillars on the outer ring all open their details here, with a confidence badge and a source. You can also use Tab and Enter.</p>
            <p className="text-xs">Red-ringed planets have a lower-confidence position (usually because the birth time is unknown).</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2"><h3 className="font-display text-xl">{detail.title}</h3><ConfidenceBadge level={detail.level} note={detail.note} /></div>
            <div className="text-xs font-mono text-muted-foreground">{detail.sub}</div>
            <p className="text-sm">{detail.body}<Cite source={detail.src} /></p>
            {detail.links.length > 0 && <div className="flex flex-wrap gap-1.5 pt-1">{detail.links.map((l, i) => l.href ? <Link key={i} to={l.href} className="text-xs border border-gold/50 rounded px-2 py-0.5 hover:bg-gold/10">{l.label}</Link> : <span key={i} className="text-xs border border-border rounded px-2 py-0.5">{l.label}</span>)}</div>}
            <Button variant="ghost" size="sm" onClick={() => setSel(null)}>Clear selection</Button>
          </div>
        )}
      </aside>
    </div></div>
  );
}
