import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { editionIdentity, useOfficialEditions, type OfficialEdition } from '@/lib/officialEditions';
import CorrectionNotes from './CorrectionNotes';

/**
 * Correction notes and saved history for a chapter of Shane's or Zac's edition. Shown only when the backend says this
 * account is that edition's own owner, and compared with the birth details saved for that edition, never the viewer's
 * profile. The chapter text is read and never written.
 */
export default function EditionCorrectionNotes({ area, chapterKey, content, ownerId, ownerName, className = '' }: { area: Exclude<OfficialEdition, 'april'>; chapterKey: string; content: string; ownerId: string; ownerName: string; className?: string }) {
  const { rows, error, retry } = useOfficialEditions();
  const identity = useMemo(() => editionIdentity(rows, area), [rows, area]);
  if (error) return <aside aria-label="Correction notes" className={`vellum space-y-2 p-4 text-sm ${className}`}><p role="alert">The correction notes could not check this edition’s saved birth details.</p><Button size="sm" variant="outline" onClick={retry}>Try again</Button></aside>;
  if (!rows) return <p role="status" className={`text-sm text-muted-foreground ${className}`}>Checking this edition’s saved birth details…</p>;
  if (identity.state === 'not-owner') return null;
  if (identity.state === 'no-birth') return <aside aria-label="Correction notes" className={`vellum p-4 text-sm ${className}`}><p className="font-label text-xs tracking-[0.16em] text-primary">Correction notes</p><p className="mt-1 text-muted-foreground">No birth details are saved for {ownerName}’s edition, so this chapter cannot be compared with a calculated chart yet. The chapter stays exactly as written.</p></aside>;
  return <CorrectionNotes content={content} input={identity.input} className={className} basis={`Calculated from the birth details saved for ${ownerName}’s edition.`} history={{ area, chapterKey, ownerId }} />;
}
