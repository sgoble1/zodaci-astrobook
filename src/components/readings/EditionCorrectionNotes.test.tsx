import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { editionIdentity, type OfficialEditionRow } from '@/lib/officialEditions';
import { SAMPLE_READER_INPUT } from '@/content/sampleBookLeaves';

// Fictional birth details only; no founder data appears in tests.
const birth = { date: SAMPLE_READER_INPUT.date, time: SAMPLE_READER_INPUT.time ?? null, lat: SAMPLE_READER_INPUT.lat, lon: SAMPLE_READER_INPUT.lon, tz: SAMPLE_READER_INPUT.tz, place_label: 'Asheville', house_system: 'placidus' };
const row = (over: Partial<OfficialEditionRow> = {}): OfficialEditionRow => ({ edition: 'zac', display_name: 'Sample', is_own: true, birth, birth_source: 'saved', ...over });
let rows: OfficialEditionRow[] | null = [row()]; let error = '';
vi.mock('@/lib/officialEditions', async orig => ({ ...(await orig<typeof import('@/lib/officialEditions')>()), useOfficialEditions: () => ({ rows, error, retry: () => {} }) }));
vi.mock('./CorrectionHistory', () => ({ default: () => null }));
const { default: EditionCorrectionNotes } = await import('./EditionCorrectionNotes');
const TEXT = 'Your Sun in Taurus sits close to the horizon. Your Moon in Aries moves quickly.';
const html = (area: 'shane' | 'zac' = 'zac') => renderToStaticMarkup(<EditionCorrectionNotes area={area} chapterKey="c1" content={TEXT} ownerId="u1" ownerName="Sample" />);

describe('edition identity for correction notes', () => {
  it('is the owner only when the backend marks the edition as the account’s own', () => {
    expect(editionIdentity([row()], 'zac').state).toBe('owner');
    expect(editionIdentity([row({ is_own: false })], 'zac').state).toBe('not-owner'); // admin view or shared reader
    expect(editionIdentity([row({ edition: 'shane' })], 'zac').state).toBe('not-owner'); // owner of a different edition
    expect(editionIdentity([], 'zac').state).toBe('not-owner');
    expect(editionIdentity(null, 'zac').state).toBe('not-owner');
    expect(editionIdentity([row({ birth: null })], 'zac').state).toBe('no-birth');
  });
  it('uses the edition’s saved birth details', () => {
    const got = editionIdentity([row()], 'zac');
    expect(got.state === 'owner' && [got.input.date, got.input.time, got.input.lat, got.input.tz]).toEqual([birth.date, birth.time, birth.lat, birth.tz]);
  });
});

describe('EditionCorrectionNotes', () => {
  it('shows the owner the comparison against the edition chart and never rewrites the chapter', () => {
    rows = [row()]; error = '';
    const out = html();
    expect(out).toContain('Correction notes');
    expect(out).toContain('Sun in Taurus');
    expect(out).toContain('data-status="agrees"');
    expect(out).toContain('data-status="differs"'); // the sample Moon is in Cancer, not Aries
    expect(out).toContain('Calculated from the birth details saved for Sample’s edition.');
    expect(out).toContain('The chapter stays exactly as written.');
  });
  it('renders nothing for an admin view, a shared reader or the owner of another edition', () => {
    rows = [row({ is_own: false })]; expect(html()).toBe('');
    rows = [row({ edition: 'shane' })]; expect(html('zac')).toBe('');
    rows = []; expect(html('shane')).toBe('');
  });
  it('says so when the edition has no saved birth details, and offers a retry when the check fails', () => {
    rows = [row({ birth: null })]; expect(html()).toContain('No birth details are saved');
    rows = null; error = 'x'; expect(html()).toContain('Try again');
    error = ''; expect(html()).toContain('role="status"');
  });
});
