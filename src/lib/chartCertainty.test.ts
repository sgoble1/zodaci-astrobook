import { describe, expect, it } from 'vitest';
import { computeChart, HOUSE_SYSTEMS, type ChartInput } from './astro';
import { houseSystemsCompared, sensitivitySummary, systemsSummary, timeSensitivity } from './chartCertainty';

// Fictional reader.
const INPUT: ChartInput = { date: '1984-11-04', time: '09:15', lat: 40, lon: -75, tz: 'America/New_York', placeLabel: 'Example Town', placeSource: 'manual' };

describe('house systems compared', () => {
  it('gives, for each planet, the house the engine itself calculates under each system', () => {
    const c = houseSystemsCompared(INPUT);
    expect(c.rows).toHaveLength(10);
    for (const s of HOUSE_SYSTEMS) {
      const chart = computeChart({ ...INPUT, houseSystem: s.id });
      for (const row of c.rows) expect(row.houses[s.id]).toBe(chart.bodies.find(b => b.key === row.key)!.house);
    }
    expect(c.differing).toBe(c.rows.filter(r => new Set(Object.values(r.houses)).size > 1).length);
    expect(systemsSummary(c)).toMatch(c.differing ? /change[s]? house depending on the system/ : /^All 10 planets/);
  });
  it('says there is nothing to compare without a birth time', () => {
    const c = houseSystemsCompared({ ...INPUT, time: null });
    expect([c.timed, c.rows.length]).toEqual([false, 0]);
    expect(systemsSummary(c)).toContain('need a birth time');
  });
});

describe('birth-time sensitivity', () => {
  const s = timeSensitivity(INPUT, 120);
  it('every reported change is real: recalculating at that shift gives the new value, and one minute less still gives the old one', () => {
    expect(s.changes.length).toBeGreaterThan(0);
    const base = computeChart(INPUT);
    const value = (what: string, chart: ReturnType<typeof computeChart>) => {
      const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
      if (what === 'Rising sign') return signs[Math.floor(chart.asc! / 30)];
      if (what === 'Midheaven sign') return signs[Math.floor(chart.mc! / 30)];
      if (what === 'Moon sign') return chart.bodies.find(b => b.key === 'moon')!.sign;
      return `house ${chart.bodies.find(b => `${b.name} house` === what)!.house}`;
    };
    for (const c of s.changes) {
      const sign = c.direction === 'earlier' ? -1 : 1;
      const at = (m: number) => computeChart(INPUT, new Date(base.utc.getTime() + sign * m * 60000));
      expect(value(c.what, base)).toBe(c.from);
      expect(value(c.what, at(c.minutes))).toBe(c.to);
      expect(value(c.what, at(c.minutes - 1))).toBe(c.from);
      expect(c.minutes).toBeGreaterThanOrEqual(1); expect(c.minutes).toBeLessThanOrEqual(120);
    }
  });
  it('lists changes nearest first, and names as steady only what never changed in either direction', () => {
    expect(s.changes.map(c => c.minutes)).toEqual([...s.changes.map(c => c.minutes)].sort((a, b) => a - b));
    expect(s.firstChange).toBe(s.changes[0].minutes);
    for (const label of s.steady) expect(s.changes.some(c => c.what === label)).toBe(false);
    expect(sensitivitySummary(s)).toContain(`${s.changes[0].minutes} minute`);
  });
  it('a narrower range reports only what changes inside it', () => {
    const narrow = timeSensitivity(INPUT, 5);
    expect(narrow.changes.every(c => c.minutes <= 5)).toBe(true);
    expect(narrow.changes).toEqual(s.changes.filter(c => c.minutes <= 5));
    if (!narrow.changes.length) expect(sensitivitySummary(narrow)).toBe('Nothing listed here changes if the birth was up to 5 minutes earlier or later.');
  });
  it('without a birth time nothing is tested and nothing is implied', () => {
    const u = timeSensitivity({ ...INPUT, time: null });
    expect(u).toEqual({ timed: false, range: 120, changes: [], steady: [], firstChange: null });
    expect(sensitivitySummary(u)).toContain('No birth time is saved');
  });
  it('is quick enough to run on a button press', () => {
    const t = performance.now(); timeSensitivity(INPUT, 120); expect(performance.now() - t).toBeLessThan(4000);
  });
});
