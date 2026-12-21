import { describe, expect, it } from 'vitest';
import { COVER_DESIGNS, RETIRED_COVER_KEYS, coverByKey } from './coverDesigns';

describe('cover list', () => {
  it('offers no retired cover and still knows which ones were retired', () => {
    expect(RETIRED_COVER_KEYS).toEqual(expect.arrayContaining(['blue-cosmos', 'gold-aurora']));
    for (const key of RETIRED_COVER_KEYS) expect(coverByKey(key), key).toBeUndefined();
    expect(COVER_DESIGNS.some(d => /blue cosmos|gold aurora/i.test(d.label))).toBe(false);
  });
  it('keeps Midnight Ember and gives every cover a unique key', () => {
    expect(coverByKey('midnight-ember')?.label).toBe('Midnight Ember');
    expect(new Set(COVER_DESIGNS.map(d => d.key)).size).toBe(COVER_DESIGNS.length);
  });
});
