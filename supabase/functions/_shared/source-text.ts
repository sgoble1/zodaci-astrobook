/* eslint-disable @typescript-eslint/no-explicit-any */
// deno-lint-ignore-file no-explicit-any
// Source passages are located by a server-known document (a Masterbook chapter, a source-library document or the
// reader's own upload) and their text is read from the server's own copy. What the browser sends is only a pointer:
// its wording must be found, word for word, inside that document, and its labels are replaced by the server's.
// Text that is altered, out of date or from a document the caller cannot open never reaches a model or a saved result.
import { type Passage, resolveSourceScope, type ScopeResult, scopeStillAllowed, type SourceScope, validPassages } from "./source-scope.ts";

export type SourceRef = { area: "masterbook" | "library" | "upload"; doc: string; part: number | null };
type Part = { loc: string; text: string };
type Doc = { source: string; parts: Part[] };
export type TextResult = { ok: true; passages: Passage[] } | { ok: false; status: 400 | 503; error: string };
export type VerifiedSources = { ok: true; scope: SourceScope; snapshot: Record<string, unknown>; passages: Passage[] } | { ok: false; status: 400 | 403 | 503; error: string };

export const UNREADABLE = "The source passages could not be read. Reopen the source and try again.";
export const MISMATCH = "Those passages no longer match the saved source. Reopen the source and try again.";
export const SOURCES_CHANGED = "Access to those sources changed while this was being made, so it was not saved. You were not charged.";
const UNCHECKED = "The sources could not be opened just now. Please try again.";

