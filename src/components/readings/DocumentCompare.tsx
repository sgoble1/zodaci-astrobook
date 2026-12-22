import { useRef, useState } from 'react';
import { useAsyncAction, useAsyncData } from '@/hooks/useAsyncData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { checkRow, compareDocuments, type Comparison } from '@/lib/documentCompare';
import { DOCUMENT_ACCEPT, readDocumentText } from '@/lib/documentText';

type Saved = { id: string; file_name: string; file_sha256: string; chapter_sha256: string; paragraphs_same: number; paragraphs_changed: number; paragraphs_only_document: number; paragraphs_only_saved: number; created_at: string };
const when = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const summary = (c: { same: number; changed: number; onlyDocument: number; onlySaved: number }) => `${c.same} the same · ${c.changed} reworded · ${c.onlyDocument} only in your document · ${c.onlySaved} only in the saved chapter`;
const LABEL = { changed: 'Reworded', 'only-document': 'Only in your document', 'only-saved': 'Only in the saved chapter' } as const;

/**
 * Owner-only: compare a document from this device with the saved chapter, paragraph by paragraph. The document is read
 * in the browser and never uploaded; the chapter is never changed. The owner can keep a dated record holding the file
 * name, fingerprints and counts only.
 */
export default function DocumentCompare({ area, chapterKey, content, ownerId }: { area: 'april' | 'shane' | 'zac'; chapterKey: string; content: string; ownerId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [doc, setDoc] = useState<{ name: string; bytes: number; text: string; note?: string; result: Comparison } | null>(null);
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState('');
  const history = useAsyncData(async () => {
    const { data, error } = await supabase.from('edition_document_checks').select('id,file_name,file_sha256,chapter_sha256,paragraphs_same,paragraphs_changed,paragraphs_only_document,paragraphs_only_saved,created_at').eq('owner_id', ownerId).eq('area', area).eq('chapter_key', chapterKey).order('created_at', { ascending: false }).order('id').limit(50);
    if (error) throw error;
    return (data ?? []) as Saved[];
  }, `doc-checks|${ownerId}|${area}|${chapterKey}`);
  const choose = async (file: File | undefined) => {
    setProblem(''); setDoc(null);
    if (!file) return;
    setReading(true);
    try {
      const read = await readDocumentText(file);
      if (read.ok === false) { setProblem(read.problem); return; }
      setDoc({ name: file.name, bytes: file.size, text: read.text, note: read.note, result: compareDocuments(read.text, content) });
    } catch { setProblem('That file could not be read. Please choose it again.'); }
    finally { setReading(false); }
  };
  const save = useAsyncAction(async () => {
    if (!doc) throw new Error('nothing to save');
    const { error } = await supabase.from('edition_document_checks').insert(await checkRow({ area, chapterKey, fileName: doc.name, fileBytes: doc.bytes, document: doc.text, saved: content }) as never);
    if (error) throw error;
  }, () => { void history.refetch(); });
  const differences = doc?.result.rows.filter(r => r.kind !== 'same') ?? [];
  return <section aria-label="Document check" className="space-y-3 border-t border-border pt-3">
    <p className="font-medium">Check a document against this chapter</p>
    <p className="text-muted-foreground">Choose your own copy of this chapter to see, paragraph by paragraph, where it differs from what is saved here. The file stays on this device and the saved chapter is never changed.</p>
    <div className="flex flex-wrap items-center gap-3">
      <input ref={input} id={`doc-${chapterKey}`} type="file" accept={DOCUMENT_ACCEPT} className="sr-only" onChange={e => { void choose(e.target.files?.[0]); e.target.value = ''; }} />
      <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => input.current?.click()}>{doc ? 'Choose another document' : 'Choose a document'}</Button>
      <label htmlFor={`doc-${chapterKey}`} className="sr-only">Document to compare with this chapter</label>
    </div>
    <p className="text-[11px] leading-snug text-muted-foreground">Plain text, Markdown, PDF or Word (.docx), up to 2 MB. Password-protected, scanned or damaged files are not read.</p>
    {reading && <p role="status" className="text-muted-foreground">Reading the document on this device…</p>}
    {problem && <p role="alert" className="text-destructive">{problem}</p>}
    {doc && <div className="space-y-2">
      <p role="status"><span className="font-medium">{doc.name}</span>: {summary(doc.result)}.</p>
      {doc.note && <p className="text-[11px] leading-snug text-muted-foreground">{doc.note}</p>}
      {differences.length === 0 ? <p className="text-muted-foreground">Every paragraph matches the saved chapter.</p>
        : <details><summary className="min-h-11 cursor-pointer content-center font-medium">Open the {differences.length} {differences.length === 1 ? 'difference' : 'differences'}</summary>
            <ol className="mt-2 divide-y divide-border border-y border-border">{differences.map((r, i) => <li key={i} className="space-y-1 py-2">
              <p className="text-xs font-medium">{LABEL[r.kind as keyof typeof LABEL]}</p>
              {r.document && <p><span className="font-medium">Your document:</span> {r.document}</p>}
              {r.saved && <p><span className="font-medium">Saved chapter:</span> {r.saved}</p>}
            </li>)}</ol>
          </details>}
      <div className="flex flex-wrap items-center gap-3"><Button size="sm" variant="outline" className="min-h-11" disabled={save.isPending} onClick={() => void save.mutate()}>{save.isPending ? 'Saving…' : 'Save this check to my record'}</Button>{save.isError && <p role="alert" className="text-destructive">The check could not be saved. Please try again.</p>}</div>
      <p className="text-[11px] leading-snug text-muted-foreground">The record keeps the file name, a fingerprint of each text and the four counts. It keeps no wording.</p>
    </div>}
    {history.isError && <div role="alert" className="space-y-2"><p>Your saved checks could not be loaded.</p><Button size="sm" variant="outline" onClick={() => void history.refetch()}>Try again</Button></div>}
    {history.data && history.data.length > 0 && <div><p className="font-medium">Saved checks</p><ol className="mt-1 divide-y divide-border border-y border-border">{history.data.map(h => <li key={h.id} className="py-2">{when(h.created_at)} · {h.file_name} · {summary({ same: h.paragraphs_same, changed: h.paragraphs_changed, onlyDocument: h.paragraphs_only_document, onlySaved: h.paragraphs_only_saved })}</li>)}</ol></div>}
  </section>;
}
