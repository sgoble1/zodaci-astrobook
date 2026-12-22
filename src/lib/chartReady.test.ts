import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chartNeed, chartReady, REQUIRED_BODIES } from './chartReady';
import * as server from '../../supabase/functions/_shared/chart-ready';
import { starterQueueMayStart } from './starterChapters';
import { computeChart } from './astro';
import { savedChart } from './myBirth';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';

const code = (path: string) => { const s = readFileSync(path, 'utf8'); return s.slice(s.indexOf('export const REQUIRED_BODIES')); };
const profile = (chart: unknown, extra: Record<string, unknown> = {}) => ({ birth_date: SAMPLE_READER_INPUT.date, birth_time: SAMPLE_READER_INPUT.time, chart, generation_cancelled: false, ...extra });
const timed = savedChart(computeChart(SAMPLE_READER_INPUT), true);
const untimed = savedChart(computeChart({ ...SAMPLE_READER_INPUT, time: null }), false);

describe('a reading is only requested from a usable saved chart', () => {
  it('the app and the server use the same rule', () => {
    expect(code('src/lib/chartReady.ts')).toBe(code('supabase/functions/_shared/chart-ready.ts'));
    expect([...server.REQUIRED_BODIES]).toEqual([...REQUIRED_BODIES]);
  });
  it('charts the calculator really saves are usable, with a birth time and without one', () => {
    for (const chart of [timed, untimed, JSON.parse(JSON.stringify(untimed))]) {
      expect(chartNeed(profile(chart))).toBeNull();
      expect(server.chartNeed(profile(chart))).toBeNull();
    }
    expect(untimed.asc).toBeNull();
    expect(chartNeed(profile(untimed, { birth_time: null }))).toBeNull();
  });
  it('missing birth details, an empty chart and a chart without all ten planets are not', () => {
    expect(chartNeed(null)).toBe('birth');
    expect(chartNeed(profile(timed, { birth_date: null }))).toBe('birth');
    expect(chartNeed(profile(null))).toBe('chart');
    expect(chartNeed(profile({}))).toBe('placements');
    expect(chartNeed(profile({ ...timed, bodies: [] }))).toBe('placements');
    expect(chartNeed(profile({ ...timed, bodies: timed.bodies.filter(b => b.name !== 'Saturn') }))).toBe('placements');
    expect(chartReady(profile({ ...timed, bodies: timed.bodies.map(b => b.name === 'Sun' ? { ...b, sign: '' } : b) }))).toBe(false);
  });
  it('the automatic first-pages queue starts only for a signed-in paid member with a usable chart who has not stopped writing', () => {
    const ok = { userId: 'member-1', tier: 'full', profile: profile(timed) };
    expect(starterQueueMayStart(ok)).toBe(true);
    expect(starterQueueMayStart({ ...ok, tier: 'creator', profile: profile(untimed, { birth_time: null }) })).toBe(true);
    expect(starterQueueMayStart({ ...ok, profile: profile({}) })).toBe(false);
    expect(starterQueueMayStart({ ...ok, profile: profile({ bodies: [] }) })).toBe(false);
    expect(starterQueueMayStart({ ...ok, profile: null })).toBe(false);
    expect(starterQueueMayStart({ ...ok, tier: 'free' })).toBe(false);
    expect(starterQueueMayStart({ ...ok, userId: null })).toBe(false);
    expect(starterQueueMayStart({ ...ok, profile: profile(timed, { generation_cancelled: true }) })).toBe(false);
  });
  it('both app queues apply the rule before they ask the server for anything', () => {
    const auto = readFileSync('src/components/payments/AutomaticChapters.tsx', 'utf8');
    expect(auto.indexOf('starterQueueMayStart(')).toBeGreaterThan(0);
    expect(auto.indexOf('starterQueueMayStart(')).toBeLessThan(auto.indexOf("functions.invoke('creator-studio'"));
    expect(auto.indexOf('starterQueueMayStart(')).toBeLessThan(auto.indexOf('attempted.add(uid)'));
    const progress = readFileSync('src/components/readings/GenerationProgress.tsx', 'utf8');
    expect(progress).toContain('const ok = chartReady(p);');
    expect(progress.indexOf('const ok = chartReady(p);')).toBeLessThan(progress.indexOf('writeTopicReading(t.slug)'));
  });
});
