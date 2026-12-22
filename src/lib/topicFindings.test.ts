import { describe, expect, it } from 'vitest';
import { computeChart, type ChartInput } from './astro';
import { ALL_READINGS } from './topicReadings';
import { FINDINGS_NOTE, HOUSE_TRADITION, POINT_TRADITION, TOPIC_FACTORS, topicFindings } from './topicFindings';

const INPUT: ChartInput = { date: '1984-11-04', time: '09:15', lat: 40, lon: -75, tz: 'America/New_York', placeLabel: 'Example Town', placeSource: 'manual' };
const timed = computeChart(INPUT); const untimed = computeChart({ ...INPUT, time: null });

describe('what a reading rests on', () => {
  it('every listed topic is a real reading, and every point and house in the table has a stated convention', () => {
    const slugs = new Set(ALL_READINGS.map(r => r.slug));
    for (const [slug, f] of Object.entries(TOPIC_FACTORS)) {
      expect(slugs.has(slug), slug).toBe(true);
      for (const p of f.points) expect(POINT_TRADITION[p], p).toBeTruthy();
      for (const h of f.houses) expect(HOUSE_TRADITION[h], String(h)).toBeTruthy();
    }
  });
  it('lists only values the chart itself calculated, with their certainty', () => {
    const f = topicFindings('love', timed);
    expect(f.scope).toBe('chart');
    expect(f.points.map(p => p.id)).toEqual(['venus', 'mars', 'moon']);
    for (const p of f.points) { const b = timed.bodies.find(x => x.key === p.id)!; expect(p.fact.value).toContain(b.sign); expect(p.fact.certainty).toBe('calculated'); expect(p.inText).toBeNull(); }
    expect(f.houses.map(h => h.house)).toEqual([5, 7]);
    for (const h of f.houses) expect(h.occupants).toEqual(timed.bodies.filter(b => b.house === h.house).map(b => b.name));
    for (const a of f.aspects) { const [x, , y] = a.id.slice(7).split('|'); expect(['Venus', 'Mars', 'Moon']).toContain(x); expect(['Venus', 'Mars', 'Moon']).toContain(y); }
  });
  it('without a birth time: houses are left out with the reason, the Moon is provisional, angles are unavailable and never guessed', () => {
    const love = topicFindings('love', untimed);
    expect(love.houses).toEqual([]);
    expect(love.leftOut.join(' ')).toContain('Houses need a birth time, so house 5 and house 7 are left out rather than guessed.');
    expect(love.points.find(p => p.id === 'moon')!.fact.certainty).toBe('provisional');
    expect(love.leftOut.join(' ')).toContain('provisional');
    const big = topicFindings('big-three', untimed, 'Your Ascendant in Leo greets the room.');
    const asc = big.points.find(p => p.id === 'asc')!;
    expect([asc.fact.certainty, asc.inText]).toEqual(['unavailable', null]);
    expect(asc.fact.value).toContain('Not calculated');
  });
  it('says whether the reading names a placement, from the reading\'s own wording only', () => {
    const sun = timed.bodies.find(b => b.key === 'sun')!.sign; const moon = timed.bodies.find(b => b.key === 'moon')!.sign;
    const f = topicFindings('big-three', timed, `Your Sun in ${sun} asks for depth. Nothing else is named.`);
    expect(f.points.map(p => [p.id, p.inText])).toEqual([['sun', true], ['moon', false], ['asc', false]]);
    expect(topicFindings('big-three', timed, `Your Moon in ${moon} steadies it.`).points.find(p => p.id === 'moon')!.inText).toBe(true);
  });
  it('a reading not built on birth-chart points gets no invented list', () => {
    for (const slug of ['numerology', 'sys-chinese', 'practices', 'chart-shape', 'timing', 'not-a-topic']) {
      const f = topicFindings(slug, timed);
      expect([f.scope, f.points.length, f.houses.length, f.aspects.length]).toEqual(['none', 0, 0, 0]);
      expect(f.leftOut).toHaveLength(1);
    }
  });
  it('produces no scores, rankings or predictions, and the note states what is convention and what is not known', () => {
    const text = JSON.stringify(topicFindings('career', timed)) + JSON.stringify(POINT_TRADITION) + JSON.stringify(HOUSE_TRADITION) + FINDINGS_NOTE;
    expect(text).not.toMatch(/\b(score|percent|%|will|destined|guarantee|strongest|weakest|best|worst)\b/i);
    expect(FINDINGS_NOTE).toContain('conventions'); expect(FINDINGS_NOTE).toContain('cannot confirm');
  });
  it('gives the same result every time for the same chart', () => {
    expect(JSON.stringify(topicFindings('career', timed, 'x'))).toBe(JSON.stringify(topicFindings('career', computeChart(INPUT), 'x')));
  });
});
