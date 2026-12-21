import { describe, expect, it } from 'vitest';
import { chartSnapshotId, CALC_VERSION } from './chartFacts';
import { profileSnapshotId, CHART_CALC_VERSION } from '../../supabase/functions/_shared/chart-snapshot';
import { readingStaleness } from './readingExperience';
import { claimsFromPlacements, reconcileArchive } from './provenance';
import { computeChart } from './astro';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';

const profile = { birth_date: SAMPLE_READER_INPUT.date, birth_time: SAMPLE_READER_INPUT.time, lat: SAMPLE_READER_INPUT.lat, lon: SAMPLE_READER_INPUT.lon, tz: SAMPLE_READER_INPUT.tz, house_system: 'placidus' };

describe('chart id saved with a reading (06 · 02C)', () => {
  it('the backend and the app give the same id for the same birth details', () => {
    expect(CHART_CALC_VERSION).toBe(CALC_VERSION);
    expect(profileSnapshotId(profile)).toBe(chartSnapshotId({ ...SAMPLE_READER_INPUT, houseSystem: 'placidus' }));
    expect(profileSnapshotId({ ...profile, birth_time: null })).toBe(chartSnapshotId({ ...SAMPLE_READER_INPUT, time: null }));
    expect(profileSnapshotId({ ...profile, birth_time: `${SAMPLE_READER_INPUT.time}:00` })).toBe(profileSnapshotId(profile));
    expect(profileSnapshotId({ ...profile, house_system: 'whole' })).not.toBe(profileSnapshotId(profile));
    expect(profileSnapshotId({ ...profile, birth_date: null })).toBeNull();
  });
  it('a saved chart id decides whether a reading is older; without one the save date does', () => {
    const now = chartSnapshotId(SAMPLE_READER_INPUT);
    expect(readingStaleness({ updated_at: '2026-01-01', chart_snapshot: now }, '2026-06-01', now)).toBe('current');
    expect(readingStaleness({ updated_at: '2026-09-01', chart_snapshot: 'cdeadbeef-old' }, '2026-06-01', now)).toBe('older');
    expect(readingStaleness({ updated_at: '2026-01-01', chart_snapshot: null }, '2026-06-01', now)).toBe('older');
    expect(readingStaleness({ updated_at: '2026-09-01', chart_snapshot: null }, '2026-06-01', now)).toBe('current');
    expect(readingStaleness({ updated_at: '2026-01-01', chart_snapshot: 'cdeadbeef-old' }, '2026-06-01', null)).toBe('older');
    expect(readingStaleness({ updated_at: '2026-01-01' }, null, null)).toBe('current');
  });
});

describe('correction notes from a chapter’s own wording (06 · 02D)', () => {
  const chart = computeChart(SAMPLE_READER_INPUT);
  it('turns written placements into claims and compares them with the chart, leaving the text alone', () => {
    const written = ['Sun in Taurus', 'Moon in Capricorn', 'Ascendant in Taurus', 'Lilith in Leo'];
    const claims = claimsFromPlacements(written);
    expect(claims.map(c => c.point)).toEqual(['sun', 'moon', 'asc', 'lilith']);
    const notes = reconcileArchive(claims, chart);
    expect(notes.map(n => n.original)).toEqual(written);
    expect(notes[0].status).toBe('agrees');
    expect(notes[1].status).toBe('differs');
    expect(notes[1].computed).toContain('Cancer');
    const untimed = reconcileArchive(claims, computeChart({ ...SAMPLE_READER_INPUT, time: null }));
    expect(untimed[2].status).toBe('unresolved');
  });
});
