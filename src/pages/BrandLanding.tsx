import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Link } from 'react-router-dom';
import { VoyagerOpening } from '@/components/observatory/VoyagerOpening';
import discovery from '@/assets/voyager/discovery-observatory.png.asset.json';
import { PaintedPlate } from '@/components/art/PaintedPlate';
import { PAINTED } from '@/content/paintedArt';
import { CalculationTrust } from '@/components/common/CalculationTrust';
import { ArrowRight, Check } from 'lucide-react';
import { SpotArt, type SpotKind } from '@/components/art/SpotArt';
import { PublicHeader } from '@/components/brand/PublicHeader';
import { Button } from '@/components/ui/button';
import { SampleChartDemo } from '@/components/brand/SampleChartDemo';
import { SampleBook } from '@/components/books/SampleBookReader';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { GlobalFooter } from '@/components/brand/GlobalFooter';
import { ContactForm } from '@/components/brand/ContactForm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PLAN_NAME, PLAN_PRICE, CREDIT_ALLOWANCE } from '@/lib/plans';
import { BOOK_VERSIONS, money } from '@/lib/books';
import { PanelTitle, StatusLight } from '@/components/observatory/Observatory';
import { HeroSlideshow, ChartMapSlide, LookUpSlide, PressSlide, ArtSlide } from '@/components/observatory/HeroSlides';
import { MottoRail, ForecastPlate, type MottoLink, ExplorePoster, DestinationTiles, QuotePlate, ArchiveShelf, HowItWorks, ZodiacPlate, TransmissionsPlate, JoinPlate, LessonsTile, PrecisionTile, type Destination } from '@/components/observatory/Mosaic';
import rooftop from '@/assets/home/rooftop-astronomers.jpg';
import stargazer from '@/assets/home/stargazer-field-guide.jpg';
import { BookIcon, ChartWheelIcon, RingsIcon, TelescopeIcon } from '@/components/icons/RetroIcons';
import { ALL_READINGS } from '@/lib/topicReadings';
import { PersonalizationStory } from '@/components/books/PersonalizationStory';
import { ACADEMY } from '@/content/academy';
import { HOUSE_SYSTEMS } from '@/lib/astro';

const lessonCount = ACADEMY.reduce((n, p) => n + p.lessons.length, 0);

/** Product facts only — counted from the app itself, never invented usage numbers. */
const FACTS: [string, string][] = [
  [String(ALL_READINGS.length), 'readings written from your chart'],
  [String(HOUSE_SYSTEMS.length), 'house systems to compare'],
  [String(lessonCount), 'free Academy lessons'],
  ['Free', 'to begin — no trial clock'],
];

const PILLARS = [
  { art: 'chart' as SpotKind, title: 'Worked out from astronomy', text: 'Planets, houses and angles are calculated for the minute and place you were born, using the historical time zone for that town.' },
  { art: 'written' as SpotKind, title: 'Written for one chart', text: 'Each reading combines your signs, houses, aspects and rulers, and says which placement every paragraph comes from.' },
  { art: 'honest' as SpotKind, title: 'Clear about uncertainty', text: 'If your birth time is unknown, we say which placements could change. Calculations, interpretation and your own notes are labelled separately.' },
  { art: 'private' as SpotKind, title: 'Private by default', text: 'Your chart, readings and conversations stay in your account. Nobody else sees them unless you share them.' },
];

const FEATURE_ART: SpotKind[] = ['book', 'year', 'radio', 'compass', 'astrobook', 'tv'];
const FEATURES: [string, string, string][] = [
  [`${ALL_READINGS.length} readings`, 'Chapters written from your own placements.', '/learn#guides'],
  ['Personal forecasts', 'Transits to your chart over the coming weeks.', '/forecast'],
  ['Ask the Sources', 'Questions answered from your chart and our reference library, with citations.', '/start'],
  ['Life Compass', 'Six areas of life, read from today’s transits to your chart.', '/start'],
  ['AstroBooks', 'Your chart, printed and bound as a book.', '/astrobook'],
  ['Current Chapter', 'What today’s sky is touching in your chart.', '/start'],
];

/** Motto words on the left rail; each one opens a real page. */
const MOTTO: MottoLink[] = [
  ['Discover', '/learn', 'Free lessons & guides'],
  ['Explore', '/start', 'Your own birth chart'],
  ['Understand', '/demo', 'A sample edition, inside out'],
  ['Connect', '/compatibility', 'Two charts, side by side'],
  ['Create', '/astrobook', 'AstroBooks & AstroComics'],
  ['Read', '/astrocomic', 'Your chart as an illustrated story'],
  ['Evolve', '/pricing', 'Go deeper with Pro'],
];

