import { describe, expect, it } from 'vitest';
import { SAMPLE_EDITION } from '@/content/sampleEdition';
import { SAMPLE_ISSUE } from '@/content/sampleComic';
import { SAMPLE_READER } from '@/content/sampleBookLeaves';
import { chapterLinkFor, comicLinkFor, comicPageFor, journeyFromParams, placementPoints } from './sampleJourney';

describe('sample chapter to comic page and back', () => {
  it('both samples belong to the same fictional reader', () => {
    expect(SAMPLE_ISSUE.hero).toBe(SAMPLE_READER.name);
    expect(SAMPLE_EDITION.owner).toBe(SAMPLE_READER.name);
  });
  it('every sample chapter has a drawn comic page that shares chart points with it', () => {
    const got = SAMPLE_EDITION.pages.map(p => comicPageFor(p)!);
    expect(got.map(m => m.page.pageNumber)).toEqual([1, 2, 3]);
    expect(got.map(m => m.by)).toEqual(['points', 'title', 'title']);
    for (const [i, m] of got.entries()) {
      expect(m.shared.length).toBeGreaterThan(0);
      for (const k of m.shared) { expect(SAMPLE_EDITION.pages[i].drawsOn).toContain(k); expect(placementPoints(m.page.placement)).toContain(k); }
    }
    expect(got[0].shared).toEqual(['asc', 'sun']);
    expect(got[2].shared).toEqual(['moon']);
  });
  it('gives no page when nothing is shared', () => {
    expect(comicPageFor({ ...SAMPLE_EDITION.pages[0], title: 'Elsewhere', drawsOn: ['uranus'] })).toBeNull();
  });
  it('the comic address carries the chapter and the return address opens the same chapter', () => {
    for (const i of [0, 1, 2]) {
      const url = new URL(comicLinkFor(i), 'https://x.test');
      const j = journeyFromParams(url.searchParams)!;
      expect(url.hash).toBe('#from-chapter');
      expect(j.index).toBe(i); expect(j.chapter).toBe(SAMPLE_EDITION.pages[i]); expect(j.back).toBe(chapterLinkFor(i));
      const back = new URL(j.back, 'https://x.test');
      expect(back.pathname).toBe('/demo'); expect(back.searchParams.get('tab')).toBe('edition');
      expect(Number(back.searchParams.get('chapter') ?? '0')).toBe(i); expect(back.hash).toBe('#demo-chapter');
    }
  });
  it('ignores addresses that do not name a real sample chapter', () => {
    for (const q of ['', 'from=demo', 'from=demo&chapter=9', 'from=demo&chapter=-1', 'from=demo&chapter=1.5', 'from=demo&chapter=abc', 'from=else&chapter=1', 'chapter=1'])
      expect(journeyFromParams(new URLSearchParams(q)), q).toBeNull();
  });
});
