import { describe, expect, it } from 'vitest';
import { editionFromAddress } from './books';

describe('book version from the page address', () => {
  it('keeps a real version across refresh and Back, and opens the Classic for anything else', () => {
    for (const v of ['digital', 'pocket', 'classic', 'signature', 'linen'] as const) expect(editionFromAddress(v)).toBe(v);
    for (const bad of [null, undefined, '', 'gold', 'CLASSIC', 'classic ', '../linen']) expect(editionFromAddress(bad)).toBe('classic');
  });
});
