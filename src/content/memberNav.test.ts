import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACCOUNT_MENU, ADMIN_MENU, ADMIN_PATHS, MEMBER_DOMAINS, ROUTE_INVENTORY, breadcrumbsFor, domainFor, domainForMenuGroup,
  domainItems, itemLock, memberDestinations, nextStepsFor, visibleColumns, withSharedEditions,
} from './memberNav';
import { NAV_GROUPS, RELATIONSHIPS_GROUP } from './navigation';
import { CORE_THEMES, TOPIC_READINGS } from '@/lib/topicReadings';

const appRoutes = [...readFileSync(resolve(__dirname, '../App.tsx'), 'utf8').matchAll(/<Route path="([^"]+)"/g)].map(m => m[1]);
const menuPaths = new Set(MEMBER_DOMAINS.flatMap(d => domainItems(d)).map(i => i.to));
const accountPaths = new Set(ACCOUNT_MENU.map(a => a.to));

describe('member navigation architecture', () => {
  it('temporarily hides non-book merchandise from member destinations', () => {
    expect(memberDestinations({}).some(item => item.to === '/keepsakes')).toBe(false);
    expect(ROUTE_INVENTORY['/keepsakes'].level).toBe('utility');
    expect(menuPaths.has('/books')).toBe(true);
    expect(menuPaths.has('/my-comic')).toBe(true);
  });
  it('has exactly five domains at the top level, plus the account menu (7-item cap)', () => {
    expect(MEMBER_DOMAINS.map(d => d.label)).toEqual(['Mapping Center', 'Astral Bureaus', 'The Reading Room', 'Broadcast Deck', 'Research Library']);
    expect(MEMBER_DOMAINS.length + 1).toBeLessThanOrEqual(7);
  });

  it('classifies every route in App.tsx (Appendix A)', () => {
    expect(appRoutes.length).toBeGreaterThan(100);
    expect(appRoutes.filter(r => !ROUTE_INVENTORY[r])).toEqual([]);
  });

  it('puts every secondary route in a menu and every primary route as a hub or account destination', () => {
    const missing = Object.entries(ROUTE_INVENTORY).filter(([path, p]) => p.level === 'secondary' && !path.includes(':') && !menuPaths.has(path) && !accountPaths.has(path)).map(([path]) => path);
    expect(missing).toEqual([]);
    const hubs = new Set([...MEMBER_DOMAINS.map(d => d.hub), '/dashboard', '/welcome', '/my-chart']);
    expect(Object.entries(ROUTE_INVENTORY).filter(([path, p]) => p.level === 'primary' && !hubs.has(path) && !menuPaths.has(path)).map(([path]) => path)).toEqual([]);
  });

  it('keeps every destination from the previous member menu reachable', () => {
    const old = [...NAV_GROUPS.flatMap(g => [...g.items, ...(g.submenus ?? []).flatMap(s => s.items), ...(g.footer ?? [])]), ...RELATIONSHIPS_GROUP.items].map(i => i.to);
    const reachable = new Set([...menuPaths, ...accountPaths, ...memberDestinations({ shane: true, shared: true }).map(d => d.to)]);
    const documentedDuplicates = Object.entries(ROUTE_INVENTORY).filter(([, p]) => p.level === 'duplicate' || p.note?.startsWith('redirects to ')).map(([path]) => path);
    expect(old.filter(to => !reachable.has(to) && !documentedDuplicates.includes(to))).toEqual([]);
  });

  it('lists all 19 topics and 12 core themes in search', () => {
    const all = new Set(memberDestinations().map(d => d.to));
    for (const t of [...TOPIC_READINGS, ...CORE_THEMES]) expect(all.has(`/my-readings/topic/${t.slug}`)).toBe(true);
  });

  it('never puts admin tools in the domain menus; they live only in the account admin list', () => {
    for (const path of ADMIN_PATHS) expect(menuPaths.has(path)).toBe(false);
    expect(ADMIN_MENU.map(a => a.to)).toEqual(['/admin', '/dispatch']);
    expect(ACCOUNT_MENU.some(a => ADMIN_PATHS.includes(a.to))).toBe(false);
  });

  it('has no duplicate destinations inside any one domain menu', () => {
    for (const d of MEMBER_DOMAINS) {
      const paths = domainItems(d).map(i => i.to);
      expect(new Set(paths).size).toBe(paths.length);
    }
  });

  it('hides founder links from ordinary members and shows them to the right accounts', () => {
    const book = MEMBER_DOMAINS.find(d => d.id === 'book')!;
    const explore = MEMBER_DOMAINS.find(d => d.id === 'explore')!;
    expect(visibleColumns(book, {}).map(c => c.title)).toEqual(['My AstroBook', 'Library', 'The Listening Post']);
    expect(visibleColumns(book, { shane: true }).flatMap(c => c.items).some(i => i.to === '/shane')).toBe(true);
    expect(visibleColumns(explore, {}).flatMap(c => c.items).some(i => i.to === '/shared')).toBe(false);
    expect(visibleColumns(explore, { shared: true }).flatMap(c => c.items).some(i => i.to === '/shared')).toBe(true);
  });

  it('shows plan locks instead of hiding gated items', () => {
    expect(itemLock('free', '/retrogrades')).toBeNull(); // natal overview remains available; calendar gates inside the guide
    expect(itemLock('free', '/timeline')).toBe('full');
    expect(itemLock('free', '/podcasts')).toBe('creator');
    expect(itemLock('full', '/podcasts')).toBeNull(); // Pro and Cosmic share every feature
    expect(itemLock('creator', '/podcasts')).toBeNull();
    expect(itemLock('free', '/my-readings/topic/big-three')).toBeNull();
    expect(menuPaths.has('/timeline')).toBe(true);
  });

  it('assigns pages to the expected domain', () => {
    expect(domainFor('/transits')).toBe('explore');
    expect(domainFor('/my-readings/topic/timing')).toBe('explore');
    expect(domainFor('/my-readings/topic/love')).toBe('readings');
    expect(domainFor('/planets/venus')).toBe('chart');
    expect(domainFor('/relationships/abc/reading')).toBe('explore');
    expect(domainFor('/other-systems/tarot-birth-cards')).toBe('explore');
    expect(domainFor('/admin')).toBe('account');
    expect(domainFor('/dashboard')).toBe('account');
    // Phone tabs keep a highlighted section on sub-routes that are not menu items.
    expect(domainFor('/astrobook/order')).toBe('book');
    expect(domainFor('/library/some-item')).toBe('book');
    expect(domainFor('/p/abc')).toBe('readings');
    expect(domainFor('/feng-shui/flying-stars')).toBe('explore');
    expect(domainFor('/reading-room')).toBe('learn');
    expect(domainFor('/developer/timeline')).toBe('account');
    expect(domainForMenuGroup('The Natal Chart')).toBe('chart');
    expect(domainForMenuGroup('Library')).toBe('book');
  });

  it('builds breadcrumbs for detail pages only, three levels at most', () => {
    expect(breadcrumbsFor('/planets/venus')).toEqual([{ label: 'Mapping Center', to: '/my-chart' }, { label: 'Planets', to: '/planets' }, { label: 'Venus' }]);
    expect(breadcrumbsFor('/my-readings/topic/core-emotions')?.map(c => c.label)).toEqual(['Astral Bureaus', 'Core themes', 'Emotional World']);
    expect(breadcrumbsFor('/relationships/r1/timeline', { relationship: () => 'Alex' })?.map(c => c.label)).toEqual(['Relationships', 'Alex', 'Timeline']);
    expect(breadcrumbsFor('/other-systems/celtic-tree-calendar')?.at(-1)?.label).toBe('Celtic Tree Calendar');
    expect(breadcrumbsFor('/my-chart')).toBeNull();
    expect(breadcrumbsFor('/planets')).toBeNull();
    for (const p of ['/planets/sun', '/houses/4', '/counselors/oracle/sessions/s1', '/chat/c1', '/p/x', '/workbook/module/m1']) expect(breadcrumbsFor(p)!.length).toBeLessThanOrEqual(3);
  });

  it('gives every member page three different next steps, never the page itself', () => {
    const steps = nextStepsFor('/my-chart', { plan: 'free', hasChart: true, moonSign: 'Scorpio' });
    expect(steps).toHaveLength(3);
    expect(steps[0]).toMatchObject({ label: 'Your Moon in Scorpio', badge: 'For you' });
    for (const path of ['/planets', '/transits', '/podcasts', '/academy', '/relationships', '/my-readings/topic/love']) {
      const s = nextStepsFor(path, { plan: 'full', hasChart: true });
      expect(s).toHaveLength(3);
      expect(s.some(x => x.to === path)).toBe(false);
      expect(new Set(s.map(x => x.to)).size).toBe(3);
    }
    expect(nextStepsFor('/admin', { plan: 'creator', hasChart: true })).toEqual([]);
    expect(nextStepsFor('/chat/abc', { plan: 'creator', hasChart: true })).toEqual([]);
    expect(nextStepsFor('/my-readings', { plan: 'free', hasChart: false })[0].to).toBe('/start');
  });
  it('gives Academy lessons and theme pages a three-level breadcrumb', () => {
    expect(breadcrumbsFor('/academy/houses-101')?.[1]?.to).toBe('/learn#lessons');
    expect(breadcrumbsFor('/themes/core-emotions')).toHaveLength(3);
  });
});

