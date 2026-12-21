/**
 * Data for the chart diagrams: element and mode balance, the ruler network and the connection atlas. Everything is
 * counted from the calculated chart; nothing here scores or describes a person.
 */
import type { AspectDirection, ChartResult } from './astro';
import { SIGNS } from './astro';
import { SIGN_RULER } from './signRulers';
import { chartFacts, factFor } from './chartFacts';
import { periodsForChart, type RetroPeriod } from './retrogrades';
import { lunarCalendar } from './lunarCalendar';
import { solarReturn } from './solarReturn';
import { annualProfection } from './profections';
import { upcomingEvents } from './transitOverlay';
import { interAspects, possessive } from './synastry';
import { LO_SHU, loShu } from './loshu';
import { dirsFor, groupOf, kuaNumber, KUA_ELEMENT, type Sex } from './kua';

const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;
const MODES = ['Cardinal', 'Fixed', 'Mutable'] as const;
export const elementOf = (sign: string) => ELEMENTS[SIGNS.indexOf(sign as typeof SIGNS[number]) % 4];
export const modeOf = (sign: string) => MODES[SIGNS.indexOf(sign as typeof SIGNS[number]) % 3];

export interface BalanceRow { name: string; count: number; points: string[] }
export interface Balance { elements: BalanceRow[]; modes: BalanceRow[]; left: string[]; total: number }

/** How many of the ten planets sit in each element and mode. A planet whose sign is not settled is left out and named. */
export function balance(chart: ChartResult): Balance {
  const facts = chartFacts(chart);
  const settled = chart.bodies.filter(b => PLANETS.includes(b.key) && factFor(facts, b.key)?.certainty === 'calculated');
  const left = chart.bodies.filter(b => PLANETS.includes(b.key) && !settled.includes(b)).map(b => b.name);
  const rows = (names: readonly string[], of: (sign: string) => string): BalanceRow[] => names.map(name => {
    const points = settled.filter(b => of(b.sign) === name).map(b => b.name);
    return { name, count: points.length, points };
  });
  return { elements: rows(ELEMENTS, elementOf), modes: rows(MODES, modeOf), left, total: settled.length };
}

export interface RulerRow { key: string; name: string; sign: string; ruler: string; rulerName: string; ownSign: boolean; chain: string[]; ends: 'own sign' | 'mutual' | 'loop' }
export interface RulerNetwork { rows: RulerRow[]; finals: string[]; mutual: [string, string][] }

/** Each planet's sign ruler (traditional rulerships), followed from ruler to ruler until it reaches a planet in its own sign or circles back. */
export function rulerNetwork(chart: ChartResult): RulerNetwork {
  const by = new Map(chart.bodies.filter(b => PLANETS.includes(b.key)).map(b => [b.key, b]));
  const rulerOf = (key: string) => SIGN_RULER[by.get(key)!.sign].traditional;
  const rows: RulerRow[] = [...by.values()].map(b => {
    const chain = [b.name]; const seen = new Set([b.key]);
    let at = b.key; let ends: RulerRow['ends'] = 'loop';
    for (;;) {
      const next = rulerOf(at);
      if (next === at) { ends = 'own sign'; break; }
      if (seen.has(next)) { ends = rulerOf(next) === at ? 'mutual' : 'loop'; break; }
      seen.add(next); chain.push(by.get(next)!.name); at = next;
    }
    const ruler = rulerOf(b.key);
    return { key: b.key, name: b.name, sign: b.sign, ruler, rulerName: by.get(ruler)!.name, ownSign: ruler === b.key, chain, ends };
  });
  const mutual: [string, string][] = [];
  for (const a of rows) for (const b of rows) if (a.key < b.key && a.ruler === b.key && b.ruler === a.key) mutual.push([a.name, b.name]);
  return { rows, finals: rows.filter(r => r.ownSign).map(r => r.name), mutual };
}

