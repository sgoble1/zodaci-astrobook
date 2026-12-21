import { describe, expect, it } from 'vitest';
import { computeChart, fmtLon, HOUSE_SYSTEMS, type ChartInput } from './astro';
import { chartFacts, factFor } from './chartFacts';

const base: ChartInput = { date: '2020-03-20', time: '03:40', lat: 51.4779, lon: 0, tz: 'UTC', placeLabel: 'Greenwich', placeSource: 'geocoded' };
const at = (patch: Partial<ChartInput>) => computeChart({ ...base, ...patch });
const body = (c: ReturnType<typeof computeChart>, k: string) => c.bodies.find(b => b.key === k)!;
const aspect = (c: ReturnType<typeof computeChart>, a: string, b: string, type: string) => c.aspects.find(x => x.type === type && [x.a, x.b].includes(a) && [x.a, x.b].includes(b));

describe('boundary dates (05 · 02A)', () => {
  // Reference: the March 2020 equinox was 20 March 2020, 03:50 UTC (US Naval Observatory seasons table).
  it('moves the Sun from Pisces to Aries at the 2020 equinox, never printing 30° or 60′', () => {
    const before = body(at({ time: '03:40' }), 'sun'), after = body(at({ time: '04:00' }), 'sun');
    expect(before.sign).toBe('Pisces'); expect(before.deg).toBe(29); expect(before.min).toBe(59);
    expect(after.sign).toBe('Aries'); expect(after.deg).toBe(0); expect(after.min).toBe(0);
    expect(before.confidence).toBe('approximate');
    for (let lon = 0; lon < 360; lon += 0.0041) { const f = fmtLon(lon); expect(f.deg).toBeLessThan(30); expect(f.min).toBeLessThan(60); }
  });
});

describe('clock changes (05 · 02A)', () => {
  it('flags a clock time that did not exist (spring forward) and still calculates one moment', () => {
    const c = at({ date: '2021-03-14', time: '02:30', tz: 'America/New_York', lat: 40.7128, lon: -74.006 });
    expect(c.flags.some(f => f.topic === 'Clock time' && /did not exist/.test(f.note))).toBe(true);
    expect(Number.isFinite(body(c, 'moon').lon)).toBe(true);
    expect([-300, -240]).toContain(c.utcOffsetMin);
  });
  it('flags a clock time that happened twice (fall back)', () => {
    const c = at({ date: '2021-11-07', time: '01:30', tz: 'America/New_York', lat: 40.7128, lon: -74.006 });
    expect(c.flags.some(f => f.topic === 'Clock time' && /twice/.test(f.note))).toBe(true);
    expect([-300, -240]).toContain(c.utcOffsetMin);
    const fact = factFor(chartFacts(c), 'asc');
    expect(fact?.certainty).toBe('provisional');
  });
  it('raises no clock flag on an ordinary day or an unknown time', () => {
    expect(at({ date: '2021-06-01', time: '02:30', tz: 'America/New_York' }).flags.some(f => f.topic === 'Clock time')).toBe(false);
    expect(at({ date: '2021-03-14', time: null, tz: 'America/New_York' }).flags.some(f => f.topic === 'Clock time')).toBe(false);
  });
});

describe('high latitude and house systems (05 · 02A)', () => {
  const tromso = { lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo', placeLabel: 'Tromsø' };
  it('every house system gives twelve usable houses at 69.6° north', () => {
    for (const s of HOUSE_SYSTEMS) for (const time of ['00:10', '06:00', '12:00', '18:00']) {
      const c = at({ ...tromso, date: '1990-06-21', time, houseSystem: s.id });
      expect(c.cusps).toHaveLength(12);
      expect(c.cusps!.every(Number.isFinite)).toBe(true);
      for (const b of c.bodies) { expect(b.house).toBeGreaterThanOrEqual(1); expect(b.house).toBeLessThanOrEqual(12); }
      if (s.id === 'whole') expect(c.cusps![0] % 30).toBeCloseTo(0, 9); else expect(c.cusps![0]).toBeCloseTo(c.asc!, 9);
    }
  });
  it('says so when Placidus has no solution and Porphyry is drawn instead', () => {
    const times = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`);
    const fell = times.map(time => at({ ...tromso, date: '1990-06-21', time, houseSystem: 'placidus' })).filter(c => c.flags.some(f => f.topic === 'Houses'));
    expect(fell.length).toBeGreaterThan(0);
    for (const c of fell) expect(c.cusps).toEqual(at({ ...c.input, houseSystem: 'porphyry' }).cusps);
    expect(at({ date: '1990-06-21', time: '12:00', houseSystem: 'placidus' }).flags.some(f => f.topic === 'Houses')).toBe(false);
  });
  it('equal and whole-sign houses agree on the rising sign', () => {
    const e = at({ ...tromso, houseSystem: 'equal' }), w = at({ ...tromso, houseSystem: 'whole' });
    expect(fmtLon(e.cusps![0]).sign).toBe(fmtLon(w.cusps![0]).sign);
  });
});

describe('aspect direction against published events (05 · 02A)', () => {
  // Reference: Jupiter–Saturn great conjunction, 21 December 2020, 18:20 UTC (NASA).
  it('Jupiter and Saturn apply before the 2020 great conjunction and separate after it', () => {
    expect(aspect(at({ date: '2020-12-15', time: '12:00' }), 'Jupiter', 'Saturn', 'Conjunction')?.direction).toBe('applying');
    expect(aspect(at({ date: '2020-12-28', time: '12:00' }), 'Jupiter', 'Saturn', 'Conjunction')?.direction).toBe('separating');
  });
  // Reference: New Moon of the 8 April 2024 total solar eclipse, 18:21 UTC (NASA eclipse bulletin).
  it('the Moon applies to the Sun before the April 2024 New Moon and separates after it', () => {
    expect(aspect(at({ date: '2024-04-08', time: '12:00' }), 'Sun', 'Moon', 'Conjunction')?.direction).toBe('applying');
    expect(aspect(at({ date: '2024-04-08', time: '22:00' }), 'Sun', 'Moon', 'Conjunction')?.direction).toBe('separating');
  });
  // Reference: Full Moon, 25 March 2024, 07:00 UTC (penumbral lunar eclipse, NASA).
  it('the Moon applies to the opposition before the March 2024 Full Moon and separates after it', () => {
    expect(aspect(at({ date: '2024-03-25', time: '01:00' }), 'Sun', 'Moon', 'Opposition')?.direction).toBe('applying');
    expect(aspect(at({ date: '2024-03-25', time: '13:00' }), 'Sun', 'Moon', 'Opposition')?.direction).toBe('separating');
  });
});
