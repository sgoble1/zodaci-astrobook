import { describe, expect, it } from 'vitest';
import { NOTE_PURPOSES, allowedPurposes, consentValues } from './contextConsent';
import { PURPOSES, allowsPurpose } from '../../supabase/functions/_shared/context-consent';

describe('personal note consent by use (C07)', () => {
  it('offers exactly the uses the server enforces', () => {
    expect(NOTE_PURPOSES.map(p => p.id)).toEqual([...PURPOSES]);
    for (const p of NOTE_PURPOSES) expect(p.label.length).toBeGreaterThan(8);
  });
  it('reads a saved note the same way the server does', () => {
    const rows = [
      { use_in_generation: true, purposes: null }, { use_in_generation: true, purposes: ['audio'] }, { use_in_generation: true, purposes: [] },
      { use_in_generation: false, purposes: ['readings', 'audio'] }, { use_in_generation: false, purposes: null },
    ];
    for (const r of rows) expect(allowedPurposes(r)).toEqual(PURPOSES.filter(p => allowsPurpose(r, p)));
    expect(allowedPurposes(rows[0])).toEqual(['readings', 'consult', 'audio', 'studio']);
  });
  it('saves an explicit list, switches the note off when no use is ticked and drops unknown uses', () => {
    expect(consentValues(['audio', 'readings'])).toEqual({ use_in_generation: true, purposes: ['readings', 'audio'] });
    expect(consentValues([])).toEqual({ use_in_generation: false, purposes: [] });
    expect(consentValues(['print', 'audio', 'audio'])).toEqual({ use_in_generation: true, purposes: ['audio'] });
    expect(consentValues(['print'])).toEqual({ use_in_generation: false, purposes: [] });
  });
});
