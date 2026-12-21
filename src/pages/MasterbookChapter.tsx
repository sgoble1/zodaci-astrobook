import { useSession } from '@/hooks/useLibrary';
import { LoadFailed } from '@/components/common/LoadFailed';
import { withPlates } from '@/content/plates';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import { privateImage } from '@/content/privateAssets';
import remarkGfm from 'remark-gfm';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { loadIndex, type MbEntry } from './Masterbook';
import { CopyLinkButton } from '@/components/common/CopyLinkButton';
import { BUILT_IN_SOURCES } from '@/content/sources';
import { loadLibraryIndex } from '@/lib/corpus';
import { SummarisePanel, toPassages } from '@/components/common/SummarisePanel';
import { loadProtectedText } from '@/lib/protectedContent';
import { useOwnsEdition } from '@/lib/editionSharing';
import { ShareChapterButton, SharedByNote } from '@/components/sharing/EditionSharing';
import { ReadingInsights } from '@/components/readings/ReadingInsights';
import { useMyBirth } from '@/lib/myBirth';

// Owner-only, so the chart engine loads only for the owner.
const CorrectionNotes = lazy(() => import('@/components/readings/CorrectionNotes'));

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

export default function MasterbookChapter() {
  const { id = '' } = useParams();
  const owns = useOwnsEdition('april');
  const birth = useMyBirth();
  const session = useSession();
  const [entries, setEntries] = useState<MbEntry[]>([]);
  const [text, setText] = useState<string | null>(null);
  useEffect(() => { loadIndex().then(setEntries).catch(() => setEntries([])); }, []);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setText(null); setFailed(false); loadProtectedText('masterbook', `${id}.md`).then(t => setText(withPlates(t))).catch(() => setFailed(true)); }, [id, attempt]);
  useEffect(() => {
    if (text && window.location.hash) setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, [text]);

  const i = entries.findIndex(e => e.id === id);
  const e = entries[i]; const prev = entries[i - 1]; const next = entries[i + 1];
  const [libFile, setLibFile] = useState<string | null>(null);
  useEffect(() => { if (e?.doc) loadLibraryIndex().then(l => setLibFile(l.find(d => d.id === e.doc)?.fileName ?? null)).catch(() => setLibFile(null)); }, [e?.doc]);
  const src = e?.doc ? BUILT_IN_SOURCES.find(s => s.fileName === libFile) : BUILT_IN_SOURCES.find(s => /Masterbook/.test(s.fileName));
  const body = useMemo(() => (text ?? '').replace(/<!-- page (\d+) -->/g, (_m, n) => `\n\n###### Page ${n}\n\n`), [text]);
  const toc = useMemo(() => (text ?? '').split('\n').filter(l => l.startsWith('### ')).map(l => l.slice(4)), [text]);

  if (failed) return <div className="space-y-4"><Link to="/masterbook" className="text-xs font-smallcaps text-muted-foreground hover:text-foreground">← Masterbook contents</Link><LoadFailed what="This chapter" onRetry={() => setAttempt(a => a + 1)} /></div>;
  if (text === '') return <p>Section not found. <Link className="underline" to="/masterbook">Back to the Masterbook</Link></p>;

  return (
    <div className={`grid gap-10 xl:grid-cols-[minmax(0,1fr)_220px] ${toc.length > 1 ? '2xl:-mx-20 2xl:gap-8 2xl:grid-cols-[13rem_minmax(0,1fr)_14rem]' : '2xl:grid-cols-[minmax(0,1fr)_15rem]'}`}>
      <article className="min-w-0 2xl:order-2">
        <Link to="/masterbook" className="text-xs font-smallcaps text-muted-foreground hover:text-foreground">← Masterbook contents</Link>
        {e && <>
          <div className="font-label text-xs tracking-[0.16em] text-primary mt-4">{e.part} · {e.label}</div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl mt-2">{e.title}</h1>
            <CopyLinkButton />
          </div>
          {owns !== undefined && <div className="mt-3">{owns ? <ShareChapterButton edition="april" chapter={{ id: e.id, title: e.title }} /> : <SharedByNote ownerName="April" scope="edition" />}</div>}
        </>}
        <div className="gold-rule my-6" />
        {text && e && <SummarisePanel key={id} title={e.title} passages={toPassages(text, src?.title ?? 'Masterbook', `${e.label} · ${e.title}`, `/masterbook/${e.id}`)} />}
        {text === null ? <p className="text-muted-foreground">Opening the page…</p> : (
          <div className="mb-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={url => {
              // Only edition-loaded JPEG plates may bypass Markdown's data-URL block.
              for (let n = 2; n <= 16; n++) {
                if (url.startsWith('data:image/jpeg;base64,') && url === privateImage(`plates/plate-${String(n).padStart(2, '0')}.jpg`)) return url;
              }
              return defaultUrlTransform(url);
            }} components={{
              h3: ({ children }) => { const t = String(children); return <h3 id={slug(t)} className="scroll-mt-24">{children}</h3>; },
                          h6: ({ children }) => { const n = String(children).replace(/\D/g, ''); return <h6 id={`p${n}`} className="scroll-mt-24 font-label text-[10px] tracking-[0.14em] text-primary border-t border-border pt-3 mt-8 flex justify-between"><span>{children}</span>{src && <Link to={`/masterbook/pdf/${encodeURIComponent(src.id)}?page=${n}`} className="underline">View this page in the app</Link>}</h6>; },
            }}>{body}</ReactMarkdown>
          </div>
        )}
        {text && <ReadingInsights content={text} sections={toc.length} className="mt-10 2xl:hidden" />}
        {text && owns === true && birth && <Suspense fallback={<p role="status" className="mt-6 text-sm text-muted-foreground">Comparing with your calculated chart…</p>}><CorrectionNotes content={text} birth={birth} className="mt-6" history={session?.user.id ? { area: 'april', chapterKey: id, ownerId: session.user.id } : undefined} /></Suspense>}
        {src && <div className="parchment p-4 mt-10 text-xs text-muted-foreground">
          <span className="font-label tracking-[0.14em] text-primary">Source</span> · {src.title}{e ? ` — ${e.label}: ${e.title}` : ''} · transcribed verbatim. {e?.doc && src ? <Link to={`/masterbook/pdf/${encodeURIComponent(src.id)}?page=${e.page ?? 1}`} className="underline">Open the PDF in the app</Link> : <Link to="/sources" className="underline">View or download the original</Link>} · <Link to={`/ask${e?.doc ? `?doc=${e.doc}` : '?doc=masterbook'}`} className="underline">Ask about this document</Link>
        </div>}
        <nav className="flex justify-between gap-4 mt-8">
          {prev ? <Link to={`/masterbook/${prev.id}`} className="parchment p-3 flex items-center gap-2 text-sm max-w-[48%]"><ChevronLeft className="w-4 h-4 shrink-0" /><span className="truncate">{prev.title}</span></Link> : <span />}
          {next && <Link to={`/masterbook/${next.id}`} className="parchment p-3 flex items-center gap-2 text-sm max-w-[48%] text-right"><span className="truncate">{next.title}</span><ChevronRight className="w-4 h-4 shrink-0" /></Link>}
        </nav>
      </article>
      {toc.length > 1 && <details className="xl:hidden parchment p-4 h-fit"><summary className="cursor-pointer font-label text-xs tracking-[0.16em] text-primary">On this page</summary><div className="mt-3 space-y-2">{toc.map(t => <a key={t} href={`#${slug(t)}`} className="block text-sm text-muted-foreground hover:text-foreground">{t}</a>)}</div></details>}
      {toc.length > 1 && (
        <aside className="hidden xl:block 2xl:order-1">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto text-xs space-y-1">
            <div className="font-label text-[10px] tracking-[0.14em] text-primary mb-2">On this page</div>
            {toc.map(t => <a key={t} href={`#${slug(t)}`} className="block text-muted-foreground hover:text-foreground leading-snug py-0.5">{t}</a>)}
          </div>
        </aside>
      )}
      {text && <div className="hidden 2xl:order-3 2xl:block"><ReadingInsights content={text} sections={toc.length} sticky /></div>}
    </div>
  );
}
