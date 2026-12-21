import { NOTE_PURPOSES } from '@/lib/contextConsent';

/** Tick boxes for where one personal note may be used. Nothing ticked means the note is kept private and used nowhere. */
export function NotePurposes({ value, onChange, disabled, legend = 'Where this example may be used' }: { value: readonly string[]; onChange: (next: string[]) => void; disabled?: boolean; legend?: string }) {
  return <fieldset className="space-y-1.5 text-sm" disabled={disabled}>
    <legend className="font-medium">{legend}</legend>
    {NOTE_PURPOSES.map(p => <label key={p.id} className="flex min-h-11 items-center gap-3 sm:min-h-0">
      <input type="checkbox" checked={value.includes(p.id)} onChange={e => onChange(e.target.checked ? [...value, p.id] : value.filter(x => x !== p.id))} />{p.label}
    </label>)}
    <p className="text-xs text-muted-foreground">{value.length ? 'Used only for the ticked items. Changing this while something is being written stops that piece from being saved.' : 'Nothing ticked: this example stays private and is not used in anything written or recorded for you.'}</p>
  </fieldset>;
}
