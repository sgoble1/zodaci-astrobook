import { useEffect, useState } from 'react';
import { confirmAction } from '@/components/common/ConfirmHost';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { NavigatedProse } from '@/components/readings/NavigatedProse';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/useLibrary';
import { CUSTOM_PAGES_CHANGED, type CustomPage } from '@/hooks/useCustomPages';
import { MENU_SECTIONS } from '@/components/layout/AppShell';
import { LoadError } from '@/components/common/LoadError';
import { Button } from '@/components/ui/button';
import { sha256Hex } from '@/lib/documentCompare';
import { matchRecord, writtenLine, type WrittenRecord } from '@/lib/writtenRecord';
import { useMyBirth, toChartInput } from '@/lib/myBirth';
import { chartSnapshotId } from '@/lib/chartFacts';
import { viewingSharedEdition } from '@/hooks/useAprilSpace';

export default function CustomPageView() {
  const { id } = useParams();
  const location = useLocation();
  const user = useSession()?.user;
  const navigate = useNavigate();
  const [page, setPage] = useState<CustomPage | null | undefined>(undefined);
  const [loadFailed, setLoadFailed] = useState(false);
  const load = () => {
    setPage(undefined); setLoadFailed(false);
    supabase.from('custom_pages').select('*').eq('id', id!).maybeSingle().then(({ data, error }) => {
      if (error) { setLoadFailed(true); return; }
      setPage((data as CustomPage) ?? null);
    });
  };
  useEffect(load, [id]);
  // Where this page came from: the owner's fingerprint-only writing record, matched against the text as it is now.
  const birth = useMyBirth();
  const [origin, setOrigin] = useState<string | null>(null);
  const ownerId = page && user && page.owner_id === user.id ? user.id : null;
  const text = page?.status === 'ready' ? page.content : '';
  useEffect(() => {
    let live = true; setOrigin(null);
    if (!ownerId || !text) return;
    void (async () => {
      try {
        const sha = await sha256Hex(text);
        const { data, error } = await supabase.from('written_text_records').select('content_sha256,chart_snapshot,library_revision,model,created_at').eq('owner_id', ownerId).eq('content_sha256', sha).order('created_at', { ascending: false }).limit(5);
        if (error || !live) return;
        let chart: string | null = null; try { chart = birth && !viewingSharedEdition() ? chartSnapshotId(toChartInput(birth)) : null; } catch { chart = null; }
        setOrigin(writtenLine(matchRecord(sha, (data ?? []) as WrittenRecord[]), chart));
      } catch { /* the page itself is unaffected */ }
    })();
    return () => { live = false; };
  }, [ownerId, text, birth]);

  if (loadFailed) return <LoadError what="this page" onRetry={load} />;
  if (page === undefined) return <p className="text-muted-foreground" role="status">Loading…</p>;
  if (!page) return <p>This page was not found, or you need to sign in. <Link className="underline" to="/create">Create a page</Link></p>;

  const move = async (menu_group: string) => {
    const { error } = await supabase.from('custom_pages').update({ menu_group }).eq('id', page.id);
    if (error) return toast.error(error.message);
    setPage({ ...page, menu_group }); window.dispatchEvent(new Event(CUSTOM_PAGES_CHANGED)); toast.success(`Moved to ${menu_group}`);
  };
  const remove = async () => {
    if (!(await confirmAction(`Delete “${page.title}”? This can’t be undone.`, 'Delete page'))) return;
    const { error } = await supabase.from('custom_pages').delete().eq('id', page.id);
    if (error) return toast.error(error.message);
    window.dispatchEvent(new Event(CUSTOM_PAGES_CHANGED)); navigate('/create');
  };

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="inline-block rounded px-2 py-0.5 font-smallcaps text-xs bg-created/25 text-foreground">Created page · {page.menu_group}</div>
        <h1 className="text-4xl sm:text-5xl">{page.title}</h1>
        {page.brief && <p className="max-w-2xl text-sm text-muted-foreground">{page.brief}</p>}
      </header>
      {page.status === 'ready' ? <NavigatedProse content={page.content} path={location.pathname} title={page.title} />
        : <p className="parchment p-4">{page.status === 'failed' ? 'This page could not be written. Delete it and try again.' : 'This page is still being written…'}</p>}
      {origin && <p className="text-xs text-muted-foreground" role="note">{origin}</p>}
      {user && (
        <footer className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <label htmlFor="move-group" className="text-sm">Menu location</label>
          <select id="move-group" value={page.menu_group} onChange={e => move(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            {MENU_SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <Button variant="outline" onClick={remove}>Delete page</Button>
        </footer>
      )}
    </article>
  );
}
