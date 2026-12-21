// Purpose-specific consent for a member's personal notes. A note is used for a purpose only when it is switched on and
// either lists that purpose or was saved before purposes existed (purposes null = every use, as the single switch meant).
export const PURPOSES = ['readings', 'consult', 'audio', 'studio'] as const;
export type Purpose = typeof PURPOSES[number];
export type ConsentRow = { use_in_generation?: boolean | null; purposes?: string[] | null };

export const allowsPurpose = (row: ConsentRow, purpose: Purpose) =>
  row.use_in_generation === true && (row.purposes == null || (Array.isArray(row.purposes) && row.purposes.includes(purpose)));

/** PostgREST `.or()` filter matching notes allowed for one purpose; always combined with use_in_generation = true. */
export const purposeFilter = (purpose: Purpose) => `purposes.is.null,purposes.cs.{${purpose}}`;