export const ASPECT_TYPES = ['Conjunction', 'Opposition', 'Trine', 'Square', 'Sextile'] as const;
export type AspectType = typeof ASPECT_TYPES[number];
export interface AtlasLink { a: string; b: string; type: string; symbol: string; orb: number; direction: AspectDirection; text: string }
export interface AtlasNode { name: string; lon: number; glyph: string }
export interface Atlas { nodes: AtlasNode[]; links: AtlasLink[] }

const orbText = (orb: number) => { const d = Math.floor(orb); return `${d}°${String(Math.floor((orb - d) * 60)).padStart(2, '0')}′`; };

/** The chart's calculated aspects as links between points, optionally narrowed to one aspect type or one point. */
export function connectionAtlas(chart: ChartResult, filter: { type?: string | null; point?: string | null } = {}): Atlas {
  const links = chart.aspects
    .filter(a => (!filter.type || a.type === filter.type) && (!filter.point || a.a === filter.point || a.b === filter.point))
    .map(a => ({ a: a.a, b: a.b, type: a.type, symbol: a.symbol, orb: a.orb, direction: a.direction,
      text: `${a.a} ${a.type.toLowerCase()} ${a.b}, orb ${orbText(a.orb)}, ${a.direction === 'undetermined' ? 'direction not determined' : a.direction}` }));
  const lonOf = (name: string) => name === 'Ascendant' ? chart.asc : name === 'Midheaven' ? chart.mc : chart.bodies.find(b => b.name === name)?.lon;
  const glyphOf = (name: string) => name === 'Ascendant' ? 'Asc' : name === 'Midheaven' ? 'MC' : chart.bodies.find(b => b.name === name)?.glyph ?? name.slice(0, 2);
  const names = [...new Set(links.flatMap(l => [l.a, l.b]))];
  return { links, nodes: names.flatMap(name => { const lon = lonOf(name); return lon == null ? [] : [{ name, lon, glyph: glyphOf(name) }]; }) };
}


// ---------- shared timeline ----------
const DAY_MS = 86_400_000;
const dayText = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const posText = (p: { sign: string; deg: number; min: number }) => `${p.sign} ${p.deg}°${String(p.min).padStart(2, '0')}′`;
export interface TimelineRow { key: string; label: string; glyph: string; start: Date; end: Date; from: number; to: number; startsBefore: boolean; endsAfter: boolean; text: string }
export type TimelineMarkKind = 'new-moon' | 'full-moon' | 'solar-return' | 'profection' | 'transit';
export interface TimelineMark { kind: TimelineMarkKind; label: string; date: Date; at: number; text: string }
export interface Timeline { start: Date; end: Date; rows: TimelineRow[]; months: { label: string; at: number }[]; marks: TimelineMark[]; notes: string[] }

/** Calculated retrograde periods laid on one dated track (UTC days). Houses are named only when the periods carry them (timed charts). */
export function retrogradeTimeline(periods: RetroPeriod[], from: Date, days = 365): Timeline {
  const t0 = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()), span = days * DAY_MS;
  const at = (d: Date) => Math.min(100, Math.max(0, (d.getTime() - t0) / span * 100));
  const rows = [...periods].sort((a, b) => a.start.getTime() - b.start.getTime() || a.name.localeCompare(b.name)).map(p => ({
    key: p.key, label: p.name, glyph: p.glyph, start: p.start, end: p.end, from: at(p.start), to: at(p.end),
    startsBefore: p.start.getTime() < t0, endsAfter: p.end.getTime() > t0 + span,
    text: `${p.name} retrograde, ${dayText(p.start)} to ${dayText(p.end)}, from ${posText(p.from)} back to ${posText(p.to)}${p.houses?.length ? `; ${p.houses.length === 1 ? 'house' : 'houses'} ${p.houses.join(', ')}` : ''}`,
  }));
  const months: Timeline['months'] = [];
  for (let m = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + (from.getUTCDate() === 1 ? 0 : 1), 1)); m.getTime() < t0 + span; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1)))
    months.push({ label: m.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }), at: at(m) });
  return { start: new Date(t0), end: new Date(t0 + span), rows, months, marks: [], notes: [] };
}

