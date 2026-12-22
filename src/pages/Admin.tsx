import { AiSpending } from '@/components/admin/AiSpending';
import { AiBudgets } from '@/components/admin/AiBudgets';
import { IntegrationDiagnostics } from '@/components/admin/IntegrationDiagnostics';
import { AiUsageReport } from '@/components/admin/AiUsageReport';
import { BudgetAlertBanner } from '@/components/admin/BudgetAlertBanner';
import { LaunchChecklist } from '@/components/admin/LaunchChecklist';
import { CreditLedger } from '@/components/admin/CreditLedger';
import { confirmAction } from '@/components/common/ConfirmHost';
import { SectionEditor } from '@/components/admin/SectionEditor';
import { RelationshipsAdmin } from '@/components/relationships/RelationshipsAdmin';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { FileUp, Trash2, Save, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useLibrary, useSession, useIsAdmin } from '@/hooks/useLibrary';
import { useDocOverrides, type DocOverride } from '@/hooks/useDocOverrides';
import { AuthGate } from '@/components/common/AuthGate';
import { extractSections, type DocSection } from '@/lib/extract';
import { loadLibraryIndex } from '@/lib/corpus';
import { BUILT_IN_SOURCES, fmtSize } from '@/content/sources';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MemberCharts } from '@/components/admin/MemberCharts';
import { ActivityFeed } from '@/components/admin/ActivityFeed';
import { MarketingPages } from '@/components/admin/MarketingPages';
import { PrintOrders } from '@/components/admin/PrintOrders';
import { DigitalOrders } from '@/components/admin/DigitalOrders';
import { GrowthStats } from '@/components/admin/GrowthStats';
import { GrowthMonthly } from '@/components/admin/GrowthMonthly';
import { RevenueRail } from '@/components/admin/RevenueRail';
import { FounderAudit } from '@/components/admin/FounderAudit';
import { UpgradeFunnel } from '@/components/admin/UpgradeFunnel';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { AuditLog } from '@/components/admin/AuditLog';
import { PlatformSettings } from '@/components/admin/PlatformSettings';
import { NewsletterManager } from '@/components/admin/NewsletterManager';
import { AprilMonitor } from '@/components/admin/AprilMonitor';
import { MemberGrants } from '@/components/admin/MemberGrants';
import { ComicQueue } from '@/components/admin/ComicQueue';
import { StripeOverview } from '@/components/admin/StripeOverview';
import { AccessManager } from '@/components/admin/AccessManager';
import { ShopAdmin } from '@/components/admin/ShopAdmin';
import { AiStudioAdmin } from '@/components/admin/AiStudioAdmin';
import { ADMIN_TAB_GROUPS, resolveAdminTab, type AdminTab } from '@/lib/adminTabs';
import { SharedSpacesPanel } from '@/components/admin/SharedSpacesPanel';
import { ImageLibrary } from '@/components/admin/ImageLibrary';
import { BuildCostCard } from '@/components/admin/BuildCostCard';