const UPLOAD = /^\/masterbook\/u\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:#s(\d{1,4}))?$/i;
const CHAPTER = /^\/masterbook\/([A-Za-z0-9._-]{1,120})(?:#[\w.-]{0,80})?$/;
const LIBRARY = /^\/sources\/read\/([A-Za-z0-9._-]{1,120})(?:#u(\d{1,5}))?$/;

/** The document a passage link points at, or null when the link names nothing the server can look up. */
export function passageRef(href: unknown): SourceRef | null {
  if (typeof href !== "string" || href.length > 300) return null;
  const up = href.match(UPLOAD); if (up) return { area: "upload", doc: up[1].toLowerCase(), part: up[2] === undefined ? null : Number(up[2]) };
  const lib = href.match(LIBRARY); if (lib) return { area: "library", doc: lib[1], part: lib[2] === undefined ? null : Number(lib[2]) };
  const ch = href.match(CHAPTER); if (ch && ch[1] !== "u" && !ch[1].includes("..")) return { area: "masterbook", doc: ch[1], part: null };
  return null;
}

/** Same reduction the reader pages apply before splitting text into passages: emphasis marks dropped, spacing collapsed. */
export const plain = (s: string) => s.replace(/[*>#\\]/g, "").replace(/\s+/g, " ").trim();
const label = (s: unknown, fallback: string) => (typeof s === "string" ? s.replace(/\p{Cc}+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 160) : "") || fallback;

let archive: Promise<Record<string, Record<string, string>>> | null = null;
/** Reads April's source archive. Loaded only when a request actually carries source passages. Tests replace `file`. */
export const sourceDocs = {
  file: async (area: "masterbook" | "library", file: string): Promise<string | null> => {
    archive ??= (async () => {
      const { ARCHIVE_GZ_B64 } = await import("./source-archive.ts");
      const packed = Uint8Array.from(atob(ARCHIVE_GZ_B64), c => c.charCodeAt(0));
      return JSON.parse(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
    })().catch(e => { archive = null; throw e; });
    const text = (await archive)[area]?.[file];
    return typeof text === "string" ? text : null;
  },
};

async function loadDoc(sb: any, ref: SourceRef, index: Map<string, any[]>): Promise<Doc | null> {
  if (ref.area === "upload") {
    // The caller's own session decides which uploads exist for them; nothing is read with elevated rights.
    const { data, error } = await sb.from("library_items").select("id,title,sections,owner_id,shared_with_space").eq("id", ref.doc).eq("kind", "masterbook").maybeSingle();
    if (error) throw new Error("upload lookup failed");
    if (!data || !Array.isArray(data.sections)) return null;
    // An admin role can list every upload; it still may not use another member's private upload as a source.
    const me = (await sb.auth.getUser())?.data?.user?.id;
    if (!me || (data.owner_id !== me && data.shared_with_space !== true)) return null;
    return { source: label(data.title, "Your upload"), parts: data.sections.filter((s: any) => s && typeof s.text === "string").map((s: any) => ({ loc: label(s.title, "Section"), text: s.text })) };
  }
  let list = index.get(ref.area);
  if (!list) { const raw = await sourceDocs.file(ref.area, "index.json"); const parsed = raw ? JSON.parse(raw) : []; list = Array.isArray(parsed) ? parsed : []; index.set(ref.area, list); }
  const entry = list.find(e => e && e.id === ref.doc);
  if (!entry) return null;
  if (ref.area === "masterbook") {
    const md = await sourceDocs.file("masterbook", `${ref.doc}.md`);
    return md === null ? null : { source: "Masterbook", parts: [{ loc: label(`${entry.label ?? ""} · ${entry.title ?? ""}`.replace(/^ · | · $/g, ""), "Chapter"), text: md }] };
  }
  const raw = await sourceDocs.file("library", `${ref.doc}.json`);
  if (raw === null) return null;
  const units = JSON.parse(raw);
  if (!Array.isArray(units)) return null;
  return { source: label(String(entry.fileName ?? "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " "), "Source document"), parts: units.filter((u: any) => u && typeof u.text === "string").map((u: any) => ({ loc: label(u.loc, "Page"), text: u.text })) };
}

/**
 * Replaces browser-supplied passage text and labels with the server's own. Call only after resolveSourceScope has
 * allowed the passages: this step proves the wording, not the permission.
 */
export async function resolvePassageText(sb: any, passages: Passage[]): Promise<TextResult> {
  try {
    const docs = new Map<string, { doc: Doc | null; plain: string[] }>(); const index = new Map<string, any[]>();
    const seen = new Set<number>(); const out: Passage[] = [];
    for (const p of passages) {
      const ref = passageRef(p.href);
      if (!ref || !Number.isSafeInteger(p.n) || p.n < 1 || p.n > 99 || seen.has(p.n)) return { ok: false, status: 400, error: UNREADABLE };
      seen.add(p.n);
      const key = `${ref.area}:${ref.doc}`;
      let held = docs.get(key);
      if (!held) { const doc = await loadDoc(sb, ref, index); held = { doc, plain: doc ? doc.parts.map(x => plain(x.text)) : [] }; docs.set(key, held); }
      if (!held.doc) return { ok: false, status: 400, error: UNREADABLE };
      const want = plain(p.text);
      if (!want) return { ok: false, status: 400, error: UNREADABLE };
      // A link that names one part (a page or section) is checked against that part only.
      const where = ref.part === null ? held.plain.findIndex(t => t.includes(want)) : (held.plain[ref.part]?.includes(want) ? ref.part : -1);
      if (where < 0) return { ok: false, status: 400, error: MISMATCH };
      out.push({ n: p.n, source: held.doc.source, loc: held.doc.parts[where].loc, text: want, href: p.href });
    }
    return { ok: true, passages: out };
  } catch { return { ok: false, status: 503, error: UNCHECKED }; }
}

/** Permission first, then wording. An empty list means "answer from the chart" and opens nothing. */
export async function verifiedSources(sb: any, raw: unknown, max = 40): Promise<VerifiedSources> {
  const list = validPassages(raw);
  if (!list || list.length > max) return { ok: false, status: 400, error: UNREADABLE };
  const access: ScopeResult = await resolveSourceScope(sb, list);
  if (!access.ok) return access;
  if (!list.length) return { ok: true, scope: access.scope, snapshot: access.snapshot, passages: [] };
  const text = await resolvePassageText(sb, list);
  if (!text.ok) return text;
  const scope = { ...access.scope, passages: text.passages } as SourceScope;
  return { ok: true, scope, snapshot: { ...access.snapshot, verifiedText: true }, passages: text.passages };
}

/** Before a result is saved or handed over: the permission still holds and the wording is still what the source says. */
export async function sourcesStillCurrent(sb: any, scope: SourceScope): Promise<boolean> {
  if (scope.kind === "chart") return true;
  if (!(await scopeStillAllowed(sb, scope))) return false;
  return (await resolvePassageText(sb, scope.passages)).ok;
}

export const passageBlock = (passages: Passage[], maxChars: number) => passages.map(p => `[${p.n}] (${p.source} — ${p.loc})\n${p.text.slice(0, maxChars)}`).join("\n\n");
