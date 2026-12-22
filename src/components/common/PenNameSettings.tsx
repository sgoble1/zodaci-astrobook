import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { penNameProblem } from '@/lib/penName';

export type PenName = { name: string | null; enabled: boolean };
/** Loads the signed-in member's own pen-name setting. Null while loading or when it cannot be read. */
export async function loadPenName(userId: string): Promise<PenName | null> {
  const { data, error } = await supabase.from('profiles').select('pen_name,pen_name_enabled').eq('id', userId).maybeSingle();
  if (error) return null;
  return { name: data?.pen_name ?? null, enabled: !!data?.pen_name_enabled };
}

/**
 * Optional pen name for public discussions. Off by default and private until switched on. It replaces the display
 * name on new posts and replies only; it never shows birth details or chart placements, and earlier posts keep the
 * name they were published with.
 */
export function PenNameSettings({ userId, value, onChange }: { userId: string; value: PenName | null; onChange: (v: PenName) => void }) {
  const [name, setName] = useState(''); const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [saved, setSaved] = useState(false);
  useEffect(() => { setName(value?.name ?? ''); setOn(!!value?.enabled); }, [value]);
  if (!value) return null;
  const trimmed = name.trim();
  const problem = trimmed ? penNameProblem(trimmed) : on ? 'Enter a pen name before switching it on.' : null;
  const dirty = trimmed !== (value.name ?? '') || on !== value.enabled;
  const save = async () => {
    if (problem || busy) return;
    setBusy(true); setError(''); setSaved(false);
    const next = { pen_name: trimmed || null, pen_name_enabled: on && !!trimmed };
    const { error: e } = await supabase.from('profiles').update(next).eq('id', userId);
    setBusy(false);
    if (e) { setError(e.code === '23505' ? 'That pen name is already taken. Please choose another.' : 'Your pen name could not be saved. Please try again.'); return; }
    onChange({ name: next.pen_name, enabled: next.pen_name_enabled }); setSaved(true);
  };
  return <details className="border-y border-border py-3 text-sm">
    <summary className="min-h-11 cursor-pointer content-center font-medium">Pen name {value.enabled && value.name ? `· posting as ${value.name}` : '· off'}</summary>
    <form className="mt-3 space-y-3" onSubmit={e => { e.preventDefault(); void save(); }}>
      <p className="text-muted-foreground">A pen name signs your new posts and replies instead of a typed name. It is off until you switch it on, and it never shows your birth details or chart. Earlier posts keep the name they were published with.</p>
      <div><Label htmlFor="pen-name">Pen name</Label><Input id="pen-name" value={name} maxLength={30} autoComplete="off" aria-invalid={!!problem} aria-describedby={problem ? 'pen-name-problem' : undefined} onChange={e => { setName(e.target.value); setSaved(false); }} />{problem && <p id="pen-name-problem" role="alert" className="mt-1 text-destructive">{problem}</p>}</div>
      <div className="flex min-h-11 items-center gap-3"><Switch id="pen-name-on" checked={on} onCheckedChange={v => { setOn(v); setSaved(false); }} /><Label htmlFor="pen-name-on">Sign my new posts with this pen name</Label></div>
      <div className="flex flex-wrap items-center gap-3"><Button type="submit" size="sm" className="min-h-11" disabled={busy || !dirty || !!problem}>{busy ? 'Saving…' : 'Save pen name'}</Button>{saved && <p role="status">Saved.</p>}{error && <p role="alert" className="text-destructive">{error}</p>}</div>
    </form>
  </details>;
}