export default function Admin() {
  const session = useSession();
  const isAdmin = useIsAdmin(session);
  const [roleChecked, setRoleChecked] = useState<boolean | null>(null);
  // Read the stored session directly: on a fresh load the session hook starts empty, which used to bounce admins to the dashboard.
  useEffect(() => {
    let on = true; setRoleChecked(null);
    void supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      if (!s) { if (on) setRoleChecked(false); return; }
      const { data } = await supabase.rpc('has_role', { _user_id: s.user.id, _role: 'admin' });
      if (on) setRoleChecked(data === true);
    });
    return () => { on = false; };
  }, [session?.user.id]);
  const [params, setParams] = useSearchParams();
  const tab = resolveAdminTab(params.get('tab'), isAdmin);
  const go = (t: AdminTab, extra: Record<string, string> = {}) => setParams({ tab: t, ...extra }, { replace: false });
  const groups = useMemo(() => ADMIN_TAB_GROUPS.map(g => ({ ...g, tabs: g.tabs.filter(t => !t.adminOnly || isAdmin) })).filter(g => g.tabs.length), [isAdmin]);
  useEffect(() => { document.getElementById(`admin-tab-${tab}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [tab]);
  // The admin dashboard is for admins only; April, Zac and members never see it.
  if (roleChecked === null) return <p role="status" className="text-muted-foreground">Checking access…</p>;
  if (!roleChecked) return <Navigate to="/dashboard" replace />;
  return (
    // Admin tools name April and Shane exactly; the public "you" wording never applies here.
    <div className="space-y-8" data-keep-wording>
      <header className="space-y-3">
        <div className="font-label text-sm tracking-[0.16em] text-accent flex items-center gap-1.5"><ShieldCheck aria-hidden className="w-3.5 h-3.5" />{isAdmin ? 'Founder Command · Admin' : 'Workspace'}</div>
        <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="hero-headline !text-[clamp(2rem,1.4rem+2.4vw,3.2rem)]">{isAdmin ? 'Admin Dashboard' : 'My Workspace'}</h1>{isAdmin && <p className="font-script text-2xl text-primary">Every switch in the observatory, in one room.</p>}</div>{isAdmin && <div className="flex flex-wrap items-center gap-2"><Button asChild variant="outline" size="sm"><Link to="/developer">Developer dashboard</Link></Button><AdminSearch onOpen={go} /></div>}</div>
        <p className="text-muted-foreground max-w-2xl">{isAdmin ? 'Run Zodaci from one place: content, orders and payments, members, and platform settings. Every admin change is written to the audit log.' : 'Your saved documents and relationships. Built-in source books remain unchanged.'}</p>
        {isAdmin && <div className="flex flex-wrap items-center gap-3"><Button asChild variant="outline"><Link to="/orders?all=1">Book order management</Link></Button><Button asChild variant="outline"><Link to="/dispatch">Dispatch books</Link></Button><Button asChild variant="outline"><Link to="/brand-launch">Brand launch & email list</Link></Button></div>}
        {isAdmin && <p className="text-sm text-muted-foreground max-w-2xl">Switch to April's or Zac's edition from your account menu (top right) — it is the one place for changing views.</p>}
      </header>
      <AuthGate what="open your workspace">{() => (
        <div className={isAdmin ? 'grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start' : 'space-y-6'}>
          <aside className={isAdmin ? 'space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1' : ''}>
          {isAdmin && <RevenueRail onOpen={t => go(t)} />}
          <nav aria-label="Admin sections" className="pb-2">
            <div className={`grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-1 lg:gap-y-3' : 'xl:grid-cols-3'}`}>
              {groups.map(g => (
                <Fragment key={g.label}>
                  <div role="group" aria-label={g.label} className="vellum flex flex-wrap content-start items-center gap-1 p-3">
                  <span className="w-full px-2 pb-2 font-label text-sm tracking-[0.14em] text-primary">{g.label}</span>
                  {g.tabs.map(t => <Button key={t.id} id={`admin-tab-${t.id}`} size="sm" variant={tab === t.id ? 'secondary' : 'ghost'} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</Button>)}
                  </div>
                </Fragment>
              ))}
            </div>
          </nav>
          </aside>
          <div className="min-w-0 space-y-6">
          {isAdmin && tab === 'upload' && <UploadPanel userId={session?.user.id ?? ''} />}
          {tab === 'sections' && <SectionsPanel ownerId={isAdmin ? null : session?.user.id ?? ''} />}
          {tab === 'relationships' && <RelationshipsAdmin userId={session?.user.id ?? ''} />}
          {isAdmin && <>
            <BudgetAlertBanner />
            {tab === 'index' && <IndexPanel />}
            {tab === 'marketing' && <MarketingPages />}
            {tab === 'growth' && <div className="space-y-8"><GrowthStats /><GrowthMonthly /><UpgradeFunnel /></div>}
            {tab === 'activity' && <ActivityFeed />}
            {tab === 'charts' && <MemberCharts />}
            {tab === 'orders' && <div className="space-y-8"><PrintOrders /><DigitalOrders /></div>}
            {tab === 'shop' && <ShopAdmin />}
            {tab === 'studio' && <AiStudioAdmin />}
            {tab === 'comic' && <ComicQueue />}
            {tab === 'stripe' && <StripeOverview />}
            {tab === 'newsletter' && <NewsletterManager />}
            {tab === 'april' && <AprilMonitor />}
            {tab === 'credits' && <div className="space-y-10"><MemberGrants initialMember={params.get('member')} /><CreditLedger /></div>}
            {tab === 'audit' && <AuditLog />}
            {tab === 'settings' && <PlatformSettings />}
            {tab === 'launch' && <div className="space-y-10"><LaunchChecklist /><IntegrationDiagnostics /></div>}
            {tab === 'access' && <AccessManager />}
            {tab === 'shared' && <SharedSpacesPanel />}
            {tab === 'images' && <ImageLibrary />}
            {tab === 'ai' && <div className="space-y-8"><AiSpending /><AiUsageReport /><AiBudgets /></div>}
            {tab === 'costs' && <BuildCostCard editable />}
            {tab === 'founders' && <FounderAudit />}
          </>}
          </div>
        </div>
      )}</AuthGate>
    </div>
  );
}

