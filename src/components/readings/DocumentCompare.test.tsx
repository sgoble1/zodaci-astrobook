// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

const db = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], inserted: [] as Record<string, unknown>[], other: 0 }));
vi.mock('@/integrations/supabase/client', () => {
  const query = () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'eq', 'order']) q[m] = () => q; q.limit = async () => ({ data: db.rows, error: null }); return q; };
  return { supabase: { from: (t: string) => { if (t !== 'edition_document_checks') db.other++; return { ...query(), insert: async (row: Record<string, unknown>) => { db.inserted.push(row); db.rows = [{ id: 'd1', created_at: '2026-12-22T10:00:00Z', ...row }]; return { error: null }; } }; }, storage: { from: () => { db.other++; return {}; } }, functions: { invoke: () => { db.other++; } } } };
});
import DocumentCompare from './DocumentCompare';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const CHAPTER = 'A fictional opening paragraph.\n\nThe harbour light is steady tonight.';
let root: Root; let host: HTMLDivElement;
const settle = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => setTimeout(r, 5)); }); };
const mount = async () => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); await act(async () => { root.render(<DocumentCompare area="zac" chapterKey="zc-01" content={CHAPTER} ownerId="u1" />); }); await settle(); };
const choose = async (name: string, text: string) => {
  const input = host.querySelector('input[type=file]') as HTMLInputElement;
  const file = new File([text], name, { type: 'text/plain' });
  if (!file.text) Object.defineProperty(file, 'text', { value: async () => text });
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
};
afterEach(() => { act(() => root.unmount()); host.remove(); db.rows = []; db.inserted = []; db.other = 0; });

describe('founder document check (owner only)', () => {
  it('compares on the device, shows the differences, and saves counts and fingerprints only', async () => {
    await mount();
    await choose('my-copy.txt', 'A fictional opening paragraph.\n\nThe harbour lamp is steady tonight.');
    expect(host.textContent).toContain('1 the same · 1 reworded · 0 only in your document · 0 only in the saved chapter');
    expect(host.textContent).toContain('The harbour lamp is steady tonight.');
    expect(db.inserted).toHaveLength(0); // nothing is saved or sent just by comparing
    const save = [...host.querySelectorAll('button')].find(b => b.textContent === 'Save this check to my record')!;
    await act(async () => { save.click(); }); await settle();
    expect(db.inserted).toHaveLength(1);
    expect(db.inserted[0]).toMatchObject({ area: 'zac', chapter_key: 'zc-01', file_name: 'my-copy.txt', paragraphs_same: 1, paragraphs_changed: 1 });
    expect(JSON.stringify(db.inserted[0])).not.toMatch(/harbour|opening/);
    expect(db.other).toBe(0); // no upload, no backend function, no other table
    expect(host.textContent).toContain('Saved checks');
  });
  it('refuses a file type it cannot read, and a file that is not what its name says, without comparing anything', async () => {
    await mount();
    await choose('chapter.doc', 'binary');
    expect(host.querySelector('[role=alert]')?.textContent).toContain('Choose a plain text, Markdown, PDF or Word (.docx) file');
    await choose('chapter.docx', 'binary');
    expect(host.querySelector('[role=alert]')?.textContent).toContain('not what its name says');
    expect(db.inserted).toHaveLength(0);
    expect(host.textContent).not.toContain('the same ·');
  });
});
