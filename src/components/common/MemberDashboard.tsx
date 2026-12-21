import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookOpen, Compass, Orbit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeArt } from '@/components/common/ThemeArt';
import { LoadError } from '@/components/common/LoadError';
import { useSession } from '@/hooks/useLibrary';
import { usePlan } from '@/hooks/usePlan';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useMyBirth, toChartInput } from '@/lib/myBirth';
import { useMyCharacter, characterOrDefault } from '@/lib/memberCharacter';
import { computeChart, fmtLon } from '@/lib/astro';
import { SYSTEM_READINGS, loadMyTopicReadings, type TopicRow } from '@/lib/topicReadings';
import { readingStaleness, readingVisitKey, type ReadingVisit } from '@/lib/readingExperience';
import { chartSnapshotId } from '@/lib/chartFacts';
import { viewingSharedEdition } from '@/hooks/useAprilSpace';
import { SharedChatFeed } from '@/components/shared/SharedChatFeed';
import { supabase } from '@/integrations/supabase/client';
import { CreditBalance } from '@/components/common/CreditBalance';
import { CurrentChapterPanel } from '@/components/observatory/CurrentChapterPanel';
import { DashboardMosaic } from '@/components/observatory/DashboardMosaic';
import { WhatsNew } from '@/components/common/WhatsNew';
import { MyFounderNews } from '@/components/common/FounderNews';
import { useRecentReading } from '@/hooks/useReadingProgress';
import { ProgressCard } from '@/components/readings/ContinueReading';
import { SignRecommendations } from '@/components/store/SignRecommendations';
import { ChartWheelIcon, TelevisionIcon, LibraryIcon, StorefrontIcon, RingsIcon } from '@/components/icons/RetroIcons';

type OrderSummary = { id: string; status: string; edition: string; format: string };

