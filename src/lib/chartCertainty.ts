/**
 * Two plain checks on a timed chart, both recalculated with the app's own engine and nothing else:
 *  - houseSystemsCompared: the house each planet falls in under each house system the app offers;
 *  - timeSensitivity: how many minutes earlier or later the birth would have to be before something changes
 *    (a planet's house, the rising sign, the Midheaven sign, the Moon's sign).
 * They describe the calculation only. Neither says which house system is right or what the true birth time was.
 */
import { computeChart, HOUSE_SYSTEMS, SIGNS, type ChartInput, type ChartResult, type HouseSystem } from './astro';

const signOf = (lon: number) => SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)];
const MAIN = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

export type SystemRow = { key: string; name: string; houses: Record<HouseSystem, number | null>; agrees: boolean };
export type SystemsCompared = { timed: boolean; systems: { id: HouseSystem; label: string; note: string }[]; rows: SystemRow[]; differing: number };
export function houseSystemsCompared(input: ChartInput): SystemsCompared {
  const systems = HOUSE_SYSTEMS;
  if (!input.time) return { timed: false, systems, rows: [], differing: 0 };
  const charts = Object.fromEntries(systems.map(s => [s.id, computeChart({ ...input, houseSystem: s.id })])) as Record<HouseSystem, ChartResult>;
  const first = charts[systems[0].id];
  const rows = first.bodies.filter(b => MAIN.includes(b.key)).map(b => {
    const houses = Object.fromEntries(systems.map(s => [s.id, charts[s.id].bodies.find(x => x.key === b.key)?.house ?? null])) as Record<HouseSystem, number | null>;
    return { key: b.key, name: b.name, houses, agrees: new Set(Object.values(houses)).size === 1 };
  });
  return { timed: true, systems, rows, differing: rows.filter(r => !r.agrees).length };
}
export function systemsSummary(c: SystemsCompared): string {
  if (!c.timed) return 'Houses need a birth time, so there is nothing to compare.';
  const n = c.rows.length;
  return c.differing === 0 ? `All ${n} planets fall in the same house under every system offered here.`
    : `${n - c.differing} of ${n} planets fall in the same house under every system offered here; ${c.differing} ${c.differing === 1 ? 'changes' : 'change'} house depending on the system.`;
}

export type TimeChange = { what: string; from: string; to: string; minutes: number; direction: 'earlier' | 'later' };
export type TimeSensitivity = { timed: boolean; range: number; changes: TimeChange[]; steady: string[]; firstChange: number | null };
type Reading = Record<string, { label: string; value: string }>;
function readingOf(chart: ChartResult): Reading {
  const out: Reading = {};
  if (chart.asc != null) out.asc = { label: 'Rising sign', value: signOf(chart.asc) };
  if (chart.mc != null) out.mc = { label: 'Midheaven sign', value: signOf(chart.mc) };
  const moon = chart.bodies.find(b => b.key === 'moon'); if (moon) out.moonSign = { label: 'Moon sign', value: moon.sign };
  for (const b of chart.bodies) if (MAIN.includes(b.key) && b.house != null) out[`house:${b.key}`] = { label: `${b.name} house`, value: `house ${b.house}` };
  return out;
}
/**
 * Moves the birth moment minute by minute, up to `range` minutes each way, and records for each item the smallest shift
 * at which it first reads differently. The scan uses exact moments, so a clock change inside the range does not distort it.
 */
export function timeSensitivity(input: ChartInput, range = 120, step = 1): TimeSensitivity {
  if (!input.time) return { timed: false, range, changes: [], steady: [], firstChange: null };
  const base = computeChart(input); const now = readingOf(base);
  const found = new Map<string, TimeChange>();
  for (const dir of [-1, 1] as const) {
    const seen = new Set<string>();
    for (let m = step; m <= range; m += step) {
      const r = readingOf(computeChart(input, new Date(base.utc.getTime() + dir * m * 60000)));
      for (const k of Object.keys(now)) {
        if (seen.has(k) || !r[k] || r[k].value === now[k].value) continue;
        seen.add(k);
        found.set(`${k}|${dir}`, { what: now[k].label, from: now[k].value, to: r[k].value, minutes: m, direction: dir < 0 ? 'earlier' : 'later' });
      }
    }
  }
  const changes = [...found.values()].sort((a, b) => a.minutes - b.minutes || a.what.localeCompare(b.what));
  const changed = new Set(changes.map(c => c.what));
  return { timed: true, range, changes, steady: Object.values(now).map(v => v.label).filter(l => !changed.has(l)), firstChange: changes[0]?.minutes ?? null };
}
export function sensitivitySummary(s: TimeSensitivity): string {
  if (!s.timed) return 'No birth time is saved, so the rising sign, Midheaven and houses are not calculated and there is nothing to test.';
  if (s.firstChange == null) return `Nothing listed here changes if the birth was up to ${s.range} minutes earlier or later.`;
  const c = s.changes[0];
  return `The first thing to change is the ${c.what.toLowerCase()}: from ${c.from} to ${c.to} if the birth was ${c.minutes} ${c.minutes === 1 ? 'minute' : 'minutes'} ${c.direction}.`;
}
