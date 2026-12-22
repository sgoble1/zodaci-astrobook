/**
 * Reads the text of a document the owner chooses, on their device only. Nothing is uploaded.
 * Plain text and Markdown are read directly; PDF through the PDF reader the app already uses (pdfjs-dist);
 * Word (.docx) through the zip reader inside the spreadsheet library the app already uses, then its document XML.
 * A file is refused, never guessed at, when it is too large, of another type, not what its name says,
 * password-protected, damaged or without text.
 */
import { MAX_DOCUMENT_BYTES } from '@/lib/documentCompare';

export type DocumentKind = 'text' | 'pdf' | 'docx';
export type DocumentRead = { ok: true; kind: DocumentKind; text: string; note?: string } | { ok: false; problem: string };
export const MAX_PDF_PAGES = 400;
export const DOCUMENT_ACCEPT = '.txt,.md,.markdown,.pdf,.docx,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const PROBLEM = {
  type: 'Choose a plain text, Markdown, PDF or Word (.docx) file. Older Word files (.doc) need saving as .docx first.',
  size: 'That file is larger than 2 MB. Compare one chapter at a time.',
  mismatch: 'That file is not what its name says, so it was not read.',
  locked: 'That file is password-protected. Remove the password and choose it again; it was not read.',
  damaged: 'That file is damaged or incomplete and could not be read.',
  empty: 'That file has no text in it. A scanned PDF holds pictures of pages, not text.',
  pages: `That PDF has more than ${MAX_PDF_PAGES} pages. Compare one chapter at a time.`,
} as const;

export function kindOf(name: string): DocumentKind | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return ['txt', 'md', 'markdown'].includes(ext) ? 'text' : ext === 'pdf' ? 'pdf' : ext === 'docx' ? 'docx' : null;
}
const starts = (b: Uint8Array, sig: number[]) => sig.every((v, i) => b[i] === v);
const bytesOf = async (file: File): Promise<Uint8Array> => new Uint8Array(file.arrayBuffer ? await file.arrayBuffer() : await new Response(file).arrayBuffer());

export type PdfModule = { getDocument: (src: { data: Uint8Array }) => { promise: Promise<{ numPages: number; getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: unknown[] }> }>; destroy?: () => Promise<void> | void }> } };
async function appPdf(): Promise<PdfModule> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const worker = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs as unknown as PdfModule;
}

/** Lines become paragraphs where the gap to the next line is clearly larger than the line itself, and at each page end. */
export function pdfParagraphs(items: { str?: string; hasEOL?: boolean; height?: number; transform?: number[] }[]): string[] {
  const lines: { y: number; h: number; text: string }[] = []; let cur = ''; let y = NaN; let h = 0;
  for (const it of items) {
    if (typeof it.str !== 'string') continue;
    if (!cur && it.str.trim()) { y = it.transform?.[5] ?? NaN; h = it.height || 0; }
    cur += it.str;
    if (it.hasEOL) { if (cur.trim()) lines.push({ y, h, text: cur.trim() }); cur = ''; }
  }
  if (cur.trim()) lines.push({ y, h, text: cur.trim() });
  const out: string[] = []; let para = '';
  lines.forEach((l, i) => {
    para = para ? `${para} ${l.text}` : l.text;
    const next = lines[i + 1];
    const gap = next && Number.isFinite(l.y) && Number.isFinite(next.y) ? l.y - next.y : NaN;
    if (!next || (Number.isFinite(gap) && l.h > 0 && (gap > l.h * 1.6 || gap < 0))) { out.push(para); para = ''; }
  });
  if (para) out.push(para);
  return out;
}