function UploadPanel({ userId }: { userId: string }) {
  const { upload } = useLibrary('masterbook');
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState(''); const [category, setCategory] = useState(''); const [description, setDescription] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const submit = async () => {
    if (!file) return;
    try {
      setBusy('Reading the document…');
      const sections = await extractSections(file);
      setBusy(`Saving ${sections.length} sections…`);
      await upload(file, { title: title || file.name.replace(/\.[^.]+$/, ''), category: category || 'My uploads', description, sections }, userId);
      toast.success(`Added with ${sections.length} sections — edit them under “Edit sections”`);
      setFile(null); setTitle(''); setCategory(''); setDescription('');
    } catch (e) { toast.error((e as Error).message || 'Upload failed'); }
    setBusy(null);
  };
  return (
    <div className="parchment deckle p-5 space-y-3 max-w-2xl">
      <Input type="file" accept=".pdf,.xlsx,.xls,.csv,.ods,.tsv,.txt,.md" onChange={e => { const f = e.target.files?.[0] ?? null; setFile(f); if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, '')); }} />
      <div className="grid sm:grid-cols-2 gap-3"><Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} /><Input placeholder="Group (e.g. Transit notes)" value={category} onChange={e => setCategory(e.target.value)} /></div>
      <Textarea placeholder="Short description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
      <Button onClick={submit} disabled={!file || !!busy}><FileUp className="w-4 h-4 mr-2" />{busy ?? 'Upload & split into sections'}</Button>
      <p className="text-xs text-muted-foreground">The document appears in the Masterbook, the Document Index, ⌘K search and Ask the Sources.</p>
    </div>
  );
}

function SectionsPanel({ ownerId }: { ownerId: string | null }) {
  const lib = useLibrary('masterbook');
  const { loading, remove, reload } = lib;
  const items = ownerId ? lib.items.filter(i => i.owner_id === ownerId) : lib.items;
  const [openId, setOpenId] = useState<string | null>(null);
  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!items.length) return <p className="text-sm text-muted-foreground">{ownerId ? 'No saved documents yet.' : 'No uploaded documents yet. Built-in source documents are fixed; manage their labels under Document Index.'}</p>;
  return (
    <div className="space-y-3">
      {items.map(it => openId === it.id ? <SectionEditor key={it.id} item={it} onDone={() => { setOpenId(null); reload(); }} /> : (
        <div key={it.id} className="parchment p-4 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-0"><div className="font-display text-lg">{it.title}</div><div className="text-xs text-muted-foreground">{it.category} · {it.file_name} · {fmtSize(it.size_bytes)} · {((it.sections as DocSection[] | null) ?? []).length} sections</div></div>
          <Link to={`/masterbook/u/${it.id}`} className="text-xs underline">View</Link>
          <Button size="sm" variant="outline" onClick={() => setOpenId(it.id)}>Edit</Button>
          <Button size="sm" variant="ghost" className="text-destructive" aria-label={`Delete ${it.title}`} onClick={async () => { if (await confirmAction(`Delete “${it.title}”?`, 'Delete')) { try { await remove(it); toast.success('Deleted'); } catch (e) { toast.error((e as Error).message); } } }}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ))}
    </div>
  );
}

