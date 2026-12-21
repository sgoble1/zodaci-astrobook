import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/useLibrary';
import type { NodeMode } from '@/lib/lunarNodes';
import { DEFAULT_NODE_MODE, cachedNodeMode, isNodeMode, nodeModeKey } from '@/lib/nodePreference';

const store = () => (typeof localStorage === 'undefined' ? null : localStorage);

/**
 * The member's own mean/true node choice for chart display, saved on their profile.
 * It starts on the default, follows the signed-in account (never the previous one), and only changes how
 * these pages draw the node: the saved chart, readings, books and orders are not rewritten.
 */
export type NodeKept = 'account' | 'device' | 'visit';
export function useNodeMode(): { mode: NodeMode; setMode: (m: NodeMode) => void; kept: NodeKept; failed: boolean } {
  const session = useSession();
  const uid = session?.user.id ?? null;
  const [mode, setLocal] = useState<NodeMode>(() => cachedNodeMode(uid, store()));
  const [failed, setFailed] = useState(false);
  // False when the account has no profile row yet (birth details only on this device): the choice then stays on this device.
  const [hasRow, setHasRow] = useState(true);
  const current = useRef(uid);
  useEffect(() => {
    current.current = uid; setFailed(false); setHasRow(true);
    setLocal(cachedNodeMode(uid, store()));
    if (!uid) return;
    void (async () => {
      const { data, error } = await supabase.from('profiles').select('node_mode').eq('id', uid).maybeSingle();
      if (current.current !== uid || error) return;
      setHasRow(!!data);
      if (!isNodeMode(data?.node_mode)) return;
      setLocal(data.node_mode);
      try { store()?.setItem(nodeModeKey(uid), data.node_mode); } catch { /* device storage is optional */ }
    })();
  }, [uid]);
  const setMode = useCallback((next: NodeMode) => {
    if (!isNodeMode(next)) return;
    const before = mode;
    setLocal(next); setFailed(false);
    if (!uid) return;
    void (async () => {
      const { data, error } = await supabase.from('profiles').update({ node_mode: next }).eq('id', uid).select('node_mode').maybeSingle();
      if (current.current !== uid) return;
      // No profile row yet (no birth details saved) is not an error: the choice simply stays on this device.
      if (error) { setLocal(before); setFailed(true); return; }
      setHasRow(!!data);
      try { store()?.setItem(nodeModeKey(uid), next); } catch { /* optional */ }
    })();
  }, [mode, uid]);
  return { mode: mode ?? DEFAULT_NODE_MODE, setMode, kept: !uid ? 'visit' : hasRow ? 'account' : 'device', failed };
}