const DESTINATIONS: Destination[] = [
  { to: '/start', title: 'Birth charts', text: 'Calculated for your birth minute', cta: 'Explore charts', icon: ChartWheelIcon },
  { to: '/astrobook', title: 'AstroBooks', text: 'Your chart as a printed book', cta: 'View AstroBooks', icon: BookIcon },
  { to: '/compatibility', title: 'Relationships', text: 'Two charts, side by side', cta: 'Compare charts', icon: RingsIcon },
  { to: '/learn#forecasts', title: 'Forecasts', text: 'Today’s sky and the month ahead', cta: 'See the sky', icon: TelescopeIcon },
  { to: '/astrocomic', title: 'AstroComic', text: 'Your chart as an illustrated digest', cta: 'Read a sample', icon: BookIcon },
];

const STATIONS = [
  { key: 'products', to: '/astrobook', title: 'Books & Comics', text: 'Your chart in bound archival editions' },
  { key: 'calculators', to: '/start', title: 'Calculators & Tools', text: 'Chart, ephemeris, retrogrades, BaZi' },
  { key: 'academy', to: '/learn', title: 'Learn & Academy', text: 'Lessons, Compendium and sources' },
  { key: 'members', to: '/dashboard', title: 'Members', text: 'Your readings, audio and private rooms' },
] as const;

