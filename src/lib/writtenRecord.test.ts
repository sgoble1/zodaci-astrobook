import { describe, expect, it } from 'vitest';
import { matchRecord, writtenLine, type WrittenRecord } from './writtenRecord';
import { sha256Hex } from './documentCompare';

const NOW = 'c1234abcd-2026.12-a';
const rec = (over: Partial<WrittenRecord> = {}): WrittenRecord => ({ content_sha256: 'a'.repeat(64), chart_snapshot: NOW, library_revision: 'pages-2026-12-22', model: 'm', created_at: '2026-12-22T10:00:00Z', ...over });
const day = (iso: string) => iso.slice(0, 10);

describe('where a written page came from', () => {
  it('matches only an identical fingerprint, and takes the newest when the same text was written twice', async () => {
    const text = 'Your Sun in Scorpio asks for depth.'; const sha = await sha256Hex(text);
    const records = [rec({ content_sha256: sha, created_at: '2026-12-01T00:00:00Z' }), rec({ content_sha256: sha, created_at: '2026-12-20T00:00:00Z' }), rec()];
    expect(matchRecord(sha, records)?.created_at).toBe('2026-12-20T00:00:00Z');
    expect(matchRecord(await sha256Hex(text + ' '), records)).toBeNull();
    expect(matchRecord(sha, [])).toBeNull();
  });
  it('says unchanged with the chart state, and never guesses when nothing matches', () => {
    expect(writtenLine(rec(), NOW, day)).toBe('Unchanged since it was written on 2026-12-22. Current chart.');
    expect(writtenLine(rec({ chart_snapshot: 'c99999999-2026.12-a' }), NOW, day)).toBe('Unchanged since it was written on 2026-12-22. Earlier birth details.');
    expect(writtenLine(rec({ chart_snapshot: null }), NOW, day)).toBe('Unchanged since it was written on 2026-12-22. No chart record.');
    expect(writtenLine(rec(), null, day)).toBe('Unchanged since it was written on 2026-12-22.');
    expect(writtenLine(null, NOW, day)).toContain('edited after it was written, or written before records were kept');
  });
});
