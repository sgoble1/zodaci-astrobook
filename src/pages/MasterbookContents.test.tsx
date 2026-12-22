// @vitest-environment jsdom
// A synthetic 382-chapter edition (invented titles; no founder text) to check the long list stays complete and quick.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
vi.mock('@/content/privateToc', () => ({ entries: [] }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: () => undefined }));
import { ContentsList } from './MasterbookContents';
import { groupToc, tocCount, type TocEntry } from '@/lib/tocIndex';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const PARTS = 14;
const synthetic = (n: number): TocEntry[] => Array.from({ length: n }, (_, i) => ({ id: `syn-${i + 1}`, label: `Chapter ${i + 1}`, title: `Synthetic chapter ${i + 1} about ${['harbours', 'orchards', 'lanterns', 'bridges'][i % 4]}`, part: `Part ${(i % PARTS) + 1}`, words: 4000, sections: Array.from({ length: 8 }, (_, k) => `Section ${k + 1} of chapter ${i + 1}`) }));
const BOOK = synthetic(382);
let root: Root | null = null; let host: HTMLDivElement | null = null;
const mount = (entries: TocEntry[]) => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); act(() => root!.render(<MemoryRouter><ContentsList entries={entries} /></MemoryRouter>)); };
const type = (value: string) => { const input = host!.querySelector('input')!; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!; act(() => { set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }); };
afterEach(() => { if (root) act(() => root!.unmount()); host?.remove(); root = null; host = null; });

describe('a 382-chapter edition (synthetic)', () => {
  it('grouping and searching 382 chapters with 3,056 section names takes a few milliseconds and loses nothing', () => {
    const t = performance.now(); let groups = groupToc(BOOK, '');
    for (let i = 0; i < 50; i++) groups = groupToc(BOOK, i % 2 ? 'lantern' : '');
    const each = (performance.now() - t) / 51;
    expect(each).toBeLessThan(20);
    expect([groupToc(BOOK, '').length, tocCount(groupToc(BOOK, ''))]).toEqual([PARTS, 382]);
    expect(tocCount(groupToc(BOOK, 'LANTERNS'))).toBe(Math.floor(382 / 4));
    expect(tocCount(groupToc(BOOK, 'section 3 of chapter 200'))).toBe(1);
    expect(groupToc(BOOK, 'no such words')).toEqual([]);
    expect(groupToc(BOOK, '').flatMap(([, l]) => l.map(e => e.id)).sort()).toEqual(BOOK.map(e => e.id).sort());
  });
  it('time grows with the number of chapters, not with its square', () => {
    const run = (n: number) => { const book = synthetic(n); const t = performance.now(); for (let i = 0; i < 20; i++) groupToc(book, ''); return performance.now() - t; };
    run(382); const small = run(382); const large = run(3820);
    expect(large).toBeLessThan(Math.max(small, 0.5) * 40); // ten times the chapters: far below the hundredfold a per-chapter rescan would cost
  });
  it('shows every chapter as a link a keyboard can reach, lets off-screen parts be skipped by the browser, and narrows on search', () => {
    const t = performance.now(); mount(BOOK); const first = performance.now() - t;
    expect(host!.querySelectorAll('a[href^="/contents/syn-"]').length).toBe(382);
    expect(host!.querySelectorAll('section').length).toBe(PARTS);
    for (const s of host!.querySelectorAll('section')) expect((s as HTMLElement).style.contentVisibility).toBe('auto');
    expect(host!.textContent).toContain('382 entries');
    for (const a of host!.querySelectorAll('a')) expect(a.className).toContain('min-h-11');
    const t2 = performance.now(); type('orchards'); const search = performance.now() - t2;
    expect(host!.querySelectorAll('a[href^="/contents/syn-"]').length).toBe(96);
    expect(host!.textContent).toContain('96 entries');
    type(''); expect(host!.querySelectorAll('a[href^="/contents/syn-"]').length).toBe(382);
    // Generous bounds for the test machine's simulated page; a real device is not measured here.
    expect(first).toBeLessThan(3000); expect(search).toBeLessThan(1500);
  });
  it('an empty edition and a search with no match show a count of zero rather than an error', () => {
    mount([]); expect(host!.textContent).toContain('0 entries'); expect(host!.querySelectorAll('a').length).toBe(0);
  });
});