async function readPdf(bytes: Uint8Array, load: () => Promise<PdfModule>): Promise<DocumentRead> {
  if (!starts(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return { ok: false, problem: PROBLEM.mismatch };
  let doc;
  try { doc = await (await load()).getDocument({ data: bytes.slice() }).promise; }
  catch (e) { return { ok: false, problem: (e as { name?: string })?.name === 'PasswordException' ? PROBLEM.locked : PROBLEM.damaged }; }
  try {
    if (doc.numPages > MAX_PDF_PAGES) return { ok: false, problem: PROBLEM.pages };
    const paragraphs: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) paragraphs.push(...pdfParagraphs((await (await doc.getPage(i)).getTextContent()).items as never));
    const text = paragraphs.join('\n\n');
    if (!text.trim()) return { ok: false, problem: PROBLEM.empty };
    return { ok: true, kind: 'pdf', text, note: 'A PDF does not record where paragraphs end, so they are worked out from the spacing between lines. A paragraph split across two pages is read as two.' };
  } catch { return { ok: false, problem: PROBLEM.damaged }; }
  finally { try { await doc.destroy?.(); } catch { /* already closed */ } }
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
/** Text of a Word document's main part: one paragraph per w:p, with tabs and line breaks kept as spaces. Headers, footers, notes and comments are not read. */
export function docxParagraphs(xml: string): string[] | null {
  const dom = new DOMParser().parseFromString(xml, 'application/xml');
  if (dom.getElementsByTagName('parsererror').length) return null;
  const body = dom.getElementsByTagNameNS(W, 'body')[0]; if (!body) return null;
  const out: string[] = [];
  for (const p of Array.from(body.getElementsByTagNameNS(W, 'p'))) {
    let s = '';
    const walk = (n: Node) => {
      for (const c of Array.from(n.childNodes)) {
        if (c.nodeType !== 1) continue; const el = c as Element; if (el.namespaceURI !== W) { walk(el); continue; }
        if (el.localName === 't') s += el.textContent ?? '';
        else if (el.localName === 'tab' || el.localName === 'br' || el.localName === 'cr') s += ' ';
        else if (el.localName === 'del' || el.localName === 'delText' || el.localName === 'instrText') continue; // tracked deletions and field codes are not part of the text
        else walk(el);
      }
    };
    walk(p);
    if (s.trim()) out.push(s.replace(/\s+/g, ' ').trim());
  }
  return out;
}
/**
 * Looks at a zip's own table of contents before anything is unpacked: the closing record must be present and point
 * inside the file, and the named entry must exist and not unpack to more than the limit. A cut-off or padded file
 * is refused here, quickly, instead of being handed to the unpacker.
 */
export function zipEntrySize(bytes: Uint8Array, name: string): number | 'damaged' | 'missing' {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break; }
  if (end < 0) return 'damaged';
  const count = v.getUint16(end + 10, true); const size = v.getUint32(end + 12, true); let at = v.getUint32(end + 16, true);
  if (at + size > end || count > 20000) return 'damaged';
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (at + 46 > end || v.getUint32(at, true) !== 0x02014b50) return 'damaged';
    const unpacked = v.getUint32(at + 24, true); const nameLen = v.getUint16(at + 28, true); const extra = v.getUint16(at + 30, true); const comment = v.getUint16(at + 32, true);
    if (at + 46 + nameLen > end) return 'damaged';
    if (dec.decode(bytes.subarray(at + 46, at + 46 + nameLen)) === name) return unpacked;
    at += 46 + nameLen + extra + comment;
  }
  return 'missing';
}
export const MAX_UNPACKED_BYTES = 16_000_000;
async function readDocx(bytes: Uint8Array): Promise<DocumentRead> {
  // A password-protected Word file is not a zip at all: it is an older container holding the encrypted package.
  if (starts(bytes, [0xd0, 0xcf, 0x11, 0xe0])) return { ok: false, problem: PROBLEM.locked };
  if (!starts(bytes, [0x50, 0x4b, 0x03, 0x04])) return { ok: false, problem: PROBLEM.mismatch };
  const size = zipEntrySize(bytes, 'word/document.xml');
  if (size === 'damaged') return { ok: false, problem: PROBLEM.damaged };
  if (size === 'missing') return { ok: false, problem: PROBLEM.mismatch };
  if (size > MAX_UNPACKED_BYTES) return { ok: false, problem: PROBLEM.size };
  try {
    const XLSX = await import('xlsx');
    const zip = XLSX.CFB.read(bytes, { type: 'array' });
    const entry = XLSX.CFB.find(zip, 'word/document.xml') ?? zip.FileIndex.find((f, i) => /(^|\/)word\/document\.xml$/.test(zip.FullPaths[i] ?? ''));
    if (!entry?.content) return { ok: false, problem: PROBLEM.mismatch };
    const content = entry.content as unknown as Uint8Array | number[];
    if (content.length > MAX_UNPACKED_BYTES) return { ok: false, problem: PROBLEM.size };
    const paragraphs = docxParagraphs(new TextDecoder('utf-8', { fatal: true }).decode(content instanceof Uint8Array ? content : Uint8Array.from(content)));
    if (!paragraphs) return { ok: false, problem: PROBLEM.damaged };
    const text = paragraphs.join('\n\n');
    if (!text.trim()) return { ok: false, problem: PROBLEM.empty };
    return { ok: true, kind: 'docx', text, note: 'Only the main text of the Word document is read: not headers, footers, footnotes, comments or text boxes.' };
  } catch { return { ok: false, problem: PROBLEM.damaged }; }
}

export async function readDocumentText(file: File, loadPdf: () => Promise<PdfModule> = appPdf): Promise<DocumentRead> {
  const kind = kindOf(file.name);
  if (!kind) return { ok: false, problem: PROBLEM.type };
  if (file.size > MAX_DOCUMENT_BYTES) return { ok: false, problem: PROBLEM.size };
  let bytes: Uint8Array;
  try { bytes = await bytesOf(file); } catch { return { ok: false, problem: PROBLEM.damaged }; }
  if (bytes.length > MAX_DOCUMENT_BYTES) return { ok: false, problem: PROBLEM.size };
  if (!bytes.length) return { ok: false, problem: PROBLEM.empty };
  if (kind === 'pdf') return readPdf(bytes, loadPdf);
  if (kind === 'docx') return readDocx(bytes);
  // A text file holding another kind of file (a renamed PDF, Word file or picture) is refused rather than shown as noise.
  if (bytes.includes(0) || starts(bytes, [0x25, 0x50, 0x44, 0x46]) || starts(bytes, [0x50, 0x4b, 0x03, 0x04])) return { ok: false, problem: PROBLEM.mismatch };
  let text: string;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return { ok: false, problem: PROBLEM.damaged }; }
  if (!text.trim()) return { ok: false, problem: PROBLEM.empty };
  return { ok: true, kind: 'text', text };
}
