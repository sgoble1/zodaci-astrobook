import { useEffect, useMemo, useState } from 'react';
import type { ChartResult } from '@/lib/astro';
import { supabase } from '@/integrations/supabase/client';
import { useAsyncAction, useAsyncData } from '@/hooks/useAsyncData';
import { cleanKinds, toIcs, WATCH_DAYS, WATCH_KINDS, WATCH_NOTE, watchEvents, type WatchKind } from '@/lib/skyWatch';
import { deliverFile } from '@/lib/deliverFile';
import { Button } from '@/components/ui/button';

const KIND_LABEL: Record<WatchKind, string> = { 'new-moon': 'New Moon', 'full-moon': 'Full Moon', ingress: 'Sign change', station: 'Station', personal: 'Your chart' };
const dayLabel = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
/**
 * A private list of calculated sky dates the member chooses to follow, with a calendar file made on their device.
 * The choices are saved to their account; the dates are recalculated here each time. No reminders are sent.
 */
export function SkyWatchlist({ ownerId, chart, now, timed }: { ownerId: string; chart: ChartResult; now: Date; timed: boolean }) {
  const saved = useAsyncData(async () => {
    const { data, error } = await supabase.from('sky_watchlists').select('kinds').eq('owner_id', ownerId).maybeSingle();
    if (error) throw error;
    return cleanKinds(data?.kinds);
  }, `sky-watch|${ownerId}`);
  const [kinds, setKinds] = useState<WatchKind[]>([]);
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (saved.data && !dirty) setKinds(saved.data); }, [saved.data, dirty]);
  const events = useMemo(() => { try { return watchEvents(kinds, chart, now, WATCH_DAYS); } catch { return null; } }, [kinds, chart, now]);
  const save = useAsyncAction(async () => {
    const { error } = await supabase.from('sky_watchlists').upsert({ owner_id: ownerId, kinds, updated_at: new Date().toISOString() } as never, { onConflict: 'owner_id' });
    if (error) throw error;
  }, () => { setDirty(false); void saved.refetch(); });
  const toggle = (id: WatchKind) => { setDirty(true); setKinds(k => cleanKinds(k.includes(id) ? k.filter(x => x !== id) : [...k, id])); };
  const exportFile = () => { if (events?.length) void deliverFile(new Blob([toIcs(events)], { type: 'text/calendar;charset=utf-8' }), 'zodaci-sky-watchlist.ics'); };
  return <section aria-labelledby="sky-watch-h" className="space-y-4">
    <div><p className="font-script text-2xl text-primary">Dates you choose to follow.</p><h3 id="sky-watch-h" className="mt-1 font-display text-2xl sm:text-3xl">Sky watchlist</h3>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Pick what to follow for the next {WATCH_DAYS} days. Only you see this list. Nothing is sent to you: open this page, or save the dates to your own calendar.</p></div>
    {saved.isLoading && <p role="status" className="text-sm text-muted-foreground">Opening your watchlist…</p>}
    {saved.isError && <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive"><p>Your saved choices could not load.</p><Button variant="outline" size="sm" onClick={() => void saved.refetch()}>Try again</Button></div>}
    {!saved.isLoading && !saved.isError && <>
      <fieldset className="space-y-1"><legend className="font-medium">Follow</legend>
        {WATCH_KINDS.map(k => <label key={k.id} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-primary" checked={kinds.includes(k.id)} onChange={() => toggle(k.id)} />{k.label}</label>)}
        {!timed && kinds.includes('personal') && <p className="text-xs text-muted-foreground">Without a birth time, contacts with your Moon, Ascendant and Midheaven are not included.</p>}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" className="min-h-11" disabled={!dirty || save.isPending} onClick={() => void save.mutate()}>{save.isPending ? 'Saving…' : dirty ? 'Save my choices' : 'Choices saved'}</Button>
        <Button type="button" variant="outline" className="min-h-11" disabled={!events?.length} onClick={exportFile}>Save these dates to my calendar (.ics)</Button>
      </div>
      {save.isError && <p role="alert" className="text-sm text-destructive">Your choices could not be saved. Please try again.</p>}
      {events === null ? <p role="alert" className="text-sm text-destructive">The dates could not be worked out. Reload the page to try again.</p>
        : kinds.length === 0 ? <p className="text-sm text-muted-foreground">Nothing chosen yet. Tick what you would like to follow.</p>
        : events.length === 0 ? <p className="text-sm text-muted-foreground">Nothing of the chosen kinds falls in the next {WATCH_DAYS} days.</p>
        : <ol aria-label="Watchlist dates" className="divide-y divide-border border-y border-border">{events.map(e => <li key={`${e.day}${e.kind}${e.title}`} className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <time dateTime={e.day} className="font-label text-sm text-primary">{dayLabel(e.day)}</time>
            <div><p className="font-medium">{e.title} <span className="font-label text-xs text-muted-foreground">· {KIND_LABEL[e.kind]}</span></p><p className="text-sm text-muted-foreground">{e.detail}</p></div>
          </li>)}</ol>}
      <p className="text-xs leading-snug text-muted-foreground">{WATCH_NOTE} The calendar file holds only these dates and descriptions: no name, birth details or account information.</p>
    </>}
  </section>;
}
