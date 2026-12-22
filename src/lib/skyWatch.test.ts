import { describe, expect, it } from 'vitest';
import { computeChart, type ChartInput } from './astro';
import { skyEvents } from './skyToday';
import { upcomingEvents } from './transitOverlay';
import { cleanKinds, toIcs, WATCH_KINDS, WATCH_NOTE, watchEvents } from './skyWatch';

const INPUT: ChartInput = { date: '1984-11-04', time: '09:15', lat: 40, lon: -75, tz: 'America/New_York', placeLabel: 'Example Town', placeSource: 'manual' };
const chart = computeChart(INPUT); const FROM = new Date('2027-01-10T00:00:00Z');

describe('sky watchlist', () => {
  it('lists exactly what the existing calculations give for the chosen kinds, nothing added', () => {
    const shared = skyEvents(FROM, 90);
    const moons = watchEvents(['new-moon', 'full-moon'], null, FROM);
    expect(moons.length).toBe(shared.filter(e => e.kind === 'new-moon' || e.kind === 'full-moon').length);
    expect(moons.length).toBeGreaterThanOrEqual(5); // about six in ninety days
    for (const m of moons) expect(shared.some(e => e.title === m.title && e.date.toISOString().slice(0, 10) === m.day)).toBe(true);
    const mine = watchEvents(['personal'], chart, FROM);
    const exact = upcomingEvents(chart, FROM, 90).filter(e => e.kind === 'exact');
    expect(mine.length).toBeGreaterThan(0); expect(mine.length).toBeLessThanOrEqual(exact.length);
    for (const m of mine) expect(exact.some(e => e.title === m.title && e.date.toISOString().slice(0, 10) === m.day)).toBe(true);
  });
  it('is in date order, inside the window, without repeats; an empty choice gives an empty list', () => {
    const all = watchEvents(WATCH_KINDS.map(k => k.id), chart, FROM);
    expect(all.map(e => e.day)).toEqual([...all.map(e => e.day)].sort());
    expect(new Set(all.map(e => `${e.day}|${e.kind}|${e.title}`)).size).toBe(all.length);
    for (const e of all) { expect(e.day >= '2027-01-09').toBe(true); expect(e.day <= '2027-04-11').toBe(true); }
    expect(watchEvents([], chart, FROM)).toEqual([]);
  });
  it('contacts with a birth chart appear only when a chart is given', () => {
    expect(watchEvents(['personal'], null, FROM)).toEqual([]);
    expect(watchEvents(['personal', 'full-moon'], null, FROM).every(e => e.kind === 'full-moon')).toBe(true);
  });
  it('keeps only known kinds from saved choices, in a fixed order', () => {
    expect(cleanKinds(['station', 'made-up', 'new-moon', 7, null])).toEqual(['new-moon', 'station']);
    for (const bad of [null, undefined, 'new-moon', {}, 5]) expect(cleanKinds(bad)).toEqual([]);
  });
  it('makes a valid calendar file of all-day entries with no personal details in it', () => {
    const events = watchEvents(WATCH_KINDS.map(k => k.id), chart, FROM);
    const ics = toIcs(events, new Date('2027-01-10T08:00:00Z'));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true); expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics.split('BEGIN:VEVENT').length - 1).toBe(events.length); expect(ics.split('END:VEVENT').length - 1).toBe(events.length);
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(ics).not.toMatch(/\r?\n\r?\n/); // no blank lines
    const first = events[0].day.replace(/-/g, '');
    expect(ics).toContain(`DTSTART;VALUE=DATE:${first}`);
    expect(ics).toContain('DTSTAMP:20270110T080000Z');
    const uids = [...ics.matchAll(/UID:(.+)/g)].map(m => m[1]); expect(new Set(uids).size).toBe(events.length);
    for (const secret of ['1984', '09:15', 'Example Town', 'America/New_York', '40', '-75']) expect(ics.includes(secret) && secret.length > 3).toBe(false);
    expect(ics).toContain('not a prediction');
    // the same list gives the same entries, so importing twice does not duplicate
    expect([...toIcs(events, new Date('2027-02-01T00:00:00Z')).matchAll(/UID:(.+)/g)].map(m => m[1])).toEqual(uids);
  });
  it('escapes commas, semicolons and line breaks, and ends each entry the day after it starts (month ends included)', () => {
    const ics = toIcs([{ day: '2027-01-31', kind: 'station', title: 'Mercury turns; then, rests', detail: 'Line one\nLine two' }], new Date('2027-01-01T00:00:00Z'));
    expect(ics).toContain('SUMMARY:Mercury turns\\; then\\, rests');
    expect(ics.replace(/\r\n /g, '')).toContain('DESCRIPTION:Line one\\nLine two\\n\\nCalculated');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270131'); expect(ics).toContain('DTEND;VALUE=DATE:20270201');
    expect(toIcs([], new Date('2027-01-01T00:00:00Z'))).toContain('END:VCALENDAR');
  });
  it('the note says these are sampled days and not predictions', () => { expect(WATCH_NOTE).toContain('sampled once a day in UTC'); expect(WATCH_NOTE).toContain('do not predict'); });
});
