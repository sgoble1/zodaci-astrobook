import { computeChart, fmtLon, type ChartResult } from './astro';

/** Mean tropical year in days: the "year" in a day for a year. */
export const PROGRESSION_YEAR_DAYS = 365.24219;
const DAY = 86400000;
const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const PHASES = ['New Moon', 'Crescent', 'First Quarter', 'Gibbous', 'Full Moon', 'Disseminating', 'Last Quarter', 'Balsamic'];

export type ProgressedBody = {
  key: string; name: string; glyph: string; lon: number; sign: string; text: string; retro: boolean;
  natalLon: number; natalSign: string; natalText: string;
  /** The planet has moved into a different sign since birth. */
  signChanged: boolean;
  /** Direction now differs from birth: turned retrograde, turned direct, or unchanged (null). */
  turned: 'retrograde' | 'direct' | null;
  /** True when a missing birth time makes this position unreliable (the Moon moves about 13° per progressed year). */
  uncertain: boolean;
};
export type Progressed = {
  instant: Date; ageYears: number; timeKnown: boolean; bodies: ProgressedBody[];
  phase: { name: string; angle: number; uncertain: boolean };
};

/** The sky moment that stands for a date in the life: birth plus one day for each tropical year elapsed. */
export function progressedMoment(birthUtc: Date, at: Date): { instant: Date; ageYears: number } {
  const ageYears = (at.getTime() - birthUtc.getTime()) / DAY / PROGRESSION_YEAR_DAYS;
  return { instant: new Date(birthUtc.getTime() + ageYears * DAY), ageYears };
}

/** Moon-to-Sun angle (0–360°) and its eight-fold phase name; each phase begins at its exact angle (New at 0°, Crescent at 45° …). */
export function lunationPhase(moonLon: number, sunLon: number): { name: string; angle: number } {
  const angle = (((moonLon - sunLon) % 360) + 360) % 360;
  return { name: PHASES[Math.floor(angle / 45) % 8], angle };
}

/**
 * Secondary progressions for the ten planets. Angles and houses are deliberately left out: progressed angles depend
 * on a further convention (solar arc, Naibod or daily houses) that this app does not choose for the reader.
 */
export function secondaryProgressions(natal: ChartResult, at: Date = new Date()): Progressed {
  const { instant, ageYears } = progressedMoment(natal.utc, at);
  if (!(ageYears >= 0)) throw new Error('Choose a date after the birth date.');
  if (ageYears > 120) throw new Error('Choose a date within 120 years of the birth date.');
  const timeKnown = !!natal.input.time;
  const sky = computeChart(natal.input, instant);
  const bodies = PLANETS.flatMap(key => {
    const now = sky.bodies.find(b => b.key === key), then = natal.bodies.find(b => b.key === key);
    if (!now || !then) return [];
    return [{
      key, name: now.name, glyph: now.glyph, lon: now.lon, sign: now.sign, text: fmtLon(now.lon).text, retro: now.retro,
      natalLon: then.lon, natalSign: then.sign, natalText: fmtLon(then.lon).text,
      signChanged: now.sign !== then.sign,
      turned: now.retro === then.retro ? null : now.retro ? 'retrograde' as const : 'direct' as const,
      uncertain: !timeKnown && key === 'moon',
    }];
  });
  const sun = bodies.find(b => b.key === 'sun'), moon = bodies.find(b => b.key === 'moon');
  if (!sun || !moon) throw new Error('The progressed Sun and Moon could not be calculated.');
  return { instant, ageYears, timeKnown, bodies, phase: { ...lunationPhase(moon.lon, sun.lon), uncertain: !timeKnown } };
}
