import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Zac's workbook stations are private archive text. They must reach the browser only through the private-content
// function after the access check, never as a file shipped with the app.
const walk = (dir: string): string[] => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const shipped = [...walk('src'), ...walk('public')];
const page = readFileSync('src/pages/ZacWorkbook.tsx', 'utf8');

describe('Zac’s workbook stays out of the public app', () => {
  it('ships no workbook file', () => {
    expect(shipped.filter(f => /workbook\.json$/i.test(f))).toEqual([]);
  });
  it('no shipped source defines workbook stations or their prompts', () => {
    const code = shipped.filter(f => /\.(ts|tsx|json|md)$/.test(f) && !/\.test\.tsx?$/.test(f));
    const defining = code.filter(f => { const s = readFileSync(f, 'utf8'); return /stations\s*:\s*\[/.test(s) && /prompts\s*:\s*\[/.test(s); });
    expect(defining).toEqual([]);
  });
  it('the page reads the stations through the private loader and writes only for the edition’s own owner', () => {
    expect(page).toContain("loadProtectedJson<Workbook>('zac', 'workbook.json')");
    expect(page).not.toMatch(/import\s+[^;]*workbook[^;]*\.json/i);
    expect(page).toContain('const canWrite = !!zac?.is_own;');
    expect(page).toMatch(/from\('workbook_entries'\)\.select\([^)]*\)\.eq\('owner_id', uid\)\.eq\('kind', KIND\)/);
    expect(page).toMatch(/if \(!uid \|\| !canWrite\) \{ setEntries\(\{\}\); return; \}/);
  });
});
