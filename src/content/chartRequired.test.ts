import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHART_REQUIRED, CHART_REQUIRED_UNDER, chartBadgeFor, memberDestinations, needsChart } from './memberNav';
import { MEMBER_PAGES } from '@/lib/memberRoutes';

const SRC = resolve(__dirname, '..');
const app = readFileSync(resolve(SRC, 'App.tsx'), 'utf8');
const all = memberDestinations({ shane: true, shared: true }).map(i => i.to);
const fileFor = (base: string) => ['.tsx', '.ts', '/index.tsx', '/index.ts'].map(e => base + e).find(existsSync);
/** Follows a page's own imports (pages and components, three levels) looking for the code that asks for saved birth details. */
function asksForChart(file: string, depth = 0, seen = new Set<string>()): boolean {
  if (seen.has(file) || depth > 3) return false; seen.add(file);
  const text = readFileSync(file, 'utf8');
  if (/useMyBirth(State)?\(|<ChartRequired|<SelfGate/.test(text)) return true;
  for (const m of text.matchAll(/from ['"](@\/[^'"]+|\.\.?\/[^'"]+)['"]/g)) {
    const next = fileFor(m[1].startsWith('@/') ? resolve(SRC, m[1].slice(2)) : resolve(dirname(file), m[1]));
    if (next && /\/(pages|components)\//.test(next) && !/components\/(layout|ui)\//.test(next) && asksForChart(next, depth + 1, seen)) return true;
  }
  return false;
}
function pageFiles(path: string): string[] {
  const route = app.match(new RegExp(`<Route path="${path.replace(/[/-]/g, c => `\\${c}`)}" element=\\{(.{0,200})`));
  if (!route) return [];
  return [...route[1].matchAll(/<([A-Z][A-Za-z0-9]+)/g)].flatMap(([, name]) => {
    const imp = app.match(new RegExp(`const ${name} = lazy\\(\\(\\) => import\\(['"]([^'"]+)['"]|import ${name} from ['"]([^'"]+)['"]`));
    const file = imp && fileFor(resolve(SRC, (imp[1] || imp[2]).replace(/^@\//, '').replace(/^\.\//, '')));
    return file ? [file] : [];
  });
}

describe('"Needs your chart" badge', () => {
  it('marks only real menu destinations', () => {
    expect(CHART_REQUIRED.filter(p => !all.includes(p))).toEqual([]);
    for (const base of CHART_REQUIRED_UNDER) expect(all.some(p => p.startsWith(`${base}/`))).toBe(true);
  });
  it('every marked page really asks for saved birth details: in its own code, or by being replaced with the member chart fallback', () => {
    const fallback = (p: string) => !MEMBER_PAGES.some(x => p === x || (x !== '/' && p.startsWith(`${x}/`)));
    const unproven = CHART_REQUIRED.filter(p => !fallback(p) && !pageFiles(p).some(f => asksForChart(f)));
    expect(unproven).toEqual([]);
    // The fallback itself asks for birth details before anything else on these pages.
    expect(readFileSync(resolve(SRC, 'components/common/PublicChartFallback.tsx'), 'utf8')).toMatch(/if \(!birth\) return/);
  });
  it('covers topic readings and other-system readings, with or without a section or search in the address', () => {
    for (const p of ['/my-readings/topic/love', '/other-systems/vedic', '/my-chart#aspects', '/planets?x=1', '/progressions']) expect(needsChart(p)).toBe(true);
  });
  it('never marks sample, public or account pages, which still open and show something without a chart', () => {
    const open = ['/demo', '/book-preview', '/books', '/store', '/forecast', '/moon-calendar', '/retrogrades', '/learn', '/learn#journal', '/faq', '/pricing', '/ephemeris', '/themes', '/compatibility',
      '/community', '/about', '/start', '/explore', '/dashboard', '/my-astrobook', '/my-comic', '/dreams', '/observatory', '/relationships', '/instructions', '/personal-context', '/orders', '/archive', '/shane', '/shared'];
    expect(open.filter(needsChart)).toEqual([]);
  });
  it('shows only for a signed-in member whose birth details are known to be missing', () => {
    expect(chartBadgeFor('/planets', { signedIn: true, birth: null })).toBe(true);
    expect(chartBadgeFor('/planets', { signedIn: true, birth: undefined })).toBe(false); // still loading
    expect(chartBadgeFor('/planets', { signedIn: true, birth: { date: '1990-01-01' } })).toBe(false);
    expect(chartBadgeFor('/planets', { signedIn: false, birth: null })).toBe(false);
    expect(chartBadgeFor('/demo', { signedIn: true, birth: null })).toBe(false);
  });
});
