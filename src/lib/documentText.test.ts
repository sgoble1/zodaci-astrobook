// @vitest-environment jsdom
// Real small files (made with python-docx, reportlab and pypdf; fictional wording) read by the app's own readers.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { docxParagraphs, kindOf, MAX_UNPACKED_BYTES, zipEntrySize, pdfParagraphs, PROBLEM, readDocumentText, type PdfModule } from './documentText';
import { compareDocuments, MAX_DOCUMENT_BYTES } from './documentCompare';
import { DOCX_FIXTURE, PDF_ENCRYPTED_FIXTURE, PDF_FIXTURE, PDF_NO_TEXT_FIXTURE } from '@/test/fixtures/documentFixtures';

const raw = (b64: string) => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const file = (name: string, data: Uint8Array | string) => { const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data; const f = new File([bytes as unknown as BlobPart], name); Object.defineProperty(f, 'arrayBuffer', { value: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }); return f; };
// The same PDF reader the app uses, loaded for Node.
const loadPdf = async (): Promise<PdfModule> => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(createRequire(import.meta.url).resolve('pdfjs-dist/legacy/build/pdf.worker.min.mjs')).href;
  return pdfjs as unknown as PdfModule;
};
const SAVED = 'A fictional opening paragraph.\n\nThe harbour light is steady tonight.\n\nNothing here describes a real person.';

