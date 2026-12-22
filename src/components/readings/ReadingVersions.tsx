import { useState } from 'react';
import { useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { earlierVersions, versionLabel, type ReadingVersion } from '@/lib/readingExperience';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Earlier finished versions of one of the member's own readings. Read only: a version is never edited, removed or
 * put back from here. The wording of a version is fetched only when the member opens it.
 */
export function ReadingVersions({ ownerId, pageKey, currentUpdatedAt, currentChart }: { ownerId: string; pageKey: string; currentUpdatedAt: string; currentChart: string | null }) {
  const list = useAsyncData(async () => {
    const { data, error } = await supabase.from('reading_versions').select('id,version_no,created_at,chart_snapshot,tone,origin,content_sha256').eq('owner_id', ownerId).eq('page_key', pageKey).order('version_no', { ascending: false }).limit(50);
    if (error) throw error;
    return (data ?? []) as ReadingVersion[];
  }, `${ownerId}|${pageKey}|${currentUpdatedAt}`);
  const [open, setOpen] = useState<{ id: string; content: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const show = async (id: string) => {
    if (open?.id === id) { setOpen(null); return; }
    setBusy(id); setFailed(null);
    const { data, error } = await supabase.from('reading_versions').select('content').eq('id', id).eq('owner_id', ownerId).maybeSingle();
    setBusy(null);
    if (error || !data) { setFailed(id); return; }
    setOpen({ id, content: data.content });
  };
  if (list.isError) return <section aria-label="Earlier versions" className="border-t border-border pt-4 text-sm"><div role="alert" className="space-y-2"><p>Earlier versions of this reading could not be loaded.</p><Button size="sm" variant="outline" onClick={() => void list.refetch()}>Try again</Button></div></section>;
  const earlier = earlierVersions(list.data ?? []);
  if (!earlier.length) return null;
  return <section aria-labelledby="reading-versions" className="space-y-3 border-t border-border pt-4 text-sm">
    <h2 id="reading-versions" className="font-display text-2xl">Earlier versions</h2>
    <p className="text-muted-foreground">Each time this reading was finished, that text was kept. Earlier versions are for reading only; they are never changed.</p>
    <ol className="divide-y divide-border border-y border-border">{earlier.map(v => <li key={v.id} className="py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>{versionLabel(v, currentChart)}</span>
        <Button size="sm" variant="outline" className="min-h-11" aria-expanded={open?.id === v.id} disabled={busy === v.id} onClick={() => void show(v.id)}>{busy === v.id ? 'Opening…' : open?.id === v.id ? 'Close' : 'Read this version'}</Button>
      </div>
      {failed === v.id && <p role="alert" className="mt-2 text-destructive">This version could not be opened. Please try again.</p>}
      {open?.id === v.id && <div className="mt-3 border-l-2 border-border pl-4"><div className="reading-prose"><ReactMarkdown remarkPlugins={[remarkGfm]}>{open.content}</ReactMarkdown></div></div>}
    </li>)}</ol>
  </section>;
}
