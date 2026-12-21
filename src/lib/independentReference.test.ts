import { describe, expect, it } from 'vitest';
import { computeChart, type HouseSystem } from './astro';
import ref from './fixtures/independentReference.json';

/**
 * Independent reference values (see `source` in the fixture): Swiss Ephemeris for positions, angles and house cusps at
 * high latitudes, and a separate Ba Zi library for the pillars. None of the expected numbers come from this app.
 * Tolerance is the project's 0.1 degree.
 */
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const TOL = 0.1;

describe('high-latitude angles and cusps against the Swiss Ephemeris (05)', () => {
  for (const c of ref.cases) {
    it(c.label, () => {
      for (const system of ['placidus', 'porphyry', 'equal', 'whole'] as HouseSystem[]) {
        const chart = computeChart({ date: c.date, time: c.time, lat: c.lat, lon: c.lon, tz: c.tz, placeLabel: c.label, placeSource: 'geocoded', houseSystem: system });
        const want = (c.houses as Record<string, { cusps?: number[]; asc?: number; mc?: number; error?: string }>)[system];
        expect(apart(chart.bodies.find(b => b.key === 'sun')!.lon, c.sun), 'Sun').toBeLessThan(TOL);
        expect(apart(chart.bodies.find(b => b.key === 'moon')!.lon, c.moon), 'Moon').toBeLessThan(TOL);
        if (want.error) {
          // The reference has no Placidus solution here either; the app must say so and draw Porphyry.
          expect(system).toBe('placidus');
          expect(chart.flags.some(f => f.topic === 'Houses')).toBe(true);
          const porphyry = (c.houses as Record<string, { cusps: number[] }>).porphyry.cusps;
          chart.cusps!.forEach((cusp, i) => expect(apart(cusp, porphyry[i]), `fallback cusp ${i + 1}`).toBeLessThan(TOL));
          continue;
        }
        expect(apart(chart.asc!, want.asc!), `${system} Ascendant`).toBeLessThan(TOL);
        expect(apart(chart.mc!, want.mc!), `${system} Midheaven`).toBeLessThan(TOL);
        chart.cusps!.forEach((cusp, i) => expect(apart(cusp, want.cusps![i]), `${system} cusp ${i + 1}`).toBeLessThan(TOL));
      }
    });
  }
});

describe('Ba Zi pillars against a separate library (05 · tradition fixtures)', () => {
  for (const b of ref.bazi) {
    it(`${b.date} ${b.time}`, () => {
      const chart = computeChart({ date: b.date, time: b.time, lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai', placeLabel: 'Beijing', placeSource: 'geocoded', houseSystem: 'placidus' });
      const got = Object.fromEntries(chart.bazi.map(p => [p.label.toLowerCase().split(' ')[0], `${p.stem}${p.branch}`]));
      expect({ year: got.year, month: got.month, day: got.day, hour: got.hour }).toEqual({ year: b.year, month: b.month, day: b.day, hour: b.hour });
    });
  }
});
