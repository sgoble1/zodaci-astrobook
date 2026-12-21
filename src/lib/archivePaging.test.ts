import { describe, expect, it } from 'vitest';
import { ARCHIVE_CAPS, archiveCaps, archiveStep, cappedSources } from './archive';

describe('Archive paging', () => {
  it('asks for one more batch of each kind per step', () => {
    expect(archiveCaps(1)).toEqual(ARCHIVE_CAPS);
    expect(archiveCaps(3).generated).toBe(900);
    expect(archiveCaps(3).orders).toBe(150);
  });
  it('reads the step from the address and ignores anything that is not 1 to 10', () => {
    expect(archiveStep('2')).toBe(2);
    for (const bad of [null, '', '0', '-1', '2.5', '11', 'abc']) expect(archiveStep(bad)).toBe(1);
  });
  it('says older records may exist only for kinds that filled their batch', () => {
    const rows = (n: number) => Array.from({ length: n }, () => ({})) as never[];
    expect(cappedSources({ generated: rows(300), bookmarks: rows(199), orders: rows(50) }, 1)).toEqual(['generated', 'orders']);
    expect(cappedSources({ generated: rows(300), orders: rows(50) }, 2)).toEqual([]);
    expect(cappedSources({}, 1)).toEqual([]);
  });
});
