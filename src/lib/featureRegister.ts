/**
 * One feature register for the whole product. The investor page, the developer
 * "Next implementations" board and the Part 28 reference read from here so a
 * feature never shows two different statuses.
 */
export type FeatureStatus = 'Live' | 'Partial' | 'Planned' | 'Blocked';
export type Impact = 'High' | 'Medium' | 'Later';
export interface Feature { id: string; area: string; name: string; status: FeatureStatus; impact: Impact; detail: string; blocker?: string }

export const FEATURES: Feature[] = [
  // Charts & calculation
  { id: 'chart-engine', area: 'Charts & calculation', name: 'Natal chart engine', status: 'Live', impact: 'High', detail: 'Planets, houses, angles, nodes and Chiron from an astronomical ephemeris, with historical time zones and daylight saving. Ceres, Pallas, Juno and Vesta appear only on the fictional demo charts.' },
  { id: 'unknown-time', area: 'Charts & calculation', name: 'Unknown birth time handling', status: 'Live', impact: 'High', detail: 'Houses and Rising are marked uncertain instead of silently assuming midnight.' },
  { id: 'other-systems', area: 'Charts & calculation', name: 'Other Systems', status: 'Live', impact: 'Medium', detail: 'Vedic, Chinese Ba Zi, numerology, Feng Shui, Flying Stars, Nine Star Ki and Tzolk’in from the same birth data.' },
  { id: 'accuracy-15', area: 'Charts & calculation', name: '15-point accuracy regression', status: 'Live', impact: 'High', detail: '15 charts (13 public moments plus both founders) checked point by point against the Swiss Ephemeris within 0.1°: Sun to Pluto, mean node, Chiron, Ascendant, Midheaven, 12 Placidus cusps, retrograde flags, Part of Fortune, polar and southern-hemisphere houses. Public moments rerun live at /accuracy.' },
  { id: 'profection-wheel', area: 'Charts & calculation', name: 'Interactive 12-spoke profection wheel', status: 'Live', impact: 'Medium', detail: 'Age 0–100 slider on /profection, traditional whole-sign time lord, natal occupants and current ruler motion. Birth time required; existing Pro access retained.' },
  { id: 'bazi-loshu', area: 'Charts & calculation', name: 'BaZi Four Pillars and Lo Shu grid views', status: 'Live', impact: 'Medium', detail: 'Pillars, Lo Shu arrows and a seasonal hidden-stem support weighting without AI. The hidden stems of all twelve branches are checked against an independent library; the weights are a disclosed convention shown line by line, and no universal strong or weak verdict is claimed.' },
  { id: 'solar-return', area: 'Charts & calculation', name: 'Solar Return & relocation', status: 'Live', impact: 'Medium', detail: 'Exact solar-longitude return, manual relocation coordinates, house fallback and natal/return bi-wheel at /solar-return. Unknown times retain provisional Sun and omit angles.' },
  { id: 'progressions', area: 'Charts & calculation', name: 'Secondary progressions', status: 'Live', impact: 'Later', detail: 'A day for a year at /progressions: the ten progressed planets beside their birth positions, sign and direction changes and the progressed Moon phase for any date, checked against Swiss Ephemeris reference values within 0.1°. Progressed angles and houses are not calculated; without a birth time the Moon and phase are marked approximate.' },
  { id: 'chart-dynamics', area: 'Charts & calculation', name: 'Jones shapes, nodes & speeds', status: 'Live', impact: 'Medium', detail: 'Seven explicit geometric Jones shape definitions, mean/true node switch saved per member (display only), daily speeds and near-station indicators at /chart-dynamics. Threshold conventions are disclosed.' },
  { id: 'radar-tone', area: 'Charts & calculation', name: 'Retrograde Guide tone for the calendar', status: 'Planned', impact: 'Later', detail: 'The natal part of the Retrograde Guide already follows the saved reading tone (Oracle, Educational, Professional). The passing-cycle calendar has one plain wording; a Gentle, Direct or Strategic set has not been written.', blocker: 'Owner decision: reuse the three existing tones or add a second set' },
  { id: 'asteroid-degrees', area: 'Charts & calculation', name: 'Licensed asteroid tables and Sabian Symbols', status: 'Blocked', impact: 'Later', detail: 'Extra points and degree symbols.', blocker: 'Licensing permissions' },
  { id: 'calc-trust', area: 'Charts & calculation', name: 'How we calculate, explained', status: 'Live', impact: 'High', detail: 'Plain account of the ephemeris, Swiss Ephemeris checks, historical time zones and the multi-tradition method on home, pricing, books and investors.' },
  // Readings & AI
  { id: 'readings', area: 'Readings & guidance', name: 'Personal readings by plan', status: 'Live', impact: 'High', detail: 'Readings written from each member’s calculated placements, with retry and freshness checks.' },
  { id: 'counselors', area: 'Readings & guidance', name: 'Chart-aware counselors', status: 'Live', impact: 'High', detail: 'Private sessions that replay the full conversation with the verified chart.' },
  { id: 'ask-sources', area: 'Readings & guidance', name: 'Ask the Sources with citations', status: 'Live', impact: 'Medium', detail: 'Every claim links to its source passage.' },
  { id: 'dreams', area: 'Readings & guidance', name: 'Dream Ledger', status: 'Live', impact: 'Medium', detail: 'Dreams logged against that night’s sky; optional one-credit reading.' },
  { id: 'context-flow', area: 'Readings & guidance', name: 'One-question personal context flow', status: 'Live', impact: 'Medium', detail: 'Skippable private focus question, explicit consent, saved chips and deterministic chapter highlights. Members can remove it; chart calculations stay unchanged.' },
  { id: 'placement-library', area: 'Readings & guidance', name: 'Reviewed placement text library', status: 'Partial', impact: 'Later', detail: '280 deterministic blocks: 120 planet-sign, 120 planet-house and 40 aspect combinations. Zero-token calculated chapters are available; authorial review remains outstanding.' },
  // Books & comics
  { id: 'astrobook', area: 'AstroBook & AstroComic', name: 'Six-volume AstroBook builder', status: 'Live', impact: 'High', detail: 'Five editions, cover designer, previews and print-ready PDFs.' },
  { id: 'book-showcase', area: 'AstroBook & AstroComic', name: 'Full-chapter AstroBook showcase', status: 'Live', impact: 'High', detail: 'A page-turning Look inside on the books page: cover and fully paginated calculated chapters, or your own chart when signed in. Cover and end matter are additional to the numbered interior.' },
  { id: 'book-teaser', area: 'AstroBook & AstroComic', name: 'Your calculated AstroBook chapters', status: 'Live', impact: 'High', detail: 'Signed-in members open full calculated chapters from their saved chart on the AstroBook page, with no AI cost; unknown birth times are handled.' },
  { id: 'book-gift', area: 'AstroBook & AstroComic', name: 'Gift an AstroBook', status: 'Partial', impact: 'High', detail: 'Verified-email, live-paid gift claim with recipient-only chart and instant digital reader. Shipping changes are saved for review, not applied to frozen print files. Paid walkthrough and recipient-proof fulfillment remain outstanding.' },
  { id: 'astrocomic', area: 'AstroBook & AstroComic', name: 'AstroComic Issue #1 and preview', status: 'Live', impact: 'High', detail: 'Drawn pages, 3D page-turn preview, read-through and pre-order.' },
  { id: 'comic-switcher', area: 'AstroBook & AstroComic', name: 'My Comic issue archive', status: 'Live', impact: 'Medium', detail: 'Members open each released issue from their archive on My AstroComic.' },
  { id: 'lulu', area: 'AstroBook & AstroComic', name: 'Automated print fulfilment (Lulu)', status: 'Blocked', impact: 'High', detail: 'Book jobs run in sandbox today.', blocker: 'Production credentials and a proofed sample' },
  { id: 'comic-print', area: 'AstroBook & AstroComic', name: 'Comic printing', status: 'Blocked', impact: 'Medium', detail: 'Paused by the owner.', blocker: 'Owner decision' },
  // Demos
  { id: 'demo', area: 'Demos & previews', name: 'Interactive demo walk-through', status: 'Live', impact: 'High', detail: 'Birth details, chart, reading and book with one fictional sample reader.' },
  { id: 'samples', area: 'Demos & previews', name: 'Public book and comic samples', status: 'Live', impact: 'High', detail: 'All samples use the same fictional Collector-cover reader.' },
  // Shop
  { id: 'shop', area: 'Shop & orders', name: 'Shopify storefront and cart', status: 'Live', impact: 'High', detail: 'Products, prices and stock come from Shopify; checkout runs on Shopify.' },
  { id: 'shop-copy', area: 'Shop & orders', name: 'Rewritten product descriptions', status: 'Partial', impact: 'High', detail: 'The owner writes descriptions directly in Shopify; the shop shows them within about 15 minutes.' },
  { id: 'shop-layout', area: 'Shop & orders', name: 'Admin shop layout', status: 'Live', impact: 'Medium', detail: 'Department order is arranged in Zodaci admin; Shopify keeps the product data.' },
  { id: 'variant-paging', area: 'Shop & orders', name: 'All variants loaded', status: 'Live', impact: 'Medium', detail: 'Products with more than 100 variants load every option.' },
  { id: 'shopify-orders', area: 'Shop & orders', name: 'Shopify orders on My Orders', status: 'Blocked', impact: 'Medium', detail: 'Signed webhook handler and owner-linked order view deployed; credentials saved, but live webhook registration fails.', blocker: 'Store-owned app installation/authorization and exact digital variant allowlist' },
  { id: 'emails', area: 'Shop & orders', name: 'Receipts and notification emails', status: 'Partial', impact: 'Medium', detail: 'Verified notify.zodaci.com sender, fixed order-confirmation, gift and approved-comic-release triggers deployed. Live event delivery still needs verification; marketing lists are excluded.' },
  // Membership
  { id: 'memberships', area: 'Membership & credits', name: 'Pro and Cosmic memberships', status: 'Live', impact: 'High', detail: 'Verified payments, plan changes, refunds; Pro and Cosmic share features and differ in credits.' },
  { id: 'monthly-credits', area: 'Membership & credits', name: 'Monthly credit renewal', status: 'Live', impact: 'High', detail: 'Each paid month gives the plan’s allowance again; renewals refresh the plan from the payment provider.' },
  { id: 'credit-packs', area: 'Membership & credits', name: 'Credit packs and referrals', status: 'Live', impact: 'Medium', detail: 'One-time packs; 20 bonus credits per paying friend, up to 12 a year.' },
  // Privacy
  { id: 'private-editions', area: 'Privacy & sharing', name: 'Private founder editions', status: 'Live', impact: 'High', detail: 'Open only for the owner and people they share with, checked on the server.' },
  { id: 'public-share', area: 'Privacy & sharing', name: 'Public chart share without private details', status: 'Live', impact: 'Medium', detail: 'Share my signs on My Chart sends planet signs and first name only; no birth date, time, place, Rising, houses, notes or journal.' },
  { id: 'contact-spam', area: 'Privacy & sharing', name: 'Contact form spam protection', status: 'Live', impact: 'Later', detail: 'Hidden trap field plus a server rate limit.' },
  // Media
  { id: 'podcasts', area: 'Media', name: 'Personal podcasts', status: 'Live', impact: 'Medium', detail: 'Written from each chart, voiced, saved to a private library.' },
  { id: 'cassette', area: 'Media', name: 'Cassette-player podcast interface', status: 'Live', impact: 'Later', detail: 'Dual reels, tape counter, scrubbing, 1×/1.25×/1.5× speeds, account-keyed chapter bookmarks and retry. Playback continues across pages.' },
  { id: 'studio', area: 'Media', name: 'Cosmic Studio', status: 'Live', impact: 'Medium', detail: 'Wallpapers, posters, journal pages and cards drawn from the saved chart.' },
  // Platform
  { id: 'performance', area: 'Platform', name: 'Lighter, faster site', status: 'Live', impact: 'High', detail: 'Unused code removed, pages load when opened, public pages pre-rendered for sharing.' },
  { id: 'install', area: 'Platform', name: 'Home-screen install', status: 'Live', impact: 'Later', detail: 'Phone install prompt; a mid-century styled banner is planned.' },
  { id: 'launch-checklist', area: 'Platform', name: 'Admin launch checklist', status: 'Partial', impact: 'Medium', detail: 'Payment, printing, admin and maintenance checks, dated real-world proofs, a spreadsheet download, and a 30-day view of what the app recorded for emails, payment and shop notices, print jobs and gift links. No automated content check; the proofs are recorded by the owner.' },
  { id: 'founder-docs', area: 'Platform', name: 'Founder document check', status: 'Live', impact: 'Later', detail: 'The owner of a founder edition compares their own text, Markdown, PDF or Word (.docx) file with a saved chapter, paragraph by paragraph, on their own device, and can keep a dated record of counts and fingerprints only. Files over 2 MB, password-protected, scanned or damaged files are refused. Nothing is uploaded and the chapter is never changed.' },
  { id: 'case-stamps', area: 'Platform', name: 'Investigation archive stamps', status: 'Live', impact: 'Later', detail: 'Each case file carries a “Confidential” stamp (owner-only) and “Verified” when every entry comes from a timed chart, or “Provisional” when the birth time is missing.' },
  { id: 'chapter-window', area: 'Platform', name: 'Long chapter list loads visible rows only', status: 'Live', impact: 'Later', detail: 'Edition chapter cards that are off screen are skipped by the browser until scrolled to, so long indexes open quickly.' },
  // Community
  { id: 'academy-progress', area: 'Community', name: 'Academy lesson progress', status: 'Live', impact: 'Later', detail: 'Signed-in members mark lessons complete; Learn shows a progress bar, a count per path and the next lesson. Saved with the member’s own reading history. Video lessons are not built (no video material).' },
  { id: 'read-aloud', area: 'Media', name: 'Read aloud', status: 'Live', impact: 'Later', detail: 'Lessons, long readings and the open pages of the book reader can be read aloud with a voice installed on the reader’s device. The control appears only when such a voice exists; text is never sent to a speech service and no credits are used.' },
  { id: 'growth-monthly', area: 'Platform', name: 'Monthly recurring revenue and retention', status: 'Live', impact: 'Medium', detail: 'Admin Growth shows subscribers and estimated recurring revenue for each of the last twelve months and sign-up retention at 1, 3, 6 and 12 months, from real records through admin-only functions. The investor page does not show these figures.' },
  { id: 'ai-usage-report', area: 'Platform', name: 'Admin AI usage as reported', status: 'Live', impact: 'Medium', detail: 'Model and token counts stored only when the AI service reports them, for every writer, picture and transcription, by feature and model, with alerts when a daily limit is close or reached. Speech reports no figures and is listed as not reported. Dollar cost is shown only if a service reports it; nothing is estimated.' },
  { id: 'archive-paging', area: 'Platform', name: 'Archive paging', status: 'Live', impact: 'Later', detail: 'The Archive says when older records exist beyond the list and loads them in steps. Each finished reading is now kept as a numbered earlier version with its chart, voice and writer, readable by its owner and never changed.' },
  { id: 'chapter-index', area: 'Readings & guidance', name: 'Chapter index with chart status (Living Masterbook, first part)', status: 'Partial', impact: 'Medium', detail: 'Each saved Masterbook chapter is numbered and shows whether it was written from today’s birth details and calculation method, with a free comparison of the placements it names against the chart today and its earlier versions. Chapters are never rewritten automatically: refreshing a chapter when notes or forecasts change is not built and stays the owner’s decision.' },
  { id: 'reading-evidence', area: 'Readings & guidance', name: 'What a reading rests on (Intelligence Layer, calculated part)', status: 'Partial', impact: 'Medium', detail: 'Under each chart reading: the calculated positions commonly read for that topic with their certainty, the traditional link shown as a convention, and whether the text names each one. No scores, predictions or AI. The planned shared AI summary per member is not built.' },
  { id: 'sky-watchlist', area: 'Readings & guidance', name: 'Sky watchlist and calendar file', status: 'Live', impact: 'Later', detail: 'Members choose which calculated sky dates to follow for the next 90 days (Moons, sign changes, stations, contacts with their chart), saved to their account and visible only to them, with a calendar file made on their device. No reminders are sent; dates are days sampled in UTC, not predictions.' },
  { id: 'chart-certainty', area: 'Charts & calculation', name: 'House systems compared and birth-time check', status: 'Live', impact: 'Medium', detail: 'On My Chart: the house of each planet under every house system offered, and how many minutes earlier or later the birth would have to be before a house, the rising sign, the Midheaven sign or the Moon sign changes. Recalculated on the page; it does not say which system or time is right.' },
  { id: 'writing-records', area: 'Platform', name: 'Where a written page came from', status: 'Live', impact: 'Later', detail: 'Saved chapters record the chart, writer revision and model they were written from; created pages get a fingerprint-only record, so the page can say it is unchanged since it was written and from which chart. No text is kept in the record.' },
  { id: 'pen-names', area: 'Community', name: 'Community pen names', status: 'Live', impact: 'Later', detail: 'Optional pen name for discussions: off by default, private until switched on, unique, and never showing birth details or chart placements. Applied on the server to new posts and replies.' },
  { id: 'today-ephemeris', area: 'Charts & calculation', name: "Today's ephemeris", status: 'Live', impact: 'Medium', detail: 'Live planet positions on the Moon Calendar, labelled in UTC and the viewer\'s time.' },
  { id: 'ephemeris-page', area: 'Charts & calculation', name: 'Ephemeris page', status: 'Live', impact: 'Later', detail: 'Public 1800–2100 daily positions at 00:00 UTC with month/planet/retrograde filters and thirteen Swiss Ephemeris reference checks. Pre-1900 uncertainty is disclosed.' },
  { id: 'famous-charts', area: 'Charts & calculation', name: 'Famous Charts', status: 'Planned', impact: 'Later', detail: 'Charts of public figures from sourced, rated birth data.' },
  { id: 'social', area: 'Community', name: 'Zodaci Social', status: 'Planned', impact: 'Later', detail: 'Pseudonymous profiles, topic boards and opt-in full-synastry matching.' },
];

const IMPACT_ORDER: Record<Impact, number> = { High: 0, Medium: 1, Later: 2 };
const STATUS_ORDER: Record<FeatureStatus, number> = { Partial: 0, Planned: 1, Blocked: 2, Live: 3 };

/** Not-yet-live work, most visible first; blocked items sink below what can be built now. */
export function nextImplementations(list: Feature[] = FEATURES): Feature[] {
  return list.filter(f => f.status !== 'Live').sort((a, b) => IMPACT_ORDER[a.impact] - IMPACT_ORDER[b.impact] || STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
}

export function statusCounts(list: Feature[] = FEATURES): Record<FeatureStatus, number> {
  const c: Record<FeatureStatus, number> = { Live: 0, Partial: 0, Planned: 0, Blocked: 0 };
  for (const f of list) c[f.status]++;
  return c;
}

export function byArea(list: Feature[] = FEATURES): [string, Feature[]][] {
  const m = new Map<string, Feature[]>();
  for (const f of list) m.set(f.area, [...(m.get(f.area) ?? []), f]);
  return [...m];
}