/**
 * One dated track for a chart: retrograde periods as bars, plus dated marks for every New and Full Moon, the closest
 * day of each slow-planet transit to a personal point (found in daily steps), the solar return and the start of the
 * profection year. Everything comes from the ephemeris and the saved birth details.
 * Without a birth time, houses, the profection year and transits to the Moon, Ascendant and Midheaven are left out
 * and the solar return is given to the day only.
 */
export function chartTimeline(chart: ChartResult, from: Date, days = 365): Timeline {
  const base = retrogradeTimeline(periodsForChart(chart, from, days), from, days);
  const t0 = base.start.getTime(), t1 = base.end.getTime();
  const at = (d: Date) => Math.min(100, Math.max(0, (d.getTime() - t0) / (t1 - t0) * 100));
  const timed = !!chart.input.time;
  const marks: TimelineMark[] = [];
  for (const m of lunarCalendar(base.start, Math.ceil(days / 30) + 1, timed ? chart : { ...chart, cusps: null })) {
    if (m.date.getTime() >= t1 || (m.phase !== 'New Moon' && m.phase !== 'Full Moon')) continue;
    marks.push({ kind: m.phase === 'New Moon' ? 'new-moon' : 'full-moon', label: m.phase, date: m.date, at: at(m.date),
      text: `${m.phase}, ${dayText(m.date)}, at ${m.sign} ${m.deg}°${m.house ? `; house ${m.house}` : ''}${m.contacts.length ? `; within 3° of natal ${m.contacts.join(', ')}` : ''}` });
  }
  for (const e of upcomingEvents(timed ? chart : { ...chart, asc: null, mc: null, cusps: null }, base.start, days)) {
    if (e.kind !== 'exact' || e.date.getTime() >= t1) continue;
    marks.push({ kind: 'transit', label: 'Transit', date: e.date, at: at(e.date), text: `Transit: ${e.title}${e.retro ? ' (retrograde)' : ''}, closest on ${dayText(e.date)}` });
  }
  const [by, bm, bd] = chart.input.date.split('-').map(Number);
  for (let y = base.start.getUTCFullYear(); y <= base.end.getUTCFullYear(); y++) {
    try {
      const sr = solarReturn(chart, y, { lat: chart.input.lat, lon: chart.input.lon, tz: chart.input.tz, placeLabel: chart.input.placeLabel ?? '' });
      const t = sr.instant.getTime();
      if (t >= t0 && t < t1) marks.push({ kind: 'solar-return', label: 'Solar return', date: sr.instant, at: at(sr.instant),
        text: sr.provisional ? `Solar return (the Sun back at its birth position), about ${dayText(sr.instant)}; the hour is not given without a birth time`
          : `Solar return (the Sun back at its birth position), ${dayText(sr.instant)} at ${sr.instant.toISOString().slice(11, 16)} UTC` });
    } catch { /* outside the supported years: no mark */ }
    const birthday = new Date(Date.UTC(y, bm - 1, bd)), age = y - by;
    if (!timed || birthday.getTime() < t0 || birthday.getTime() >= t1 || age < 0 || age > 100) continue;
    const p = annualProfection(chart, age);
    if (p) marks.push({ kind: 'profection', label: 'Profection year', date: birthday, at: at(birthday),
      text: `Profection year begins on the birthday, ${dayText(birthday)}: age ${age}, house ${p.house}, ${p.sign}; year lord ${p.lord?.name ?? p.lordKey}` });
  }
  marks.sort((a, b) => a.date.getTime() - b.date.getTime());
  return { ...base, marks, notes: timed ? [] : ['No birth time is saved, so houses, the profection year and transits to the Moon, Ascendant and Midheaven are left out, and the solar return is given to the day only.'] };
}