export default function BrandLanding() {
  const sampleFirst = useSiteSettings().flags.sampleResults;
  usePageMeta('Zodaci — Astral Research Authority', 'Zodaci is a personal observatory: your birth chart calculated with astronomical precision, readings written for you, forecasts, and AstroBooks. Free to begin, private by default.');
  const fromBook = Math.min(...BOOK_VERSIONS.map(v => v.price));
  const plans = [
    { key: 'free' as const, price: '$0', note: 'Free forever', points: ['Your full calculated chart', 'Two complete readings', `${CREDIT_ALLOWANCE.free} AI credits a month`] },
    { key: 'full' as const, price: PLAN_PRICE.full.month, note: `or ${PLAN_PRICE.full.year}`, points: [`All ${ALL_READINGS.length} chapter readings`, 'Timing, numerology, Ba Zi and Feng Shui', `${CREDIT_ALLOWANCE.full} AI credits a month`] },
    { key: 'creator' as const, price: PLAN_PRICE.creator.month, note: `or ${PLAN_PRICE.creator.year}`, points: ['Everything in Pro', 'Personal podcasts and new chapters', `${CREDIT_ALLOWANCE.creator} AI credits a month`] },
  ];
  const slides = [
    {
      id: 'map', label: 'Map the stars',
      content: <VoyagerOpening title={<>Zodaci.<br />Your whole sky.</>} script="Map the stars. Understand yourself." text="See how your whole birth chart fits together, through thoughtful readings, illustrated books and tools you can explore." primary={sampleFirst ? { to: '/demo', label: 'Explore sample results' } : { to: '/start', label: 'Generate your birth chart' }} secondary={sampleFirst ? { to: '/start', label: 'Generate your birth chart' } : { to: '/demo', label: 'See a sample edition' }} />,
    },
    {
      id: 'look-up', label: 'Look up',
      content: <LookUpSlide heading="h2" title="Look up. It's all written there." script="The sky at your birth, read for you." text="The sky at your exact birth moment, calculated, read and kept in your own archive." cta={{ to: '/start', label: 'Generate your birth chart' }} secondary={{ to: '/learn', label: 'Start learning' }} />,
    },
    {
      id: 'press', label: 'Take the sky home',
      content: <PressSlide title={<>Take the<br />sky home.</>} script="Your sky, bound in print."
        text={<>An AstroBook is your birth chart written out as a book. Every chapter is worked out from the minute and place you were born, so no two copies say the same thing. AstroComic draws the same chart as an illustrated story.</>}
        points={['Your name and birth details on the cover', `Five editions, from a ${money(fromBook)} PDF to linen hardcover`, 'Printed to order and shipped free in the US']}
        book={{ to: '/astrobook', label: 'Browse AstroBooks' }} comic={{ to: '/astrocomic', label: 'Meet AstroComic' }} />,
    },
    {
      id: 'cartographer', label: 'The Cartographer',
      content: <ChartMapSlide heading="h2" title={<>Map the stars.<br />Understand yourself.</>} script="Your sky, mapped." lines={['Calculated from your birth moment', 'Read and written for you alone', 'Kept private in your own archive']} cta={{ to: '/start', label: 'Generate your birth chart' }} secondary={{ to: '/demo', label: 'See a sample edition' }} />,
    },
    {
      id: 'precision', label: 'Astronomy-grade precision',
      content: <ArtSlide art={{ src: rooftop, alt: 'Two 1950s astronomers on an observatory rooftop at night: one looks through a brass telescope, the other holds a clipboard beside an easel with a zodiac wheel', width: 1400, height: 933 }}
        eyebrow="Our craft" title={<><span className="whitespace-nowrap">Astronomy-grade</span> precision.<br /><span className="whitespace-nowrap">Plain-language</span> depth.</>} script="Worked out first, written second."
        text="We work out your chart from the minute and place you were born, with the time-zone rules your town kept that day. Every reading is then written in plain words and names the placement it comes from."
        cta={{ to: '/start', label: 'Start your chart' }} secondary={{ to: '/astrobook', label: 'Get your AstroBook' }} />,
    },
    {
      id: 'field-guide', label: 'Field guide to the stars',
      content: <ArtSlide art={{ src: stargazer, alt: 'A 1950s woman astronomer in a cream lab coat holds a red field guide and points up at a red starburst, with domed observatories and a brass telescope behind her', width: 900, height: 1350 }}
        eyebrow="The Academy" title={<>Your field guide<br />to the stars.</>} script="Free lessons, plain words."
        text={<>{lessonCount} short lessons and illustrated guides take you from the twelve signs to reading your own transits. No account needed to start.</>}
        cta={{ to: '/learn', label: 'Start learning' }} secondary={{ to: '/forecast', label: 'Read today’s sky' }} />,
    },
    {
      id: 'observatory', label: 'Inside the observatory',
      content: <ArtSlide art={{ ...PAINTED.dome, width: 1600, height: 900 }}
        eyebrow="Zodaci Astral Research Authority" title={<>Charted by hand,<br />checked by math.</>} script="The whole observatory, open to you."
        text="Books, comics, calculators, lessons and your private member rooms, all worked from the same calculated sky."
        cta={{ to: '/start', label: 'Start your chart' }} secondary={{ to: '/about', label: 'How Zodaci works' }} />,
    },
  ];
  return <div className="brand-site public-experience min-h-screen text-foreground">
    <a href="#brand-main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-background focus:p-3">Skip to content</a>
    <PublicHeader />
    <main id="brand-main" className="mosaic mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
      <div className="mosaic-top">
        <div className="mosaic-left"><MottoRail className="mosaic-rail" links={MOTTO} tagline="Your personal guide to the stars — and to yourself." /></div>
        <HeroSlideshow className="mosaic-hero" label="Zodaci highlights" slides={slides} />
        <div className="mosaic-right"><ExplorePoster className="mosaic-poster" to="/learn" /><ForecastPlate /></div>
      </div>

      <DestinationTiles label="Main destinations" items={DESTINATIONS} />

      <section aria-labelledby="live-h" className="obs-panel p-5 sm:p-8"><PanelTitle eyebrow="Astral Mapping Center" live><span id="live-h">Live chart</span></PanelTitle><SampleChartDemo />
        <div className="mt-6 flex flex-wrap items-center gap-3"><Sheet><SheetTrigger asChild><Button variant="outline">Read the sample AstroBook chapters</Button></SheetTrigger><SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl"><SheetHeader><SheetTitle>Sample AstroBook chapters</SheetTitle><SheetDescription>A fictional reader’s full calculated chapters, with ordinary-language explanations, a glossary and reflections. Yours is written from your own chart.</SheetDescription></SheetHeader><div className="mt-6"><SampleBook cta={<Button asChild><Link to="/auth?next=/start">Start your own chart</Link></Button>} /></div></SheetContent></Sheet><Button asChild><Link to="/auth?next=/start">Start your own chart</Link></Button></div></section>

      <section aria-label="Observatory stations" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATIONS.map(st => <Link key={st.to} to={st.to} className="group block">
          <PaintedPlate {...PAINTED.stations[st.key]} shape="station"><span className="block font-label text-lg text-foreground">{st.title}</span><span className="block text-sm text-muted-foreground">{st.text}</span></PaintedPlate>
        </Link>)}
      </section>

      <div className="mosaic-trio">
        <LessonsTile />
        <section className="voyager-publication-note space-y-4"><h2 className="text-2xl">Keep the whole reading.</h2><p className="text-sm leading-relaxed text-muted-foreground">AstroBook binds your chart facts, chapters and engraved plates into one edition. AstroComic gives the same calculated sky a fictional illustrated story.</p><div className="flex flex-wrap gap-3"><Button asChild><Link to="/astrobook">Open AstroBook</Link></Button><Button asChild variant="outline"><Link to="/astrocomic">Read AstroComic</Link></Button></div></section>
        <PrecisionTile />
      </div>

      <div className="mosaic-split-1-2">
        <QuotePlate art="magnifier" quote="We check every position twice, name our sources, and never make up details about anyone’s life." by="How we work" />
        <ArchiveShelf />
      </div>

      <section className="voyager-welcome-section space-y-6" aria-labelledby="voyager-discovery"><div className="grid gap-6 md:grid-cols-2"><h2 id="voyager-discovery" className="text-3xl">A working observatory.<br />A place to return to.</h2><p className="text-muted-foreground leading-relaxed">Begin with the calculated chart. Follow a question into a reading, a lesson or an illustrated book. Your notes and conversations remain in your account.</p></div><img src={discovery.url} alt="Engraved researchers studying books and chart geometry beside a hilltop observatory" width={1916} height={821} loading="lazy" className="voyager-discovery-banner" /></section>
      <HowItWorks />

      <PersonalizationStory />

      <ZodiacPlate />



      <section aria-label="Zodaci at a glance" className="obs-panel"><dl className="grid grid-cols-2 gap-5 px-5 py-6 lg:grid-cols-4">{FACTS.map(([n, l]) => <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-3xl text-primary">{n}</dd><dd aria-hidden className="text-sm text-muted-foreground">{l}</dd></div>)}</dl></section>

      <section aria-labelledby="feat-h" className="obs-panel p-5 sm:p-8"><PanelTitle eyebrow="Inside the observatory"><span id="feat-h">What you can do</span></PanelTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map(([t, d, to], i) => <Link key={t} to={to} className="atomic-box group"><SpotArt kind={FEATURE_ART[i]} className="atomic-box-art" /><h3 className="font-label text-lg">{t}</h3><p className="mt-2 text-sm text-muted-foreground">{d}</p><p className="mt-3 font-label text-xs text-accent">Explore →</p></Link>)}</div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{PILLARS.map(({ art, title, text }) => <div key={title} className="atomic-box"><SpotArt kind={art} className="h-20 w-20" /><h3 className="text-lg">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>)}</div>
      </section>

      <div className="obs-panel p-5 sm:p-8"><CalculationTrust /></div>
      <section id="pricing" aria-labelledby="price-h" className="obs-panel p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4"><PanelTitle eyebrow="Membership"><span id="price-h">Start free. Go deeper when you’re ready.</span></PanelTitle><Button asChild variant="outline"><Link to="/pricing">Compare plans<ArrowRight /></Link></Button></div>
        <div className="grid gap-5 md:grid-cols-3">{plans.map(p => <div key={p.key} className={`rounded-md border p-6 flex flex-col ${p.key === 'full' ? 'border-primary' : 'border-border'}`}><h3 className="font-label text-xl">{PLAN_NAME[p.key]}</h3><p className="mt-3"><span className="font-display text-3xl">{p.price.replace('/month', '')}</span>{p.key !== 'free' && <span className="text-muted-foreground"> /month</span>}</p><p className="text-xs text-muted-foreground">{p.note}</p><ul className="mt-5 flex-1 space-y-2 text-sm">{p.points.map(t => <li key={t} className="flex gap-2"><Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{t}</li>)}</ul><Button asChild className="mt-6" variant={p.key === 'full' ? 'primary' : 'outline'}><Link to={p.key === 'free' ? '/start' : `/pricing?plan=${p.key === 'full' ? 'pro' : 'cosmic'}`}>{p.key === 'free' ? 'Start for free' : `Choose ${PLAN_NAME[p.key]}`}</Link></Button></div>)}</div>
      </section>

      <div className="mosaic-split-1-1">
        <TransmissionsPlate />
        <JoinPlate />
      </div>

      <section id="contact" aria-labelledby="contact-h" className="obs-panel p-5 sm:p-8"><div className="grid gap-10 md:grid-cols-2"><div><StatusLight label="Desk open" /><h2 id="contact-h" className="mt-3 font-label text-2xl">Write to the observatory</h2><p className="mt-4 max-w-md leading-relaxed text-muted-foreground">Questions about your chart, an AstroBook or AstroComic order? Send a note to the Zodaci team.</p></div><ContactForm /></div></section>
    </main><GlobalFooter />
  </div>;
}
