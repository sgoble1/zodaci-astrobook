// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

const db = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], fail: false, contentReads: [] as string[], writes: 0 }));
vi.mock('@/integrations/supabase/client', () => {
  const from = () => {
    let id = ''; let wantsContent = false;
    const q: Record<string, unknown> = {
      select: (cols: string) => { wantsContent = cols === 'content'; return q; },
      eq: (col: string, v: string) => { if (col === 'id') id = v; return q; },
      order: () => q,
      limit: async () => db.fail ? { data: null, error: { message: 'down' } } : { data: db.rows.map(({ content: _c, ...r }) => r), error: null },
      maybeSingle: async () => { if (wantsContent) db.contentReads.push(id); const r = db.rows.find(x => x.id === id); return { data: r ? { content: r.content } : null, error: null }; },
      insert: async () => { db.writes++; return { error: null }; }, update: () => { db.writes++; return q; }, delete: () => { db.writes++; return q; },
    };
    return q;
  };
  return { supabase: { from } };
});
import { ReadingVersions } from './ReadingVersions';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const v = (n: number, content: string) => ({ id: `v${n}`, version_no: n, created_at: `2026-12-${10 + n}T10:00:00Z`, chart_snapshot: n === 1 ? 'c-old' : 'c-new', tone: 'oracle', origin: 'saved', content_sha256: `h${n}`, content });
let root: Root; let host: HTMLDivElement;
const settle = async () => { for (let i = 0; i < 5; i++) await act(async () => { await new Promise(r => setTimeout(r, 5)); }); };
const mount = async () => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); await act(async () => { root.render(<MemoryRouter><ReadingVersions ownerId="u1" pageKey="topic-love" currentUpdatedAt="t" currentChart="c-new" /></MemoryRouter>); }); await settle(); };
afterEach(() => { act(() => root.unmount()); host.remove(); db.rows = []; db.fail = false; db.contentReads = []; db.writes = 0; });

describe('earlier versions of a reading', () => {
  it('shows nothing when the reading has only its current version', async () => {
    db.rows = [v(1, '## One\n\nFirst text.')];
    await mount();
    expect(host.textContent).toBe('');
  });
  it('lists earlier versions without loading their words, opens one on request and never writes', async () => {
    db.rows = [v(3, '## Three\n\nThird text.'), v(2, '## Two\n\nSecond text.'), v(1, '## One\n\nFirst fictional text.')];
    await mount();
    expect(host.textContent).toContain('Version 2 · 12 Dec 2026 · Oracle voice · your current chart');
    expect(host.textContent).toContain('Version 1 · 11 Dec 2026 · Oracle voice · an earlier chart');
    expect(host.textContent).not.toContain('Version 3');
    expect(host.textContent).not.toContain('First fictional text');
    expect(db.contentReads).toEqual([]);
    const buttons = [...host.querySelectorAll('button')].filter(b => b.textContent === 'Read this version');
    await act(async () => { buttons[1].click(); }); await settle();
    expect(db.contentReads).toEqual(['v1']);
    expect(host.textContent).toContain('First fictional text');
    expect([...host.querySelectorAll('button')].map(b => b.textContent)).not.toContain('Restore');
    expect(db.writes).toBe(0);
  });
  it('says so and offers a retry when the list cannot be loaded', async () => {
    db.fail = true;
    await mount();
    expect(host.querySelector('[role=alert]')?.textContent).toContain('could not be loaded');
  });
});