describe('shared editions in the Book menu', () => {
  const book = MEMBER_DOMAINS.find(d => d.id === 'book')!;
  it('a regular member with nothing shared sees no Editions column', () => {
    expect(withSharedEditions(visibleColumns(book, {}), []).some(c => c.title === 'Editions')).toBe(false);
  });
  it('a member April shared her book with gets one link to it, in an Editions column', () => {
    const cols = withSharedEditions(visibleColumns(book, {}), ['april', 'april']);
    const ed = cols.find(c => c.title === 'Editions')!;
    expect(ed.items.map(i => i.to)).toEqual(['/april']);
  });
  it('Shane keeps his own edition and gains the books shared with him', () => {
    const ed = withSharedEditions(visibleColumns(book, { shane: true }), ['april', 'zac']).find(c => c.title === 'Editions')!;
    expect(ed.items.map(i => i.to)).toEqual(['/shane', '/topics', '/april', '/zac']);
  });
  it('shared edition pages light up the Book tab', () => {
    expect(domainFor('/zac/vol-1-ch-2')).toBe('book');
    expect(domainFor('/april')).toBe('book');
  });
});

describe('account menu sections', () => {
  it('groups every account link exactly once, in the fixed order', async () => {
    const { accountSections, ACCOUNT_MENU: menu } = await import('./memberNav');
    const secs = accountSections();
    expect(secs.map(s => s.title)).toEqual(['Your account', 'Plan & orders', 'Make & share', 'Help']);
    expect(secs.flatMap(s => s.links.map(l => l.to)).sort()).toEqual(menu.map(a => a.to).sort());
    expect(secs.find(s => s.title === 'Plan & orders')!.links.map(l => l.to)).toEqual(['/pricing', '/orders']);
  });
});

