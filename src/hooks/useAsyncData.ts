import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data for a view with loading and error states and a reload. `key` names what the loader depends on (for example
 * an owner and a chapter); a slower earlier request never overwrites a newer one.
 */
export function useAsyncData<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<{ data: T | null; isLoading: boolean; isError: boolean }>({ data: null, isLoading: true, isError: false });
  const turn = useRef(0);
  const loader = useRef(load); loader.current = load;
  const refetch = useCallback(async () => {
    const mine = ++turn.current;
    setState(s => ({ ...s, isLoading: true, isError: false }));
    try { const data = await loader.current(); if (mine === turn.current) setState({ data, isLoading: false, isError: false }); }
    catch { if (mine === turn.current) setState({ data: null, isLoading: false, isError: true }); }
  }, []);
  useEffect(() => { setState({ data: null, isLoading: true, isError: false }); void refetch(); }, [refetch, key]);
  return { ...state, refetch };
}

/** One write at a time with pending and error states. */
export function useAsyncAction(run: () => Promise<void>, onSuccess?: () => void) {
  const [state, setState] = useState({ isPending: false, isError: false });
  const mutate = async () => {
    if (state.isPending) return;
    setState({ isPending: true, isError: false });
    try { await run(); setState({ isPending: false, isError: false }); onSuccess?.(); }
    catch { setState({ isPending: false, isError: true }); }
  };
  return { ...state, mutate };
}