export function MemberDashboard() {
  const birth = useMyBirth();
  const me = characterOrDefault(useMyCharacter());
  const session = useSession();
  const access = usePlan();
  const bookmarks = useBookmarks();
  const recent = useRecentReading(3);
  const [readings, setReadings] = useState<TopicRow[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [visit, setVisit] = useState<ReadingVisit | null>(null);
  const [birthSavedAt, setBirthSavedAt] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!session) return;
    let alive = true;
    setLoading(true); setError(false);
    try { setVisit(JSON.parse(localStorage.getItem(readingVisitKey(session.user.id)) ?? 'null')); } catch { setVisit(null); }
    void supabase.from('profiles').select('onboarded_at').eq('id', session.user.id).maybeSingle().then(({ data }) => { if (alive) setBirthSavedAt(data?.onboarded_at ?? null); });
    void Promise.all([loadMyTopicReadings(), supabase.from('book_orders').select('id,status,edition,format').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(3)]).then(([rows, result]) => {
      if (!alive) return;
      if (result.error) throw result.error;
      setReadings(rows.filter(r => ['ready', 'preview'].includes(r.status))); setOrders(result.data ?? []);
    }).catch(() => { if (alive) setError(true); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [session?.user.id, retry]);
  const chart = useMemo(() => { if (!birth) return null; try { return computeChart(toChartInput(birth)); } catch { return null; } }, [birth]);
  const placements = chart ? [['Sun', chart.bodies.find(b => b.key === 'sun')?.sign], ['Moon', chart.bodies.find(b => b.key === 'moon')?.sign], ['Rising', birth?.time && chart.asc !== null ? fmtLon(chart.asc).sign : 'Time unknown']] : [];
  if (birth === undefined || access.loading) return <DashboardSkeleton />;
  const destination = !birth ? '/start' : visit?.path.startsWith('/my-readings/topic/') ? `${visit.path}${visit.section ? `#${visit.section}` : ''}` : '/my-readings/topic/big-three';
  return <article className="space-y-12">
    <p className="-mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><span className="font-label tracking-[0.14em] text-primary">Your character</span><span className="text-foreground">{me.name}</span><span aria-hidden>·</span><Link to="/characters" className="underline">{me.chosen ? 'Change' : 'Choose yours'}</Link></p>
    <DashboardMosaic chart={chart} name={birth?.name} hasTime={Boolean(birth?.time)} primary={{ to: destination, label: birth ? 'Continue reading' : 'Set up my chart' }} secondary={{ to: '/my-chart', label: 'My chart' }} onAir={{ cta: { to: '#broadcast-studio', label: 'Tune in' } }} press={{ book: { to: '/my-astrobook', label: 'My AstroBook' }, comic: { to: '/astrocomic', label: 'AstroComic' } }} destinations={[
      { to: '/my-chart', title: 'My chart', text: '', cta: 'Open', icon: ChartWheelIcon },
      { to: '#broadcast-studio', title: 'Broadcast Studio', text: '', cta: 'Open', icon: TelevisionIcon },
      { to: '/my-readings', title: 'Reading shelf', text: '', cta: 'Open', icon: LibraryIcon },
      { to: '/relationships', title: 'Relationships', text: '', cta: 'Open', icon: RingsIcon },
      { to: '/store', title: 'Gift shop', text: '', cta: 'Open', icon: StorefrontIcon },
    ]} />
    {chart && <div id="broadcast-studio" className="scroll-mt-24"><CurrentChapterPanel chart={chart} name={birth?.name} /></div>}
    <CreditBalance />
    {recent.rows && recent.rows.length > 0 && <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">Recently read</h2><Button asChild variant="ghost"><Link to="/reading-history">Reading history</Link></Button></div><ul className="grid gap-4 md:grid-cols-3">{recent.rows.map(row => <li key={row.path}><ProgressCard row={row} className="h-full" /></li>)}</ul></section>}
    <section className="grid items-center gap-6 sm:grid-cols-[7rem_minmax(0,1fr)]"><ThemeArt label={visit?.title ?? 'Your Big Three'} className="h-28 w-28" /><div className="space-y-4"><p className="font-label text-xs tracking-[0.16em] text-primary">{!birth ? 'Begin here' : visit ? 'Continue reading' : 'Your chart is ready'}</p><h2>{!birth ? 'Meet your sky' : visit?.title ?? 'Your Big Three'}</h2>{!birth ? <p className="text-muted-foreground">Your birth date, time and place create your personal chart.</p> : visit ? <p className="text-muted-foreground">Return to your saved place.</p> : <p className="text-muted-foreground">Sun, Moon and Rising: a starting point for your personal readings.</p>}<Button asChild><Link to={destination}>{!birth ? 'Create my chart' : visit ? 'Continue reading' : 'Open my first reading'}<ArrowRight className="h-4 w-4" /></Link></Button></div></section>
    {chart && <section className="border-y border-border py-6"><div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-2xl">Chart snapshot</h2><Button asChild variant="ghost"><Link to="/my-chart"><Orbit className="h-4 w-4" />My Chart</Link></Button></div><dl className="grid gap-4 sm:grid-cols-3">{placements.map(([label, value]) => <div key={label} className="border-l-2 border-primary pl-4"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-display text-2xl">{value}</dd></div>)}</dl>{!birth?.time && <p className="mt-4 text-sm text-muted-foreground">Birth time is unknown. Rising sign and houses are not shown.</p>}</section>}
    {loading ? <p role="status" className="text-muted-foreground">Loading your saved items…</p> : error ? <LoadError what="your dashboard" onRetry={() => setRetry(n => n + 1)} /> : <>
    <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">Your reading shelf</h2><Button asChild variant="ghost"><Link to="/my-readings">All readings<ArrowRight className="h-4 w-4" /></Link></Button></div>{readings.length ? <ul className="divide-y divide-border">{readings.slice(0, 4).map(row => <li key={row.id}><Link to={SYSTEM_READINGS.find(t => `topic-${t.slug}` === row.page_key)?.route ?? `/my-readings/topic/${row.page_key.replace('topic-', '')}`} className="flex min-h-14 items-center justify-between gap-3 py-3"><span>{row.title}{row.status !== 'preview' && readingStaleness(row, birthSavedAt, birth && !viewingSharedEdition() ? chartSnapshotId(toChartInput(birth)) : null) === 'older' && <span className="ml-2 rounded-sm border border-accent px-1.5 py-0.5 text-xs">Written for earlier birth details</span>}</span><span className="shrink-0 text-xs text-muted-foreground">{row.status === 'preview' ? 'First-section preview' : 'Saved'} →</span></Link></li>)}</ul> : <p className="text-muted-foreground">Your saved readings will appear here.</p>}{access.plan === 'free' && <p className="text-sm text-muted-foreground">Two full readings and core-theme first sections are included. <Link className="text-primary underline" to="/pricing">See Pro</Link></p>}</section>
    {chart && <SignRecommendations chart={chart} timed={Boolean(birth?.time)} />}
    {bookmarks.items.length > 0 && <section className="space-y-4"><h2 className="text-2xl">Saved places</h2><ul className="divide-y divide-border">{bookmarks.items.slice(0, 4).map(item => <li key={item.id} className="py-3"><Link to={item.path} className="flex items-center gap-3"><Bookmark className="h-4 w-4 text-primary" />{item.title}</Link>{item.note && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{item.note}</p>}</li>)}</ul></section>}
    {orders.length > 0 && <section className="space-y-4"><h2 className="text-2xl">Your AstroBooks</h2><ul className="divide-y divide-border">{orders.map(order => <li key={order.id}><Link to={`/orders?order=${order.id}`} className="flex items-center justify-between gap-4 py-4"><span className="capitalize">{order.edition} · {order.format === 'digital' ? 'Digital PDF' : 'Printed book'}</span><span className="text-sm capitalize text-muted-foreground">{order.status.replace(/_/g, ' ')} →</span></Link></li>)}</ul></section>}
    </>}
    <MyFounderNews fallback={<WhatsNew />} />
    <section aria-labelledby="account-links" className="space-y-4 border-t border-border pt-6"><h2 id="account-links" className="text-2xl">Your account</h2><ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[['/start', 'Birth details', birth ? 'Saved · edit date, time or place' : 'Not added yet'], ['/personal-context', 'Personal context', 'Private examples you choose to share'], ['/orders', 'My book orders', orders.length ? `${orders.length} recent` : 'Downloads and tracking'], ['/referrals', 'Invite a friend', 'Share Zodaci'], ['/pricing', 'Plans & Pricing', access.plan === 'free' ? 'Free plan · see Pro' : 'Manage your plan'], ['/instructions', 'Instructions & Help', 'Where everything lives']].map(([to, label, note]) => <li key={to}><Link to={to} className="obs-paper flex min-h-14 flex-col justify-center px-4 py-2 transition-colors duration-500 hover:border-[hsl(var(--brass)/0.7)]"><span>{label}</span><span className="text-xs text-muted-foreground">{note}</span></Link></li>)}</ul></section>
    <section className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"><h2 className="text-2xl">Explore next</h2><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/explore"><Compass className="h-4 w-4" />Explore</Link></Button><Button asChild variant="outline"><Link to="/my-astrobook"><BookOpen className="h-4 w-4" />My Library</Link></Button><Button asChild variant="outline"><Link to="/books">AstroBook</Link></Button>{access.plan !== 'free' && <Button asChild variant="outline"><Link to="/creator">Cosmic Studio</Link></Button>}</div></section>
    <SharedChatFeed />
  </article>;
}
/** Holds the mosaic's shape while the account loads, so the page doesn't jump when it arrives. */
export function DashboardSkeleton() {
  return <div role="status" aria-label="Opening your dashboard" className="space-y-6">
    <div className="grid gap-4 md:grid-cols-[2fr_1fr]"><div className="obs-panel aspect-[16/10] animate-pulse" /><div className="hidden obs-panel animate-pulse md:block" /></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{Array.from({ length: 5 }, (_, i) => <div key={i} className="obs-panel h-24 animate-pulse" />)}</div>
    <span className="sr-only">Opening your dashboard…</span>
  </div>;
}
