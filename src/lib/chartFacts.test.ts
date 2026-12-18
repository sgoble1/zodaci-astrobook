import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeChart, fmtLon, type ChartInput } from './astro';
import { CALC_VERSION, FEATURE_FACTS, chartFacts, chartSnapshotId, factFor } from './chartFacts';
import { systemFacts } from './systemFacts';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';

const timed = computeChart(SAMPLE_READER_INPUT);
const untimedInput: ChartInput = { ...SAMPLE_READER_INPUT, time: null };
const untimed = computeChart(untimedInput);
const appRoutes = new Set([...readFileSync(resolve(__dirname, '../App.tsx'), 'utf8').matchAll(/<Route path="([^"]+)"/g)].map(m => m[1]));

describe('aspect direction (05 · 02A)', () => {
  it('every aspect states a direction, and the old flag agrees with it', () => {
    expect(timed.aspects.length).toBeGreaterThan(5);
    for (const a of timed.aspects) {
      expect(['applying', 'separating', 'undetermined']).toContain(a.direction);
      expect(a.applying).toBe(a.direction === 'applying');
    }
    expect(timed.aspects.some(a => a.direction === 'applying')).toBe(true);
    expect(timed.aspects.some(a => a.direction === 'separating')).toBe(true);
  });
  // Twenty minutes, not an hour: a fast aspect within a few hundredths of a degree can pass exact inside an hour and read wider again.
  it('agrees with an independent recalculation twenty minutes later', () => {
    const [h, m] = SAMPLE_READER_INPUT.time!.split(':').map(Number);
    const t = h * 60 + m + 20;
    const later = computeChart({ ...SAMPLE_READER_INPUT, time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` });
    const lon = (c: typeof timed, name: string) => c.bodies.find(b => b.name === name)!.lon;
    const sep = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
    let checked = 0;
    for (const a of timed.aspects) {
      if (a.direction === 'undetermined') continue;
      const next = Math.abs(sep(lon(later, a.a), lon(later, a.b)) - a.exact);
      if (Math.abs(next - a.orb) < 1e-5) continue;
      expect(next < a.orb, `${a.a} ${a.type} ${a.b}`).toBe(a.direction === 'applying');
      checked++;
    }
    expect(checked).toBeGreaterThan(5);
  });
  it('leaves aspects to the Ascendant and Midheaven undetermined instead of calling them separating', () => {
    const angles = timed.aspects.filter(a => [a.a, a.b].some(n => n === 'Ascendant' || n === 'Midheaven'));
    expect(angles.length).toBeGreaterThan(0);
    for (const a of angles) expect(a.direction).toBe('undetermined');
  });
  it('without a birth time, only reports a direction that holds for the whole day', () => {
    for (const a of untimed.aspects.filter(x => x.a === 'Moon' || x.b === 'Moon')) expect(a.direction).toBe('undetermined');
  });
});

describe('chart fact register (05 · 02A/02B)', () => {
  const facts = chartFacts(timed);
  it('prints every longitude through fmtLon and names its method, source and version', () => {
    for (const b of timed.bodies) expect(factFor(facts, b.key)?.value).toContain(fmtLon(b.lon).text);
    expect(factFor(facts, 'asc')?.value).toBe(fmtLon(timed.asc!).text);
    for (const f of facts) { expect(f.method.length).toBeGreaterThan(10); expect(f.source.length).toBeGreaterThan(3); expect(f.version).toBe(CALC_VERSION); expect(f.dependsOn).toContain('date'); }
  });
  it('the sample Sun reads the same minute everywhere it is registered', () => {
    const sun = timed.bodies.find(b => b.key === 'sun')!;
    expect(`${sun.sign} ${sun.deg}°${String(sun.min).padStart(2, '0')}′`).toBe(fmtLon(sun.lon).text);
    expect(factFor(facts, 'sun')?.value.startsWith(fmtLon(sun.lon).text)).toBe(true);
  });
  it('unknown time: no houses, Ascendant or Midheaven; the Moon is provisional', () => {
    const u = chartFacts(untimed);
    for (const key of ['asc', 'mc']) { expect(factFor(u, key)?.certainty).toBe('unavailable'); expect(factFor(u, key)?.value).not.toMatch(/°/); }
    expect(u.some(f => /house \d|\d+(st|nd|rd|th) house/i.test(f.value))).toBe(false);
    expect(factFor(u, 'moon')?.certainty).toBe('provisional');
    expect(factFor(u, 'moon')?.value).not.toMatch(/′/);
    expect(factFor(u, 'sun')?.certainty).toBe('calculated');
    expect(u.find(f => f.id === 'fortune')).toBeUndefined();
  });
  it('Moon near a sign boundary on an untimed day names both possible signs', () => {
    // 1990-05-05 (untimed, Chicago): the Moon changes sign during the day in this fixture or it does not — the register must say which.
    let both = 0, one = 0;
    for (let d = 1; d <= 28; d++) {
      const f = factFor(chartFacts(computeChart({ ...untimedInput, date: `1990-05-${String(d).padStart(2, '0')}` })), 'moon')!;
      if (/ or /.test(f.value)) both++; else one++;
    }
    expect(both).toBeGreaterThan(5); expect(one).toBeGreaterThan(5);
  });
  it('snapshot id follows the calculation inputs, not the name or place wording', () => {
    const id = chartSnapshotId(SAMPLE_READER_INPUT);
    expect(chartSnapshotId({ ...SAMPLE_READER_INPUT, placeLabel: 'Somewhere else' })).toBe(id);
    expect(chartSnapshotId({ ...SAMPLE_READER_INPUT, time: '03:00' })).not.toBe(id);
    expect(chartSnapshotId(untimedInput)).not.toBe(id);
    expect(chartSnapshotId({ ...SAMPLE_READER_INPUT, houseSystem: 'whole' })).not.toBe(id);
    expect(id).toMatch(/^c[0-9a-f]{8}-/);
  });
  it('high latitude: houses that cannot be drawn are reported, never invented', () => {
    const polar = chartFacts(computeChart({ ...SAMPLE_READER_INPUT, lat: 69.65, lon: 18.96, tz: 'Europe/Oslo', date: '1990-06-21', time: '12:00' }));
    const asc = factFor(polar, 'asc')!;
    expect(['calculated', 'unavailable']).toContain(asc.certainty);
    if (asc.certainty === 'calculated') expect(asc.value).toMatch(/°\d\d′/);
  });
  it('a daylight-saving gap and a repeated hour still give one stated instant', () => {
    for (const time of ['02:30', '01:30']) {
      const c = computeChart({ ...SAMPLE_READER_INPUT, tz: 'America/New_York', lat: 40.71, lon: -74.0, date: time === '02:30' ? '1990-04-01' : '1990-10-28', time });
      expect(Number.isFinite(c.utc.getTime())).toBe(true);
      expect(chartFacts(c).find(f => f.id === 'instant')?.value).toContain('UTC');
    }
  });
});

describe('feature-to-fact map (05 · 02B)', () => {
  it('every feature names a real module, a real page and a method', () => {
    expect(FEATURE_FACTS.length).toBeGreaterThan(20);
    for (const f of FEATURE_FACTS) {
      if (f.status === 'not-implemented') { expect(f.module, f.id).toBeNull(); expect(f.display, f.id).toBeNull(); continue; }
      expect(existsSync(resolve(__dirname, '..', f.module!)), `${f.id} module ${f.module}`).toBe(true);
      expect(appRoutes.has(f.display!), `${f.id} page ${f.display}`).toBe(true);
      expect(f.method.length, f.id).toBeGreaterThan(15);
    }
    expect(new Set(FEATURE_FACTS.map(f => f.id)).size).toBe(FEATURE_FACTS.length);
  });
  it('anything that needs a birth time says so', () => {
    for (const id of ['houses', 'angles', 'profections', 'lots']) expect(FEATURE_FACTS.find(f => f.id === id)?.needs).toContain('time');
  });
});

describe('one minute formatter for other traditions', () => {
  it('never prints 60 minutes', () => {
    for (let i = 0; i < 400; i++) {
      const rows = systemFacts('vedic', '1990-05-03', [{ name: 'Sun', lon: 23.853 + (1990 - 2000) * 0.013969 + i * 0.9 + 0.9995 }])!.rows;
      expect(rows[0][1]).not.toMatch(/°60′/);
    }
  });
});
