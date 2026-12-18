import { describe, expect, it } from 'vitest';
import { computeChart } from '@/lib/astro';
import { COVER_SAMPLES } from './coverSamples';
import { SAMPLE_EDITION } from './sampleEdition';

// The public sample edition prints these positions for the fictional Collector-cover reader; they must match the
// calculated chart within 0.2°, and the chart must never be a founder's.
const reader = COVER_SAMPLES.find(s => s.id === 'collector')!;
const c = computeChart({ ...reader.birth, placeSource: 'geocoded', houseSystem: 'placidus' } as never);
const body = (n: string) => c.bodies.find(b => b.name === n)!;
const near = (lon: number, want: number) => expect(Math.abs(lon - want)).toBeLessThan(0.2);
const FOUNDER_DATES = ['1993-03-25'];

describe('sample edition placements', () => {
  it('belongs to the fictional Collector reader, not a founder', () => {
    expect(SAMPLE_EDITION.owner).toBe(reader.name);
    expect(FOUNDER_DATES).not.toContain(reader.birth.date);
  });
  it('Taurus Rising 12°47′ with the Sun 12°29′ in the 12th', () => { near(c.asc!, 30 + 12.78); near(body('Sun').lon, 30 + 12.48); expect(body('Sun').house).toBe(12); });
  it('Venus Aries 13°00′ and Jupiter Aries 14°42′ in the 12th; Mercury Taurus 7°49′', () => {
    near(body('Venus').lon, 13.0); near(body('Jupiter').lon, 14.7); near(body('Mercury').lon, 30 + 7.82);
    expect([body('Venus').house, body('Jupiter').house, body('Mercury').house]).toEqual([12, 12, 12]);
  });
  it('Moon Cancer 13°28′ in the 3rd', () => { near(body('Moon').lon, 90 + 13.47); expect(body('Moon').house).toBe(3); });
});

import { fmtLon } from '@/lib/astro';
import { SPECIFICITY_ROWS } from '@/components/books/SpecificityExamples';
import { samplePoint } from './sampleEdition';

describe('sample copy prints only calculated minutes (05)', () => {
  const allowed = new Set([...c.bodies.map(b => fmtLon(b.lon).text), fmtLon(c.asc!).text, fmtLon(c.mc!).text]);
  const allowedShort = new Set([...allowed].map(t => t.split(' ')[1]));
  const text = [
    ...SAMPLE_EDITION.pages.flatMap(p => [p.placement, ...p.facts.map(f => f.value), ...p.body]),
    ...SPECIFICITY_ROWS.flatMap(r => [r.specific, r.facts]),
  ].join(' \n ');
  it('every sign-and-minute in the sample equals the chart through fmtLon', () => {
    const named = [...text.matchAll(/(Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) \d+°\d\d′/g)].map(m => m[0]);
    expect(named.length).toBeGreaterThan(8);
    expect(named.filter(t => !allowed.has(t))).toEqual([]);
    const bare = [...text.matchAll(/\d+°\d\d′/g)].map(m => m[0]);
    expect(bare.filter(t => !allowedShort.has(t))).toEqual([]);
  });
  it('the Sun line is the calculated Sun, whatever minute that is', () => {
    const sun = fmtLon(body('Sun').lon).text;
    expect(SAMPLE_EDITION.pages[0].facts.find(f => f.label === 'On the Ascendant')!.value).toContain(`Sun in ${sun}`);
  });
  it('each passage lists the chart points it draws on, and they exist', () => {
    for (const p of SAMPLE_EDITION.pages) {
      expect(p.drawsOn.length).toBeGreaterThan(1);
      for (const key of p.drawsOn) expect(samplePoint(key), key).not.toBeNull();
    }
  });
});