describe('reading a chosen document on the device', () => {
  it('knows the four accepted kinds by name and refuses the rest', () => {
    expect(['a.txt', 'a.MD', 'a.markdown', 'a.PDF', 'a.docx'].map(kindOf)).toEqual(['text', 'text', 'text', 'pdf', 'docx']);
    expect(['a.doc', 'a.rtf', 'a.odt', 'a.pages', 'a.png', 'a.zip', 'a', 'a.docx.exe'].map(kindOf)).toEqual(Array(8).fill(null));
  });
  it('reads a real Word file: paragraphs in order, split runs joined, empty paragraphs dropped', async () => {
    const r = await readDocumentText(file('chapter.docx', raw(DOCX_FIXTURE)));
    expect(r).toMatchObject({ ok: true, kind: 'docx' });
    expect(r.ok && r.text.split('\n\n')).toEqual(['Chapter One', 'A fictional opening paragraph.', 'The harbour lamp is steady tonight.', 'Nothing here describes a real person.']);
    const c = compareDocuments(r.ok ? r.text : '', SAVED);
    expect([c.same, c.changed, c.onlyDocument, c.onlySaved]).toEqual([2, 1, 1, 0]);
  });
  it('reads a real PDF: wrapped lines joined into one paragraph, pages kept in order', async () => {
    const r = await readDocumentText(file('chapter.pdf', raw(PDF_FIXTURE)), loadPdf);
    expect(r).toMatchObject({ ok: true, kind: 'pdf' });
    expect(r.ok && r.text.split('\n\n')).toEqual(['A fictional opening paragraph.', 'The harbour lamp is steady tonight.', 'Nothing here describes a real person.']);
    expect(r.ok && r.note).toContain('worked out from the spacing');
  });
  it('refuses a password-protected PDF and a PDF without text, and says which', async () => {
    expect(await readDocumentText(file('locked.pdf', raw(PDF_ENCRYPTED_FIXTURE)), loadPdf)).toEqual({ ok: false, problem: PROBLEM.locked });
    expect(await readDocumentText(file('scan.pdf', raw(PDF_NO_TEXT_FIXTURE)), loadPdf)).toEqual({ ok: false, problem: PROBLEM.empty });
  });
  it('refuses damaged files instead of guessing', async () => {
    const pdf = raw(PDF_FIXTURE); const docx = raw(DOCX_FIXTURE);
    expect(await readDocumentText(file('cut.pdf', pdf.slice(0, 200)), loadPdf)).toEqual({ ok: false, problem: PROBLEM.damaged });
    const started = Date.now();
    expect(await readDocumentText(file('cut.docx', docx.slice(0, 300)))).toEqual({ ok: false, problem: PROBLEM.damaged });
    expect(await readDocumentText(file('cut.docx', docx.slice(0, docx.length - 40)))).toEqual({ ok: false, problem: PROBLEM.damaged });
    expect(Date.now() - started).toBeLessThan(1000); // a cut-off file is refused from its table of contents, not after a long unpacking attempt
    const garbled = docx.slice(); garbled.fill(0x41, 400, garbled.length - 400);
    expect((await readDocumentText(file('garbled.docx', garbled))).ok).toBe(false);
    expect(await readDocumentText(file('bad.txt', Uint8Array.from([0x48, 0x69, 0xff, 0xfe, 0x21])))).toEqual({ ok: false, problem: PROBLEM.damaged });
  });
  it('refuses a file that is not what its name says, a locked Word file and other types', async () => {
    expect(await readDocumentText(file('really-a-pdf.docx', raw(PDF_FIXTURE)))).toEqual({ ok: false, problem: PROBLEM.mismatch });
    expect(await readDocumentText(file('really-a-docx.pdf', raw(DOCX_FIXTURE)), loadPdf)).toEqual({ ok: false, problem: PROBLEM.mismatch });
    expect(await readDocumentText(file('really-a-pdf.txt', raw(PDF_FIXTURE)))).toEqual({ ok: false, problem: PROBLEM.mismatch });
    expect(await readDocumentText(file('picture.md', Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 1])))).toEqual({ ok: false, problem: PROBLEM.mismatch });
    expect(await readDocumentText(file('locked.docx', Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0])))).toEqual({ ok: false, problem: PROBLEM.locked });
    expect(await readDocumentText(file('old.doc', 'text'))).toEqual({ ok: false, problem: PROBLEM.type });
    expect(await readDocumentText(file('sheet.xlsx', raw(DOCX_FIXTURE)))).toEqual({ ok: false, problem: PROBLEM.type });
  });
  it('a zip is judged by its table of contents first: other zips, missing main text and oversized contents are refused unopened', async () => {
    const docx = raw(DOCX_FIXTURE);
    expect(zipEntrySize(docx, 'word/document.xml')).toBeGreaterThan(100);
    expect(zipEntrySize(docx, 'word/nothing.xml')).toBe('missing');
    expect(zipEntrySize(docx.slice(0, 500), 'word/document.xml')).toBe('damaged');
    // the same real file with its recorded unpacked size raised past the limit
    const inflated = docx.slice(); const v = new DataView(inflated.buffer);
    for (let i = 0; i < inflated.length - 50; i++) if (v.getUint32(i, true) === 0x02014b50 && new TextDecoder().decode(inflated.subarray(i + 46, i + 46 + v.getUint16(i + 28, true))) === 'word/document.xml') v.setUint32(i + 24, MAX_UNPACKED_BYTES + 1, true);
    expect(await readDocumentText(file('bomb.docx', inflated))).toEqual({ ok: false, problem: PROBLEM.size });
    // a zip that is not a Word document (a spreadsheet-like zip without word/document.xml)
    const XLSX = await import('xlsx'); const cfb = XLSX.CFB.utils.cfb_new(); XLSX.CFB.utils.cfb_add(cfb, 'xl/workbook.xml', new TextEncoder().encode('<workbook/>') as never);
    const other = new Uint8Array(XLSX.CFB.write(cfb, { fileType: 'zip', type: 'array' }) as ArrayBuffer);
    expect(await readDocumentText(file('renamed.docx', other))).toEqual({ ok: false, problem: PROBLEM.mismatch });
  });
  it('enforces the 2 MB limit before reading, and refuses empty files', async () => {
    let opened = false;
    const big = file('big.pdf', new Uint8Array(MAX_DOCUMENT_BYTES + 1));
    expect(await readDocumentText(big, async () => { opened = true; throw new Error('never'); })).toEqual({ ok: false, problem: PROBLEM.size });
    expect(opened).toBe(false);
    expect(await readDocumentText(file('big.txt', new Uint8Array(MAX_DOCUMENT_BYTES + 1).fill(0x61)))).toEqual({ ok: false, problem: PROBLEM.size });
    expect(await readDocumentText(file('empty.txt', ''))).toEqual({ ok: false, problem: PROBLEM.empty });
    expect(await readDocumentText(file('blank.md', '  \n\n '))).toEqual({ ok: false, problem: PROBLEM.empty });
    expect(await readDocumentText(file('ok.txt', 'Plain words.'))).toEqual({ ok: true, kind: 'text', text: 'Plain words.' });
  });
  it('Word text: tabs and line breaks become spaces; tracked deletions and field codes are left out; broken XML is refused', () => {
    const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    expect(docxParagraphs(`<w:document ${ns}><w:body><w:p><w:r><w:t>One</w:t><w:tab/><w:t>two</w:t><w:br/><w:t>three</w:t></w:r><w:del><w:r><w:delText>gone</w:delText></w:r></w:del><w:r><w:instrText>PAGE</w:instrText></w:r><w:ins><w:r><w:t xml:space="preserve"> added</w:t></w:r></w:ins></w:p><w:p/></w:body></w:document>`)).toEqual(['One two three added']);
    expect(docxParagraphs('<w:document><w:body>')).toBeNull();
    expect(docxParagraphs('<html><body><p>not word</p></body></html>')).toBeNull();
  });
  it('PDF lines: a larger gap or a new page column starts a paragraph', () => {
    const line = (str: string, y: number) => ({ str, hasEOL: true, height: 11, transform: [1, 0, 0, 1, 40, y] });
    expect(pdfParagraphs([line('First line', 500), line('continues here.', 486), line('Second paragraph.', 450), line('Top of next column.', 700)])).toEqual(['First line continues here.', 'Second paragraph.', 'Top of next column.']);
    expect(pdfParagraphs([])).toEqual([]);
  });
});