import { allResultsIndex, searchResultsIndex } from './memberNav';
describe('All results and tools index (11 · 05C)', () => {
  it('lists every menu destination a person may see once, and nothing they may not', () => {
    const member = allResultsIndex({});
    const founder = allResultsIndex({ shane: true, shared: true });
    expect(member.length).toBeGreaterThan(20);
    expect(new Set(member.map(i => i.to)).size).toBe(member.length);
    const founderOnly = MEMBER_DOMAINS.flatMap(d => d.columns.flatMap(c => c.items)).filter(i => i.audience === 'shane' || i.audience === 'shared').map(i => i.to);
    const open = new Set(MEMBER_DOMAINS.flatMap(d => d.columns.flatMap(c => c.items)).filter(i => !i.audience || i.audience === 'all').map(i => i.to));
    for (const to of founderOnly.filter(t => !open.has(t))) { expect(member.some(i => i.to === to), to).toBe(false); expect(founder.some(i => i.to === to), to).toBe(true); }
    for (const i of member) expect(appRoutes.some(r => r === i.to.split('#')[0].split('?')[0] || r.includes(':')), i.to).toBe(true);
  });
  it('search matches names and descriptions, keeps the same permissions, and reports nothing for nonsense', () => {
    const list = allResultsIndex({});
    expect(searchResultsIndex(list, '').length).toBe(list.length);
    expect(searchResultsIndex(list, 'retrograde').some(i => i.to === '/retrogrades')).toBe(true);
    expect(searchResultsIndex(list, '  RETROGRADE ').length).toBe(searchResultsIndex(list, 'retrograde').length);
    expect(searchResultsIndex(list, 'zzzqqq')).toEqual([]);
  });
});
