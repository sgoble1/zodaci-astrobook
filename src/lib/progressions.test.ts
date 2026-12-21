import { describe, expect, it } from 'vitest';
import { computeChart } from './astro';
import { PROGRESSION_YEAR_DAYS, progressedMoment, secondaryProgressions, lunationPhase } from './progressions';
import ref from './fixtures/independentReference.json';

/**
 * Secondary progressions (a day for a year). Expected positions come from the Swiss Ephemeris at a progressed Julian
 * day worked out separately in Python (see `progressions.method` in the fixture); none come from this app.
 */
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const natalAt = (utc: string) => computeChart({ date: utc.slice(0, 10), time: utc.slice(11, 16), lat: 51.5, lon: 0, tz: 'UTC', placeLabel: 'Reference', placeSource: 'geocoded' });

describe('secondary progressions against independent reference values', () => {
  for (const c of ref.progressions.cases) {
    it(c.label, () => {
      const natal = natalAt(c.birthUtc);
      const p = secondaryProgressions(natal, new Date(c.targetUtc));
      expect(p.ageYears).toBeCloseTo(c.ageYears, 4);
      expect(p.instant.getTime() / 86400000 + 2440587.5).toBeCloseTo(c.progressedJd, 4);
      for (const [key, want] of Object.entries(c.bodies as Record<string, { lon: number; retro: boolean }>)) {
        const got = p.bodies.find(b => b.key === key)!;
        expect(apart(got.lon, want.lon), key).toBeLessThan(0.1);
        expect(got.retro, `${key} direction`).toBe(want.retro);
      }
    });
  }
});

describe('progression rules', () => {
  const natal = natalAt('1990-04-12T18:35:00Z');
  it('one day of sky stands for one tropical year of life', () => {
    const birth = new Date('1990-04-12T18:35:00Z');
    const m = progressedMoment(birth, new Date(birth.getTime() + 10 * PROGRESSION_YEAR_DAYS * 86400000));
    expect(m.ageYears).toBeCloseTo(10, 9);
    expect(m.instant.getTime() - birth.getTime()).toBeCloseTo(10 * 86400000, 0);
  });
  it('at the birth moment the progressed chart is the birth chart', () => {
    const p = secondaryProgressions(natal, natal.utc);
    for (const b of p.bodies) { expect(apart(b.lon, b.natalLon)).toBeLessThan(1e-6); expect(b.signChanged).toBe(false); expect(b.turned).toBeNull(); }
  });
  it('refuses a date before birth or more than 120 years after it', () => {
    expect(() => secondaryProgressions(natal, new Date('1989-01-01T00:00:00Z'))).toThrow(/after the birth/i);
    expect(() => secondaryProgressions(natal, new Date('2111-01-01T00:00:00Z'))).toThrow(/120 years/i);
  });
  it('reports sign changes and a planet that has turned since birth', () => {
    const p = secondaryProgressions(natal, new Date('2020-04-12T18:35:00Z'));
    const sun = p.bodies.find(b => b.key === 'sun')!;
    expect(sun.natalSign).toBe('Aries'); expect(sun.sign).toBe('Taurus'); expect(sun.signChanged).toBe(true);
    const mercury = p.bodies.find(b => b.key === 'mercury')!;
    expect(mercury.retro).toBe(true);
    expect(mercury.turned).toBe(natal.bodies.find(b => b.key === 'mercury')!.retro ? null : 'retrograde');
  });
  it('never gives progressed angles or houses, and lists only the ten planets', () => {
    const p = secondaryProgressions(natal, new Date('2020-04-12T18:35:00Z'));
    expect(p.bodies.map(b => b.key)).toEqual(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']);
    expect(p).not.toHaveProperty('asc'); expect(p).not.toHaveProperty('cusps');
  });
  it('without a birth time the progressed Moon and its phase are marked uncertain', () => {
    const untimed = computeChart({ date: '1990-04-12', time: null, lat: 51.5, lon: 0, tz: 'UTC', placeLabel: 'Reference', placeSource: 'geocoded' });
    const p = secondaryProgressions(untimed, new Date('2020-04-12T12:00:00Z'));
    expect(p.timeKnown).toBe(false);
    expect(p.bodies.find(b => b.key === 'moon')!.uncertain).toBe(true);
    expect(p.bodies.find(b => b.key === 'sun')!.uncertain).toBe(false);
    expect(p.phase.uncertain).toBe(true);
    expect(secondaryProgressions(natal, new Date('2020-04-12T18:35:00Z')).phase.uncertain).toBe(false);
  });
  it('names the eight phases from the Moon-to-Sun angle', () => {
    expect(lunationPhase(10, 10).name).toBe('New Moon');
    expect(lunationPhase(100, 10).name).toBe('First Quarter');
    expect(lunationPhase(190, 10).name).toBe('Full Moon');
    expect(lunationPhase(280, 10).name).toBe('Last Quarter');
    expect(lunationPhase(5, 10).name).toBe('Balsamic');
    expect(lunationPhase(190, 10).angle).toBeCloseTo(180);
  });
});
