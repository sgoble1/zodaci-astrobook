import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ChartResult } from '@/lib/astro';
import { secondaryProgressions } from '@/lib/progressions';
import { Input } from '@/components/ui/input';

const today = () => new Date().toISOString().slice(0, 10);
const valid = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`));

/** Secondary progressions for one chosen date: a table of the ten planets, birth beside progressed. The date lives in the address. */
export function ProgressedChart({ natal }: { natal: ChartResult }) {
  const [params, setParams] = useSearchParams();
  const date = valid(params.get('date')) ? params.get('date')! : today();
  const result = useMemo(() => {
    try { return { value: secondaryProgressions(natal, new Date(`${date}T12:00:00Z`)), error: '' }; }
    catch (e) { return { value: null, error: (e as Error).message }; }
  }, [natal, date]);
  const p = result.value;
  const changes = p ? p.bodies.filter(b => b.signChanged || b.turned) : [];
  return (
    <section className="space-y-6" aria-labelledby="progressed-heading">
      <label className="block max-w-xs space-y-2 text-sm"><span>Progressed to this date</span>
        <Input type="date" value={date} min={natal.input.date} onChange={e => setParams(prev => { const next = new URLSearchParams(prev); if (valid(e.target.value)) next.set('date', e.target.value); else next.delete('date'); return next; }, { replace: true })} aria-describedby={result.error ? 'progressed-error' : undefined} aria-invalid={!!result.error} />
      </label>
      {result.error && <p id="progressed-error" role="alert" className="text-destructive">{result.error}</p>}
      {p && <>
        <div aria-live="polite" className="space-y-2">
          <h2 id="progressed-heading" className="font-display text-3xl">Age {p.ageYears.toFixed(2)} · the sky {p.ageYears.toFixed(2)} days after birth</h2>
          <p>Progressed moment: {p.instant.toISOString().slice(0, 16).replace('T', ' ')} UTC.</p>
          <p>Progressed Moon phase: <strong>{p.phase.name}</strong> ({p.phase.angle.toFixed(1)}° ahead of the Sun){p.phase.uncertain ? ' — approximate without a birth time; near a boundary the phase could be the neighbouring one.' : '.'}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <caption className="sr-only">Birth and progressed positions of the ten planets</caption>
            <thead><tr className="border-b border-border"><th scope="col" className="py-2 pr-3">Planet</th><th scope="col" className="py-2 pr-3">At birth</th><th scope="col" className="py-2 pr-3">Progressed</th><th scope="col" className="py-2">Since birth</th></tr></thead>
            <tbody>{p.bodies.map(b => (
              <tr key={b.key} className="border-b border-border/60 align-top">
                <th scope="row" className="py-2 pr-3 font-medium"><span aria-hidden className="mr-1 text-primary">{b.glyph}</span>{b.name}</th>
                <td className="py-2 pr-3">{b.natalText}</td>
                <td className="py-2 pr-3">{b.text}{b.retro ? ' · retrograde' : ''}{b.uncertain ? ' · approximate (no birth time)' : ''}</td>
                <td className="py-2">{[b.signChanged ? `moved from ${b.natalSign} into ${b.sign}` : 'same sign', b.turned ? `turned ${b.turned}` : null].filter(Boolean).join('; ')}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <p className="text-sm">{changes.length ? `${changes.length} of the ten planets ${changes.length === 1 ? 'has' : 'have'} changed sign or direction since birth.` : 'No planet has changed sign or direction since birth.'}</p>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Method: a day for a year. The positions are the real sky on the day that many days after the birth moment, using one mean tropical year (365.24219 days) per day. Checked against Swiss Ephemeris reference values within 0.1°.</p>
          <p>Progressed Ascendant, Midheaven and houses are not shown: they depend on a further convention (solar arc, Naibod or daily houses) and astrologers disagree on which to use. Progressions describe symbolic timing; they do not predict events.</p>
        </div>
      </>}
    </section>
  );
}
