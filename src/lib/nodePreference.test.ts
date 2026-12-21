import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_NODE_MODE, cachedNodeMode, nodeModeKey, nodePreferenceNote, parseNodeMode } from './nodePreference';
import { computeChart } from './astro';
import { chartSnapshotId } from './chartFacts';
import { meanNode, trueNode } from './lunarNodes';

const input = { date: '1990-05-03', time: '09:15', lat: 51.5, lon: -0.12, tz: 'Europe/London', placeLabel: 'London', placeSource: 'geocoded' as const, houseSystem: 'placidus' as const };
const store = (data: Record<string, string>) => ({ getItem: (k: string) => data[k] ?? null });

describe('saved node preference', () => {
  it('defaults to the mean node for anything missing or unreadable', () => {
    expect(DEFAULT_NODE_MODE).toBe('mean');
    for (const v of [undefined, null, '', 'TRUE', 'osculating', 1, {}]) expect(parseNodeMode(v)).toBe('mean');
    expect(parseNodeMode('true')).toBe('true');
    expect(parseNodeMode('mean')).toBe('mean');
  });
  it('keeps each account’s device copy apart, and gives a signed-out visitor the default', () => {
    const s = store({ [nodeModeKey('a')]: 'true', 'zodaci-node-mode': 'true' });
    expect(cachedNodeMode('a', s)).toBe('true');
    expect(cachedNodeMode('b', s)).toBe('mean');
    expect(cachedNodeMode(null, s)).toBe('mean');
    expect(cachedNodeMode('a', null)).toBe('mean');
    expect(cachedNodeMode('a', { getItem: () => { throw new Error('blocked'); } })).toBe('mean');
    expect(cachedNodeMode('a', store({ [nodeModeKey('a')]: 'nonsense' }))).toBe('mean');
  });
  it('a chart calculated without a choice is the mean-node chart, with the same chart id as before', () => {
    const plain = computeChart(input), mean = computeChart({ ...input, nodeMode: 'mean' }), tru = computeChart({ ...input, nodeMode: 'true' });
    const node = (c: typeof plain) => c.bodies.find(b => b.key === 'northNode')!;
    expect(node(plain).lon).toBe(meanNode(plain.utc));
    expect(node(mean).lon).toBe(node(plain).lon);
    expect(node(tru).lon).toBe(trueNode(plain.utc));
    expect(chartSnapshotId(input)).toBe(chartSnapshotId({ ...input, nodeMode: 'mean' }));
    expect(chartSnapshotId({ ...input, nodeMode: 'true' })).not.toBe(chartSnapshotId(input));
    // Nothing but the two node points moves.
    for (const b of plain.bodies.filter(x => !/Node$/.test(x.key))) expect(tru.bodies.find(x => x.key === b.key)!.lon).toBe(b.lon);
    expect(node(tru).name).toBe('North Node (true)');
  });
  it('the code that saves birth details and the chart never reads the preference', () => {
    const saving = readFileSync(resolve(__dirname, 'myBirth.ts'), 'utf8');
    expect(saving).not.toMatch(/nodeMode|node_mode|nodePreference/);
    const hook = readFileSync(resolve(__dirname, '../hooks/useNodeMode.ts'), 'utf8');
    expect(hook.match(/\.update\(([^)]*)\)/)?.[1].replace(/\s/g, '')).toBe('{node_mode:next}');
  });
  it('says where the choice is kept and what it leaves alone', () => {
    expect(nodePreferenceNote('account')).toMatch(/Saved to your account/);
    expect(nodePreferenceNote('account')).toMatch(/saved chart, readings and books keep the mean node/);
    expect(nodePreferenceNote('visit')).toMatch(/this visit only/);
    expect(nodePreferenceNote('device')).toMatch(/on this device/);
    expect(nodePreferenceNote('account', true)).toMatch(/could not be saved/);
  });
});
