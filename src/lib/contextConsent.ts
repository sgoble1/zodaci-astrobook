/**
 * Per-use consent for a member's personal notes. The server enforces the same rule
 * (supabase/functions/_shared/context-consent.ts): a note is used for one purpose only when it is switched on and lists
 * that purpose. A note saved before purposes existed (purposes null) keeps every use its single switch allowed.
 */
export const NOTE_PURPOSES = [
  { id: 'readings', label: 'Written readings and custom pages' },
  { id: 'consult', label: 'Consult the Observatory answers' },
  { id: 'audio', label: 'Podcast episodes (a shared episode may mention it)' },
  { id: 'studio', label: 'Cosmic Studio chapters' },
] as const;
export type NotePurpose = typeof NOTE_PURPOSES[number]['id'];
const IDS = NOTE_PURPOSES.map(p => p.id) as readonly string[];

type Row = { use_in_generation?: boolean | null; purposes?: string[] | null };
export const allowedPurposes = (row: Row): NotePurpose[] =>
  row.use_in_generation !== true ? [] : (row.purposes == null ? [...IDS] : IDS.filter(p => row.purposes!.includes(p))) as NotePurpose[];

/** The values to save for a ticked list: known uses in a fixed order; nothing ticked switches the note off. */
export function consentValues(ticked: readonly string[]): { use_in_generation: boolean; purposes: NotePurpose[] } {
  const purposes = IDS.filter(p => ticked.includes(p)) as NotePurpose[];
  return { use_in_generation: purposes.length > 0, purposes };
}
