import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/useLibrary';
import { completedLessons, lessonPath } from '@/lib/lessonProgress';

/**
 * The signed-in member's finished Academy lessons, kept with their reading history (owner-only rows). Signed out,
 * nothing is saved and the list is empty. The set is dropped whenever the account changes.
 */
export function useLessonProgress() {
  const uid = useSession()?.user.id;
  const [done, setDone] = useState<Set<string> | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    if (!uid) { setDone(null); setError(false); return; }
    const { data, error: e } = await supabase.from('reading_progress').select('path, progress').eq('owner_id', uid).like('path', '/academy/%').limit(500);
    const now = await supabase.auth.getSession();
    if (now.data.session?.user.id !== uid) return;
    setError(!!e); setDone(e ? null : completedLessons(data ?? []));
  }, [uid]);
  useEffect(() => { setDone(null); void load(); }, [load]);

  /** Marks one lesson finished, or clears it again. Returns false when the save did not go through. */
  const mark = useCallback(async (slug: string, title: string, complete: boolean) => {
    if (!uid) return false;
    const path = lessonPath(slug);
    const r = complete
      ? await supabase.from('reading_progress').upsert({ owner_id: uid, path, title: `Lesson: ${title}`.slice(0, 300), progress: 100, last_read_at: new Date().toISOString() }, { onConflict: 'owner_id,path' })
      : await supabase.from('reading_progress').delete().eq('owner_id', uid).eq('path', path);
    if (r.error) return false;
    setDone(old => { const next = new Set(old ?? []); if (complete) next.add(slug); else next.delete(slug); return next; });
    return true;
  }, [uid]);
  return { done, error, signedIn: !!uid, mark, retry: load };
}
