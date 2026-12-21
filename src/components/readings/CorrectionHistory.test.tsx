// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { CorrectionNote } from '@/lib/provenance';
import { textChecksum } from '@/lib/correctionHistory';

const db = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], inserted: [] as Record<string, unknown>[], failLoad: false }));
vi.mock('@/integrations/supabase/client', () => {
  const query = () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'eq', 'order']) q[m] = () => q; q.limit = async () => db.failLoad ? { data: null, error: { message: 'down' } } : { data: db.rows, error: null }; return q; };
  return { supabase: { from: () => ({ ...query(), insert: async (row: Record<string, unknown>) => { db.inserted.push(row); db.rows = [{ id: 'h-new', created_at: '2026-12-21T10:00:00Z', ...row }, ...db.rows]; return { error: null }; } }) } };
});
import CorrectionHistory from './CorrectionHistory';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const notes: CorrectionNote[] = [{ anchor: 'Moon', original: 'Moon in Capricorn', computed: 'Moon in Cancer 4°02′', status: 'differs', note: 'The sign differs.', version: '2026.12-a' }];
const CHAPTER = 'A fictional chapter. Her Moon in Capricorn keeps score.';
let root: Root; let host: HTMLDivElement;
const settle = async () => { for (let i = 0; i < 5; i++) await act(async () => { await new Promise(r => setTimeout(r, 5)); }); };
const mount = async () => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); await act(async () => { root.render(<CorrectionHistory area="april" chapterKey="mb-01" content={CHAPTER} chartId="c0123abcd-2026.12-a" notes={notes} ownerId="owner-1" />); }); await settle(); };
afterEach(() => { act(() => root.unmount()); host.remove(); db.rows = []; db.inserted = []; db.failLoad = false; });

describe('saved correction history (06 · 02D)', () => {
  it('saves the comparison with a checksum of the chapter, never its text, and then shows it as recorded', async () => {
    await mount();
    expect(host.textContent).toContain('Nothing saved yet');
    const button = [...host.querySelectorAll('button')].find(b => b.textContent === 'Save this comparison to my history')!;
    await act(async () => { button.click(); }); await settle();
    expect(db.inserted).toHaveLength(1);
    expect(db.inserted[0]).toMatchObject({ area: 'april', chapter_key: 'mb-01', chart_snapshot: 'c0123abcd-2026.12-a', differs: 1, source_checksum: await textChecksum(CHAPTER) });
    expect(JSON.stringify(db.inserted[0])).not.toContain('A fictional chapter');
    expect(host.textContent).toContain('This comparison is already in your history.');
    expect(host.textContent).toContain('1 of 1 placements differed');
  });
  it('marks an earlier entry made from different chapter text, and offers a retry when the history cannot load', async () => {
    db.rows = [{ id: 'h1', created_at: '2026-11-02T10:00:00Z', area: 'april', chapter_key: 'mb-01', source_checksum: 'f'.repeat(32), chart_snapshot: 'cold-old', differs: 0, notes: [{ anchor: 'Sun', original: 'Sun in Taurus', computed: 'Sun in Taurus 12°28′', status: 'agrees' }] }];
    await mount();
    expect(host.textContent).toContain('the chapter text has changed since');
    expect(host.textContent).toContain('Save this comparison to my history');
    act(() => root.unmount()); host.remove();
    db.failLoad = true; await mount();
    expect(host.querySelector('[role=alert]')?.textContent).toContain('could not be loaded');
    expect(host.textContent).toContain('Try again');
  });
});