function IndexPanel() {
  const { map, save } = useDocOverrides();
  const uploads = useLibrary('masterbook');
  const [builtIn, setBuiltIn] = useState<{ key: string; title: string; kind: string }[] | null>(null);
  const [locked, setLocked] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<Record<string, DocOverride>>({});
  useEffect(() => {
    let live = true;
    const mb = BUILT_IN_SOURCES.find(s => /Masterbook/.test(s.fileName));
    const head = { key: 'masterbook', title: mb?.title ?? 'Masterbook', kind: 'Built-in' };
    setLocked(false);
    loadLibraryIndex().then(ix => {
      if (live) setBuiltIn([head, ...ix.map(d => ({ key: 'lib:' + d.id, title: BUILT_IN_SOURCES.find(s => s.fileName === d.fileName)?.title ?? d.fileName, kind: 'Built-in' }))]);
    }).catch(() => { if (live) { setBuiltIn([head]); setLocked(true); } });
    return () => { live = false; };
  }, [attempt]);
  useEffect(() => {
    const retry = () => setAttempt(a => a + 1);
    window.addEventListener('private-content-unlocked', retry);
    return () => window.removeEventListener('private-content-unlocked', retry);
  }, []);
  const docs = useMemo(() => [...(builtIn ?? []), ...uploads.items.map(u => ({ key: 'up:' + u.id, title: u.title, kind: 'Upload' }))], [builtIn, uploads.items]);
  const get = (k: string): DocOverride => draft[k] ?? map[k] ?? { doc_key: k, title: null, note: null, hidden: false, sort_order: null };
  const upd = (k: string, p: Partial<DocOverride>) => setDraft(d => ({ ...d, [k]: { ...get(k), ...p } }));
  const commit = async (k: string) => { try { await save(get(k)); setDraft(d => { const n = { ...d }; delete n[k]; return n; }); toast.success('Saved'); } catch (e) { toast.error((e as Error).message); } };
  if (!builtIn) return <div role="status" aria-label="Loading the document list" className="h-32 animate-pulse rounded bg-muted" />;
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">Rename a document, add a short note under its title, set its position (lower numbers first) or hide it from the <Link to="/masterbook/index" className="underline">Document Index</Link>.</p>
      {locked && <p role="status" className="parchment p-3 text-sm">The built-in source books stay locked until the private library is unlocked in this browser. <Link to="/read" className="underline">Unlock the library</Link>, then <button type="button" className="underline" onClick={() => setAttempt(a => a + 1)}>reload this list</button>. Uploaded documents are listed below either way.</p>}
      {docs.map(d => { const o = get(d.key); return (
        <div key={d.key} className={`parchment p-3 grid md:grid-cols-[1fr_1fr_90px_auto_auto] gap-2 items-center ${o.hidden ? 'opacity-60' : ''}`}>
          <Input value={o.title ?? ''} placeholder={d.title} onChange={e => upd(d.key, { title: e.target.value || null })} />
          <Input value={o.note ?? ''} placeholder="Note shown under the title" onChange={e => upd(d.key, { note: e.target.value || null })} />
          <Input type="number" value={o.sort_order ?? ''} placeholder="Order" onChange={e => upd(d.key, { sort_order: e.target.value === '' ? null : +e.target.value })} />
          <Button size="sm" variant="ghost" onClick={() => upd(d.key, { hidden: !o.hidden })} title={o.hidden ? 'Hidden' : 'Visible'}>{o.hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
          <Button size="sm" onClick={() => commit(d.key)} disabled={!draft[d.key]}><Save className="w-4 h-4" /></Button>
          <div className="md:col-span-5 text-[11px] text-muted-foreground">{d.kind} · {d.title}</div>
        </div>
      ); })}
    </div>
  );
}
