import { describe, expect, it } from 'vitest';
import { readingStatus, readingIsOlder, readingVisitKey } from './readingExperience';

describe('reading experience state', () => {
  it('never treats an unrequested reading as writing', () => {
    expect(readingStatus(undefined)).toBe('not-created');
    expect(readingStatus('generating')).toBe('writing');
  });
  it('retains preview and failed states', () => {
    expect(readingStatus('preview')).toBe('preview');
    expect(readingStatus('failed')).toBe('failed');
    expect(readingStatus('ready')).toBe('ready');
  });
  it('flags readings older than saved birth data', () => {
    expect(readingIsOlder('2026-10-17T10:00:00Z', '2026-10-18T10:00:00Z')).toBe(true);
    expect(readingIsOlder('2026-10-18T11:00:00Z', '2026-10-18T10:00:00Z')).toBe(false);
    expect(readingIsOlder('2026-10-17T10:00:00Z', null)).toBe(false);
  });
  it('keeps saved reading positions separate by account', () => {
    expect(readingVisitKey('april')).not.toBe(readingVisitKey('shane'));
  });
});
import { rewriteOutcome, versionLabel, earlierVersions } from './readingExperience';
describe('a rewrite keeps the earlier reading until the new one is finished (F2)', () => {
  const before = { status: 'ready', updated_at: '2026-01-05T10:00:00Z' };
  const jobBefore = { status: 'succeeded', updated_at: '2026-01-05T10:00:00Z' };
  it('waits while the earlier reading is still the one saved and the job is running', () => {
    expect(rewriteOutcome(before, before, jobBefore, { status: 'running', updated_at: '2026-12-22T10:00:00Z' })).toBe('waiting');
  });
  it('is finished only when a newer reading has been saved', () => {
    expect(rewriteOutcome(before, { status: 'ready', updated_at: '2026-12-22T10:02:00Z' }, jobBefore, { status: 'succeeded', updated_at: '2026-12-22T10:02:00Z' })).toBe('done');
    expect(rewriteOutcome(before, { status: 'hidden', updated_at: '2026-12-22T10:02:00Z' }, jobBefore, null)).toBe('done');
  });
  it('reports a stopped or failed rewrite as kept, because the earlier reading is unchanged', () => {
    expect(rewriteOutcome(before, before, jobBefore, { status: 'failed', updated_at: '2026-12-22T10:01:00Z' })).toBe('kept');
    expect(rewriteOutcome(before, before, null, { status: 'failed', updated_at: '2026-12-22T10:01:00Z' })).toBe('kept');
  });
  it('does not mistake an old failure for this rewrite', () => {
    const old = { status: 'failed', updated_at: '2026-01-01T00:00:00Z' };
    expect(rewriteOutcome(before, before, old, old)).toBe('waiting');
  });
  it('still reports a reading with nothing saved before as failed', () => {
    expect(rewriteOutcome(undefined, { status: 'failed', updated_at: '2026-12-22T10:01:00Z' }, null, null)).toBe('failed');
  });
});
describe('reading history', () => {
  const v = (n: number, extra: Record<string, unknown> = {}) => ({ id: `v${n}`, version_no: n, created_at: `2026-12-${10 + n}T10:00:00Z`, chart_snapshot: 'c-new', tone: null, origin: 'saved', content_sha256: `h${n}`, ...extra });
  it('lists earlier versions newest first and leaves out the one on the page', () => {
    expect(earlierVersions([v(1), v(2), v(3)]).map(x => x.version_no)).toEqual([2, 1]);
    expect(earlierVersions([v(1)])).toEqual([]);
  });
  it('says what is known about a version and nothing more', () => {
    expect(versionLabel(v(2, { tone: 'educational' }), 'c-new')).toBe('Version 2 · 12 Dec 2026 · Educational voice · your current chart');
    expect(versionLabel(v(1, { chart_snapshot: 'c-old' }), 'c-new')).toBe('Version 1 · 11 Dec 2026 · an earlier chart');
    expect(versionLabel(v(1, { chart_snapshot: null, origin: 'backfill' }), 'c-new')).toBe('Version 1 · 11 Dec 2026 · saved before history was kept');
    expect(versionLabel(v(1), null)).toBe('Version 1 · 11 Dec 2026');
  });
});
