/**
 * Data for the chart diagrams: element and mode balance, the ruler network and the connection atlas. Everything is
 * counted from the calculated chart; nothing here scores or describes a person.
 */
import type { AspectDirection, ChartResult } from './astro';
import { SIGNS } from './astro';
import { SIGN_RULER } from './signRulers';
import { chartFacts, factFor } from './chartFacts';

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