// ---------- shared comparison ----------
const COMPARE_ORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'northNode', 'asc', 'mc'];
export interface ComparisonPoint { key: string; name: string }
export interface ComparisonCell { type: string; symbol: string; orb: number; uncertain: boolean; text: string }
export interface Comparison { rows: ComparisonPoint[]; cols: ComparisonPoint[]; count: number; list: ComparisonCell[]; notes: string[]; cell: (aKey: string, bKey: string) => ComparisonCell | undefined }

/** The calculated contacts between two charts as a grid (first chart down, second across) and a list. Nothing is scored. */
export function comparisonGrid(A: ChartResult, B: ChartResult, aLabel: string, bLabel: string): Comparison {
  const pts = (r: ChartResult): ComparisonPoint[] => COMPARE_ORDER.flatMap(key => {
    if (key === 'asc') return r.asc != null ? [{ key, name: 'Ascendant' }] : [];
    if (key === 'mc') return r.mc != null ? [{ key, name: 'Midheaven' }] : [];
    const b = r.bodies.find(x => x.key === key); return b ? [{ key, name: b.name.replace(' (mean)', '') }] : [];
  });
  const cells = new Map<string, ComparisonCell>(); const list: ComparisonCell[] = [];
  for (const a of interAspects(A, B, aLabel, bLabel)) {
    const cell: ComparisonCell = { type: a.type, symbol: a.symbol, orb: a.orb, uncertain: a.uncertain,
      text: `${possessive(aLabel)} ${a.aName} ${a.type.toLowerCase()} ${possessive(bLabel)} ${a.bName}, orb ${orbText(a.orb)}${a.uncertain ? ' (Moon position approximate without a birth time)' : ''}` };
    list.push(cell);
    const id = `${a.aKey}|${a.bKey}`; const had = cells.get(id);
    if (!had || a.orb < had.orb) cells.set(id, cell);
  }
  const notes = [[A, aLabel], [B, bLabel]].filter(([r]) => !(r as ChartResult).input.time)
    .map(([, label]) => `${label} has no birth time: the Rising sign and Midheaven are left out, and Moon contacts are kept only within 3°.`);
  return { rows: pts(A), cols: pts(B), count: list.length, list, notes, cell: (a, b) => cells.get(`${a}|${b}`) };
}

// ---------- tradition diagrams ----------
export interface KuaView { kua: number; element: string; group: string; steps: string[]; text: string; directions: { dir: string; mansion: string; good: boolean; meaning: string }[] }
export interface TraditionView {
  pillars: { label: string; stem: string; branch: string; romanized: string; stemElement: string; branchElement: string; animal: string; polarity: string; confidence: string; note: string }[];
  loShu: { n: number; count: number }[]; loShuComplete: number[][]; loShuAbsent: number[][];
  kua: KuaView | null; kuaMissing: string | null;
}

/** Ba Zi pillars as calculated, the Lo Shu square from the birth date's digits, and Kua directions when birth sex is known. Each tradition keeps its own method. */
export function traditionView(chart: ChartResult, sex: Sex): TraditionView {
  const ls = loShu(chart.input.date);
  const k = kuaNumber(chart.input.date, sex);
  return {
    pillars: chart.bazi.map(p => ({ label: p.label, stem: p.stem, branch: p.branch, romanized: p.romanized, stemElement: p.stemElement, branchElement: p.branchElement, animal: p.animal, polarity: p.polarity, confidence: p.confidence, note: p.note })),
    loShu: LO_SHU.map(n => ({ n, count: ls.counts[n] })), loShuComplete: ls.complete, loShuAbsent: ls.absent,
    kua: k ? { kua: k.kua, element: KUA_ELEMENT[k.kua], group: groupOf(k.kua), steps: k.steps, text: `Kua ${k.kua}, ${KUA_ELEMENT[k.kua]}, ${groupOf(k.kua)} group`,
      directions: dirsFor(k.kua).map(d => ({ dir: d.dir, mansion: d.mansion, good: d.good, meaning: d.meaning })) } : null,
    kuaMissing: k ? null : 'The Kua number depends on birth sex in this method, and this chart has none saved. Once it is added to the birth details, the eight directions appear here.',
  };
}
