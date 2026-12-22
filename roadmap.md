# Zodaci roadmap

Marks: `[x]` done · `[ ]` open · `[>]` an older open line that is now tracked by one item in the open list below (kept as the record, no longer counted as open).

## Dec 22 — Second completion pass (draft 5, after 39324f50; nothing deployed, accepted, charged, emailed or printed)
Record with evidence, commands and counts per item: docs/audit/final-completion-2026-12-22.md (section "Second pass").
- [x] Usage-report check made repeatable: unreported calls are counted per answer (0111), test accounts clean up their own figures; the full backend suite passes twice in a row.
- [x] Reported usage for every writer: source answers, Observatory consults, transcriptions, dream readings, pictures (plain and streamed) and chapter corrections now keep the model and token figures the service sends; zero stays zero, a missing figure stays unknown, speech reports nothing and stays "not reported"; no cost is shown unless reported.
- [x] Where writing came from: saved Cosmic Studio chapters record chart, writer revision and model in their history; created pages get a fingerprint-only record and say whether they are unchanged since written (0111, 0112).
- [x] Podcast playback tested end to end with a fixture episode (start, pause, seek, switch, resume, end, reset, load error, refused play). Found and fixed: listening positions and the queue were shared between accounts on one device; they are now per account.
- [x] Founder document check also reads PDF and Word (.docx) on the device, with size, type, password, scan and damage refusals; still no upload, counts and fingerprints only.
- [x] Chapter index (Living Masterbook, first part): chapter number, which chart each chapter was written from, a free comparison of written placements with the chart today, earlier versions. No automatic rewriting.
- [x] What a reading rests on (Intelligence Layer, calculated part): calculated positions with certainty, the traditional link as a convention, and whether the text names each; nothing scored or predicted.
- [x] House systems side by side and the birth-time check on My Chart (the "explainer" and "uncertainty helper" of the 14 Nov plan).
- [x] Sky watchlist: private choice of calculated sky dates for 90 days with a calendar file made on the device; no reminders.
- [x] Connections: scripted contract, refusal, retry and replay checks for printing, shop and payment notices; the printer sign-in is renewed once when refused and raw error pages are no longer echoed.
- [x] Role-by-role access check with fictional accounts for every admin report and action and the new private tables; long chapter list tested with a synthetic 382-chapter edition.
- [x] Admin usage and connections screens and the new member screens checked in a browser at 1280 and 393 with every backend function blocked first.

## Dec 22 — Final completion pass (draft 5; nothing deployed, accepted, charged, emailed or printed)
Record with evidence per item: docs/audit/final-completion-2026-12-22.md. Backend changes waiting for approval: docs/audit/deployment-manifest-2026-12-22.md.
- [x] F2: a finished reading keeps its words, its ready state, its save date and its chart id while a rewrite runs and when that rewrite is stopped, fails or the birth details change; it is replaced only by a finished reading. A failure never blanks earlier words.
- [x] F3: the April-only rule (no Shane, relationship-document or family-lineage passages) runs on the server for theme overviews, workbook feedback and episodes, with the same rule as the browser. It only removes passages; access is unchanged.
- [x] Reading history: every finished reading is kept as a numbered version with the chart id, voice, writer revision and model. Versions cannot be changed; members read only their own, and not those of a reading an admin has hidden. "Earlier versions" panel on each reading.
- [x] Admin AI spending: model and token counts are stored when the AI service reports them (nothing estimated, cost stays "not reported"), admin report by feature and model, in-app alerts when a daily limit is close, reached or switched off.
- [x] Credit-check coverage: a test fails if any backend function can reach an AI service before holding credits and budget, or records usage itself (17 functions).
- [x] Ba Zi: hidden stems checked against an independent library for all twelve branches and eight reference charts; one order corrected (巳), method version seasonal-2.
- [x] Founder document check: the owner of an edition compares their own text file with a saved chapter on their device and can keep a dated record of counts and fingerprints only.
- [x] Pen names: optional, off by default, private until switched on, unique, never staff-like, no chart information; enforced on the server for new posts and replies.
- [x] Read-aloud in the book reader (open pages only, device voice only, absent when there is none).
- [x] Chart labels: planet symbols on the birth wheel and return chart and star names on the star map no longer overlap (tested placement rule); stars are reachable by keyboard.
- [x] First-use tour: remembered per account, arrow keys, spoken step count, larger buttons.
- [x] Admin connections view: 30-day counts for emails, payment and shop notices, print jobs and gift links, with "Check again"; the outdated email line on the launch checklist corrected.
- [x] Roadmap consolidated: 64 older open or partly done lines now point to the 15 items below; 3 were completed.

### Open list — the only list of what is left
Each item names exactly what is needed to close it.
- [ ] O1 Founder and special-account walkthroughs (April, Shane, Zac editions, shared spaces, investor view, admin, the dashboard account matrix). Needs: each person signed in to the preview once, or their say-so to use an authorised session.
- [ ] O2 Paid writing and artwork runs (long topic chapters, Volumes IV–VI, Zac extraction, reviewed placement text, buyer comic issues, a successful paid reading end to end). Needs: go-ahead to spend AI credits with a stated limit, and the owner's review of the text before it feeds readings.
- [ ] O3 Shane's chapter corrections (sm-10, sm-30, sm-33, sm-45, sm-47, sm-60 and the 57 lost drafts). Needs: the same AI credit go-ahead, with Shane's account to confirm the saved result. Birth details are confirmed (25 Mar 1993, 1:55 PM).
- [ ] O4 Live book printing. Needs: working Lulu sandbox keys, then live keys, a go-ahead to order one printed sample (costs money), and the sample inspected.
- [ ] O5 AstroComic printing. Needs: the owner's decision to resume, and a printer account.
- [ ] O6 Email. Needs: one real email received from notify.zodaci.com to prove delivery; a separate marketing sender before newsletters, digests, test send and reports can exist.
- [ ] O7 Shop orders and descriptions. Needs: the store-owned Shopify admin app installed and authorised (registration currently answers 502), the exact digital variants, and the owner's product descriptions written in Shopify.
- [ ] O8 LecompteBase receipt. Needs: the same shared secret saved on both sides (the receiver answers 401/503 today).
- [ ] O9 Purchase proof. Needs: an approved test purchase, which also allows the full gift order walkthrough and the finished-PDF check.
- [ ] O10 Content that must be real. Needs, each from its source: licensed Sabian text; asteroid ephemeris data (Swiss Ephemeris asteroid files or another licensed table) for Ceres, Pallas, Juno and Vesta; sourced and rated birth data for Famous Charts; real author and reviewer names for bylines; real testimonials and member numbers; video material for lessons.
- [ ] O11 Owner decisions: World Systems from Classic or lower; /ephemeris and /chinese public or members only; compatibility card A, B or C; a second tone set for the Retrograde Guide or not; daily limit values; portrait price 3 or 1 credit; whether stopped chat replies are charged; Free access to source answers; legal sign-off on Privacy and Terms; a public image for the social preview; moving lesson addresses.
- [ ] O12 Founder edition artwork and calmer layouts for Shane and Zac. Needs: AI image credit go-ahead and those accounts to view the result.
- [ ] O13 Larger planned programs, described in the archived plans of 4 and 12 Nov (an earlier note here said no description existed; that was wrong). Built without AI in the second pass: the chapter index, what a reading rests on, the house-system and birth-time checks, the sky watchlist. Still open: (a) Living AstroBooks rewriting only the chapters affected when notes or forecasts change. Needs: AI credit go-ahead and the owner's choice between automatic rewriting and a prompt, since each rewrite uses a credit. (b) Intelligence Layer shared summary per member feeding Current Chapter, forecasts and books. Needs: AI credit go-ahead. (c) Event system: one versioned record of major actions so pages update together. Needs: the owner's list of which actions may be recorded, since the activity log deliberately holds no typed text or private chat; not started. (d) Portraits in comics and books: the photo character exists; placing it in a buyer's comic or book needs the paid artwork run in O2.
- [ ] O14 Checks that need something outside this draft: a recovery drill on a staging copy; a pass with a real screen reader; side-by-side comparison with the concept images; a timed load of a real 382-chapter edition on a phone (the list was tested here with a synthetic 382-chapter edition only); read-aloud heard with a real device voice; a real Word or PDF file from the founders through the document check (tested here with small generated files).
- [ ] O15 Put the changed backend live. Needs: approval. Order and contents in the deployment manifest.

## Dec 22 — Approved backend release
- [x] Owner approved putting per-use note consent, chart ids and safer private-edition checks live. Deployed creator-studio, make-podcast, generate-page, topic-readings, observatory-consult, chart-portrait, protected-content, private-edition and book-order-pdf; all nine hosted invalid-token probes returned 401. Live schema prerequisites confirmed; no migration required. Evidence: docs/audit/backend-release-2026-12-22.md.
- [x] F1 answered: keep the existing reading-credit policy; failed or member-stopped readings do not receive a credit refund. Decision recorded without changing charging code or running a charge.
- [>] Authorized founder and paid-generation success walkthroughs remain unverified; require the appropriate accounts and separate spending approval. → O1

## Nov 23 — Results, publications and archival imagery
- [x] Focus welcome/public/member navigation on charts, results, tools and AstroBook/AstroComic; hide non-book merchandise without deleting catalog or orders.
- [x] Give calculators an editorial instrument/field-log presentation without changing calculations.
- [x] Apply consistent warm duotone, organic apertures and brass rules to site illustration plates; preserve readable chart geometry, complete book pages, personal uploads and truthful product photos.
- [x] Keep AstroBook/AstroComic covers, sample spreads and all product artwork full color; duotone is for general illustration/backgrounds only.
- [x] Add terracotta, brass and celestial teal interface accents.
- [x] Verify publication filtering, navigation, tool interactions, reader presentation and desktop/mobile layouts.

Verification: 172 suites / 1,415 tests pass; automatic build OK. Public pages at 1280/393px, mobile navigation, ephemeris filters, full-color mobile book opening and signed-in saved-chart tools verified without overflow or page errors. Loaded catalog shows only publication titles; catalog availability was intermittent during reloads. No live payment, email or print order was made; founder-only walkthroughs remain unverified.

## Nov 23 — Site-wide Voyager draft extension
- [x] Extend the approved home-screen direction through public/member navigation, dashboards, tools, readers, product-page surroundings and account/admin views; preserve product artwork, chart geometry and access boundaries.
- [x] Simplify visual hierarchy and verify representative desktop/phone flows, menus, dialogs and real signed-in states. All 171 suites / 1,404 tests pass; automatic build OK. Public/member checks at 1280/393px, signed-out menu/Escape and book opening, and invented review-chart save/readback pass; 375px member view has no horizontal overflow. Founder-authorized editions, real payments/email/printing remain unverified and were not changed. Details: docs/voyager-draft-verification.md.

## Nov 23 — Voyager home-screen draft
- [x] Redesign only the public waitlist home with reference-led engraved cosmic portals, extruded typography, clearer discovery/signup hierarchy and a naturally inclusive cast; preserve signup/access behavior and other pages.
- [x] Verify 1280px, 393px and 320px layouts, loaded artwork, expandable field notes, form validation and team-access dismissal; ten access-rule tests pass and automatic build is clean. Actual email delivery was not exercised.

## Nov 22 — Comprehensive UX overhaul
- [x] Book refinement: at least five substantive pages per narrative chapter, fuller prose pages and compact running chapter labels instead of repeated large “continued” headings; browser all-spread checks and six-mode PDF tests pass.
- [x] Finish the saved overhaul (Dec 18): every registered page checked signed-in and signed-out on phone and desktop; remaining fixes applied. External/access blockers stay listed below and in docs/overhaul-progress-2026-11-22.md.
- [x] Refine the complete execution plan and record source-confirmed gaps separately from browser observations (approval plan; audit: docs/ux-overhaul-audit-2026-11-22.md).
- [x] Completed first implementation batch: full calculated AstroBook chapters with dynamic contents and chapter jump controls, shared mobile close controls, navigation active links, smooth lighting pulses, duplicate-submit guards, shared-document recovery and notification leases/deadlines. 171 suites / 1,403 tests and two deadline tests pass; latest automatic build OK. Seventeen affected functions deployed. Details and continuation gaps: docs/overhaul-progress-2026-11-22.md.
- [x] Navigation coverage, active stations, detail breadcrumbs and stable core-view recovery (Dec 18: all 139 fixed-address pages have one heading, one main region and their own title; refused/admin-only screens name themselves and link onward).
- [x] Dismissible accessible overlays/readers and destructive-action confirmations (Dec 18: every remaining delete asks first in the shared styled dialog; Cancel, Escape and Confirm checked live).
- [x] Expand AstroBook previews into substantial chart-relative chapters with plain-language explanations; replace one-page summaries as the primary reading experience and verify browser/PDF parity.
- [x] Shape-matched loading, actionable empty/error states and inline form recovery (Dec 18: birth-details date/place validation, pending search, refused states with a next step).
- [x] Consistent hierarchy/spacing, AA contrast and 375px-to-desktop reflow. Dec 18: no page-level sideways scrolling on any page at 375px or 1280px; shared tabs, footer, logo and chips enlarged to 44px. A measured colour-contrast pass on every surface is still open. 21 Dec: measured contrast pass on 56 pages at 393/1280, 37 findings fixed, 0 left; text over images still needs a human look. 22 Dec: all 140 pages measured signed in and out at 393/1280, including text over pictures and device screens (docs/audit/contrast/2026-12-22.md); 37 low-contrast sources found, fixed except the, deliberate exceptions listed there. 205 test files / 1,604 tests pass; build OK.
- [x] Smooth analog pulses, responsive controls and complete reduced-motion support (delivered Nov 22; no regressions in the Dec 18 page check).
- [>] Copy/metadata/accessibility audit, full tests and authorized browser coverage. Dec 18: titles, descriptions, headings, labels, image text and control names checked on every page; 173 suites / 1,424 tests pass. Founder-owner walkthroughs (April, Shane, Zac accounts) still need those accounts. → O1
- [x] Audit all integration handshakes and mock/test values; validate payloads and success/failure feedback (Dec 18: 17 live refusal checks pass — unsigned/badly signed provider notices, signed-out calls, invalid and oversized input; no leftover test values in live paths). Real success cases remain under external blockers.
- [x] Trace UI/data/function/provider contracts and resolve configuration, timeout, silent-error and cache-recovery gaps (Dec 18: every outbound backend call is time-bounded; place search is now time-bounded, status-checked and shape-checked).
- [x] Stress duplicate actions, invalid/large input, expired sessions and response races; verify guards/idempotency (Nov 22 lease/dedupe checks; Dec 18 birth-details single save, out-of-order place searches fenced, oversized/invalid input refused live).
- [x] Trace multi-step flows through refresh/back/forward/skips and ensure predictable intermediate-state recovery (docs/integration-reliability-scope.md). Dec 18: birth details done and checked live (step in the address, unsaved answers kept in the tab, no skipping). Checkout return, gift claim and book ordering still need a provider test purchase to walk end to end. 21 Dec: book version kept in the address; checkout return and gift claim keep their place; paid return paths not run.
- Continuation implemented shared action/retry/confirmation safeguards, private-context recovery, direct AI stream/deadline fixes and verified notification-lease concurrency. 171 suites / 1,404 tests and seven edge tests pass; automatic build OK. Full-book browser/PDF checks pass. Remaining unchecked audit scope and prelaunch/provider access blockers: docs/overhaul-progress-2026-11-22.md.

## Nov 21 — Founder comic story and motion refinement
- [x] Give April, Shane and Zac distinct continuous fictional missions shaped by their authorized chart and selected issue contact; keep cast behind external circumstances and natural protagonist dialogue. Opening difficulty returns in the final test; saved buyer scripts and cover assets remain unchanged.
- [x] Add slow chart-led panel motion, preserve 24 pages and ledger-only provenance on 22–23. All 166 suites / 1,376 tests pass; automatic build OK. Shared reader/face parity, verified Taurus Moon/10th house, input changes, unknown-time omissions and contact-motion selection tested. Isolated fictional-chart desktop/393px readers show all three motion types, no overflow/errors, and no animation with reduced motion.
- [>] Authorized founder chart walkthroughs: requesting account reaches the prelaunch access screen on all three routes. No gate, edition permissions, birth data or ownership changed; actual April/Zac/Shane route readback remains unverified for this account. → O1

## Nov 20 — Founder Moon correction and shelf covers
- [x] Correct Shane’s protected sm-29 lunar premise and its dependent interpretations to Taurus, 10th house; retain thirty sections and separate cultural analogies from calculated facts. Existing backup preserved; authorized saved chapter read back exactly.
- [x] Use each authorized founder edition’s existing illustrated comic cover on the official shelf; preserve AstroBook covers. Explicit edition resolver tested for three distinct covers; no name-based or viewer-chart substitution.

## Nov 20 — Master Plan Phases 4–6
- [x] Phase 4 audio/context/ephemeris: cassette reels, counter, seek, speeds and account-keyed bookmarks; consent-based private focus with skip/remove and deterministic highlights; public 1800–2100 UTC ephemeris with reference lookups.
- [>] Phase 4 gifts: live-paid, verified-recipient claim and isolated chart reader; shipping review stored separately. Paid claim walkthrough and recipient-proof print fulfillment are not complete: claimed changes never silently replace frozen paid PDFs. → O9
- [>] Phase 5: 280 zero-token blocks (120 sign + 120 house + 40 aspect), six Zac volumes and companion prompts; count-only protected audit confirms all 198 Zac chapters remain stored. Owner text review, independent BaZi weighted-model reference verdicts and authorized founder walkthroughs remain open. → O2, O1
- [>] Phase 6: fixed order/gift/comic-release email triggers deployed to verified notify.zodaci.com; Lulu URL/address/live-payment guards and local PDF dimensions/fonts/image-PPI inspector implemented. Live email event delivery and supplier proof/PDF-X certification remain open; Lulu's guide does not require PDF/X-1a and this inspector cannot certify it. → O4, O6
- [>] Shopify: signed raw-body webhook, replay protection, atomic monotonic reconciliation and owner-signed cart linkage deployed. App credentials saved, but registration returns 502; store-app installation/authorization and exact digital variants must be resolved before order/access sync is operational. → O7
- [x] Regression: 165 suites / 1,359 tests pass; automatic build OK. Public filters and 393px layout verified; signed-in focus saved/read back after reload/removed. Real public-fixture cassette playback verified (75.08s, seek 12s, 1.5×, bookmark and pause) in isolated controller, not a paid private library.
Verification limits: full paid gift and subscriber-library walkthroughs require real provider-confirmed purchases; founder walkthroughs require edition-owner/shared access. Independent BaZi references and final supplier proof acceptance remain external prerequisites. Cascade checked bookVolumes/readings, podcast provider/page, context_flags consumers, route/nav/meta/analytics, order/payment/email functions and atomic Shopify reconciliation. No production purchase or email was fabricated for verification.

## Nov 20 — Preview feedback and quieter cards
- [x] Add visible preparation, recoverable errors and retry to personalized AstroBook, AstroComic and drawer previews; distinguish missing birth details from loading failures.
- [x] Replace noisy paper-card backgrounds with a clean archival surface, preserving book jackets and illustration styles.
- [x] Verify loading/failure/retry and successful reader opening, regression tests, and desktop/mobile pricing. All 157 suites / 1,298 tests pass; automatic build OK. Signed-in profile failure displays an error, retry reads the actual saved chart and opens its book; personalized comic selection and 393px book/pricing layouts verified without browser errors. Drawer delivery and cancellation covered by regression tests.

## Nov 18 — Comic presentation follow-up
- [x] Audit current planned product-page content: book six-volume overview, 28-page reader, live cover customizer, version comparison, ordering and FAQ; comic complete digest, cast, page map, print spec, plans and FAQ are present. Physical buyer artwork/printing and supplier acceptance remain external work, not preview completion.
- [x] Remove the disconnected woman-image section; present issue contents as a full-width two-column list around the unified digest.
- [x] Verify full-panel spacing and lettering at desktop/393px: zero clipped panels, missing images, horizontal overflow or runtime errors. Side text remains available at small sizes.

## Nov 18 — AstroBook expansion Phase 1
- [x] Expand to 28 numbered interiors, six complete narrative volumes, Plate I on verso 6 facing its ruler narrative on recto 7; preserve unnumbered front/back matter.
- [x] Verify all three tones, 60–135-word prose, 5–15-word plate captions, substantive untimed replacements and PDF/leaf regressions.
- [x] Phase 2: chart-aware atomic artwork for twelve signs, ten planets and four elements; wire the fictional demo book and verify assets.
- [x] Book-only engraving resolves calculated ruler, Sun/Moon pairing, element and six closest planetary contacts; no comic figures. Latest listing palette below supersedes the temporary dark-ground direction.
- [x] Latest visual direction supersedes dark plate ground: Collector Taurus/Atomic Zodiac cream, red title band, navy/brass engraving and golden ellipses across book plates/covers and all /demo chart surfaces; preserve verified Rosalind geometry.
- [x] Phase 3: eight-design front/back wrap composition, barcode reserve, Orbit seal and imprint; preserve live customizer/reader selection and verified Lulu geometry.
- [x] Phase 4: verify the existing public thirteen-moment live accuracy page and fifteen-chart 0.1° regression benchmark; fill only demonstrated gaps.
- [x] Phase 5: synchronize 28-page book touchpoints/PDF while keeping comic counts separate; run all tests and check the automatic production build.
- [x] Comic consolidation: vary comic splash/multi-panel beats and speech bubbles beyond repeated scene slots; consolidate /astrocomic, /official/comic and the personal drawer into one turnable digest. Shared digest, named scene/cast art and varied beats verified in public sample, signed-in member, authorized Shane edition and personal drawer; both member/official PDF downloads verified. 155 suites / 1,278 tests pass; automatic build OK.

- [x] Verified 154 suites / 1,275 tests with bounded workers; automatic build OK. Live /demo reaches Plate I on 6 facing 7, back cover and PDF download; /accuracy shows 13 charts and 338/338; 393px no overflow or runtime errors. Lulu wrap helper deployed; supplier production acceptance/physical proof remains unverified.

## Nov 18 — Phase 5 preview touchpoint synchronization
- [x] Align AstroBook public/drawer/member/update/register copy with 25 numbered interior pages; preserve separate ten-page comic excerpt references and complete digest wording. Historical developer timeline remains a dated record.
- [x] Sample PDF page limits count numbered interiors before composition, retaining cover/end matter; drawer tests verify custom cover/name/edition/dedication/tone delivery and untimed boundaries. PDF reader labels its 30 sheets separately from 25 numbered pages.
- [x] npm test: all 152 suites / 1,256 tests pass; automatic preview build OK. Welcome sample sheet navigates through sheet 30, 393px has no page overflow, public teaser copy verified, and authorized member drawer opens by keyboard and reaches its back cover without changing account data.

## Nov 18 — Phase 4 Reader’s Compass and PDF parity
- [x] Inline focus/tap definitions on prose and Compass pages and in the side reader; reflections rendered as separate study notes; hidden leaf controls are inert.
- [x] Export every face, including blank/endpapers/back matter, from shared face prose; separate reflection layout, bounded wrapping/scaling, composed artwork and semantic RGB fallback without canvas.
- [x] Timed/untimed PDFs pass all three tones with pages 1–25 and Plate I on 7, complete face order and bounded text/reflections. Public reader download (30 sheets including cover/end matter), Page 24 keyboard definition and 393px tap verified; hidden-sheet pointer interception corrected. All 150 suites / 1,242 tests pass; preview build OK.

## Nov 18 — Phase 3 live AstroBook cover
- [x] Share edition, cover, dedication and tone options through book leaves, drawer and turnable preview; existing sample page remains compatible.
- [x] Wire /books crop-composed artwork and recipient state directly to one live preview; retain exact uploaded pixels and avoid duplicate lettering in PDF exports.
- [x] Add material/foil/deboss preview finishes without changing print specifications, prices or fulfillment.
- [x] Signed-in custom name, Signature version, monogram, crop, uploaded artwork, hidden birth line, dedication readback and PDF download verified; 393px has no overflow. All 149 Vitest suites / 1,230 tests pass; preview build OK.

## Nov 18 — Phase 2 AstroBook authorial tone
- [x] Calibrate rising, untimed and seven planetary voices across Oracle, Educational and Professional with measured compound reasoning and verified angular dignity.
- [x] Match letters, chapter context, Reader’s Compass and colophon to the selected register without changing facts; no second-person prose in Professional mode.
- [x] Verify all tones for timed/untimed charts, 60–135-word prose, 25 pages and Plate I on page 7; all 149 Vitest suites / 1,223 tests pass. Live public reader reaches page 25 without errors; preview build OK.

## Nov 18 — Phase 1 AstroBook extraction contract
- [x] Share typed text faces and optional reading tone, default Oracle.
- [x] Extract chapters semantically and paginate coherent 60–135-word prose, preserving decimal degrees.
- [x] Replace untimed placeholders with measured planetary, elemental and aspect readings; explain the provisional Moon and remove stale angle/house geometry.
- [x] Verify 25 numbered pages, Plate I on page 7, timed/untimed regressions across all tones; all 149 Vitest suites / 1,216 tests pass. Live public reader reaches page 25 without errors; preview build OK.

## Nov 18 — Interactive Classic member demo
- [x] Replace /demo with an isolated shared Classic frame: clickable natal wheel, real member placements/houses, dated transits, sample edition and calculated synastry.
- [x] Reuse verified Rosalind chart and public compound chapters; tones and comparison work without AI or profile writes. Shane’s tab demonstrates his narrative approach without opening his private edition.
- [x] Free locks deeper tools; Pro and Cosmic share features including audio, with their actual 60/150 monthly credit allowances (user confirmed).
- [x] Signed-out direct access, every tab, three tones, comparison, tier locks, changing synastry partner and actual audio playback verified; 393px has no horizontal overflow. All 1,201 tests pass; preview build OK.

## Nov 17 — Complete AstroComic previews
- [x] Keep the Shane-chart story private; rename its illustrated protagonist Julian Mercer without changing birth facts or account ownership.
- [x] Match the personal AstroBook jacket to the shop cover style, with dynamically printed name and chart details.
- [x] Expand the comic to a complete 24-page digest with a continuous cast-led narrative; chart factors drive actions, with a separate calculation ledger.
- [x] Consolidate competing product previews into one comic reader; keep the public fictional chart separate.
- [x] Verify story-factor regressions, reader navigation, phone layout and matching PDF pages; authorized Shane reader and drawer checked signed-in Nov 18.

## Nov 17 — Expanded AstroBook preview
- [x] Expand personal and fictional previews to 25 numbered pages, with chart-grounded narrative and method notes.
- [x] Recreate Shane’s described character in the atomic print style; compose authorized cover name and birth facts dynamically.
- [x] Keep the confirmed 13:55 birth time and existing privacy boundaries; verified chart facts rather than earlier incorrect degree claims.
- [x] Book navigation through page 25, mobile layout, both sample and Shane PDF exports verified; all 1,188 tests pass, preview build OK.
- [>] Authorized founder route walk-through: requesting account owns no official edition and has no saved birth chart. No ownership or profile data changed; Shane cover/PDF checked in an isolated renderer only. → O1

## Nov 17 — LecompteBase workspace feed
- [x] Capture boundary/uncaught runtime and route-load failures; redact private data and bound browser reporting.
- [x] Server-only fixed-destination delivery using HUB_WEBHOOK_SECRET with size/origin/rate safeguards.
- [x] Browser-triggered uncaught error reaches the reporting function; privacy/delivery/recovery tests pass (10 tests), preview build OK.
- [>] Live workspace receipt blocked: LecompteBase returns HTTP 401 using the saved shared secret; confirm receiver authentication contract/matching secret before completing delivery verification. → O8

> Master resource: docs/master-implementation-resource.md (all docs + chat merged, Nov 13 2026; v2 adds Part 6). Follow its tracks A→F.

## Nov 13 — Implement master resource v2 (Goal run, user: "implement all implementations from this resource")
Order follows resource Part 6.3. Ticked when done and tested.
- [x] R1 Track A fixes: edition guard before loading viewer readings (tested); comic first-issue FAQ; RGB→CMYK wording; Atomic Zodiac prompt templates; Masterbook Pro/Cosmic copy; page prices read from plans/books/comic (tested); Chiron 1940–2060 notice (tested). Verified already fine: Lulu busy states, Shopify settings in one file.
- [x] R2 Shop basket: queued actions, buyer-facing errors with retry, expired-cart rebuild, missing line IDs restored, prices/lines refreshed from Shopify, line paging, timeouts + read-only retries, buyers never see Shopify billing text (Admin gets detail), catalog truncation flagged (tested).
- [x] R3 (sending waits on the owner setting up the email domain) Lovable email switch (Lulu shipped, newsletter, contact) + signup/contact abuse limits, byte limit, no repeat welcome, confirmation, stored consent, delivery status, contact "saved" response (tests).
- [x] R4 Payment webhook recovery records + Admin reconcile list + referral award retry (tests).
- [x] R5 Developer board errors/edit/undo/paging; founder glance error+retry, credit packs in balance, stable note IDs; investor page live vs planned; activity logs + founder feeds + investor update.
- [x] Nov 13: Moon Calendar (personal lunar calendar), "Create a chapter about this" on topics, admin image library polish, book/comic payment recovery.
- [x] Nov 13: P6 Portraits started as Sky Portraits (chart-derived poster, 3 credits). Masterbook extraction/correction skipped by user.
- [x] Nov 13 design/navigation pass: link audit clean, Characters/Moon Calendar in member shell, /shop redirect, April owner wording, card contrast, 393/1280 sweep without overflow.
- [-] R6 Track B batches 9–42 (audit each, finish gaps), then the 6.2 signed-in verification sweep. 21 Dec: superseded by the v3 batch plan below; signed-in sweep run with the example account, founder accounts still blocked.
- [>] R7 Tracks C–D (AI-credit work) only after R1–R6; Track E items stay listed with their owner asks. → O2

## Nov 12 — Final master plan (everything still unfinished)
Full plan: .lovable/plan/zodaci-final-master-plan-everything-still-unfinished-2026-11-12.md
- [x] Stage 1.1–1.2: April's report uses the same planet spheres as Shane/Zac, with sign/house/dignity badges and chapter links.
- [x] Stage 1.6 view-as choice carries into new tabs, cleared on sign-out (tested).
- [>] Founder edition experience (user, Nov 12): calmer, less overwhelming editions (content, boxes, flow); each account's own accurate, illustrated AstroBook and AstroComic covers plus a first-10-page preview of each. (Nov 16: first-ten-page book and comic previews from each founder's own chart are live on Official AstroBook; founder Sun-sign covers drawn for all twelve signs Nov 16; AstroComic personal preview, 5.5×8.5 shape, stand-in and founder character panels done Nov 16.) → O12
- [-] Stage 1.3–1.5, 1.7 founder frame, shared card look, naming. 21 Dec: superseded by the Nov 13–23 passes.
- [-] Stage 1b navigation audit, AstroComic golden-age restyle, site-wide image/theme consistency (user asked Nov 12). 21 Dec: superseded by the Nov 13–23 passes.
- [-] Stage 2 leftover free items · Stage 3 verification sweep. 21 Dec: superseded; verification recorded in docs/updates-verification.md.
- [>] Stage 4 all AI-credit work in full (user asked Nov 12: include everything) · Stage 5 Living AstroBooks, Portraits, Event system, Observatory upgrade. → O2, O13
- Nov 12 (later): user asked to continue and finish everything EXCEPT, for now, the long readings, AstroBook Volumes IV–VI and the founder comics (Stage 4 items 7–9 deferred).

## Nov 12 — Unfinished items from archived docs + Current Implementation Plan Doc
Full plan: .lovable/plan/unfinished-work-plan-archived-docs-current-implementation-pl-2026-11-12.md
- [x] Comic and cover art instructions switched from "Mystic Ink" to 1950s Atomic Zodiac (comic-art, book-cover redeployed).
- [x] Checked, already working: Personal Context "Create a chapter about this" fills the Creator Studio topic; Instructions search text with April's placements is shown only inside the April space (members get the member guide).
- [x] Verified already in place (no change needed): members never render April's pages (PublicChartFallback swaps in their own chart for every April-importing route, tested in memberRoutes); same-account sign-in refreshes don't tear pages down (isSameAccountEvent); edition view is per tab by design; ActivityFeed opens on everyone; AI-pause reset exists in AI Studio; /faq exists; pages without their own title get RouteMetaFallback; My Readings filters, referral capture, Volume II links, glyphs in /april placements, Shane's menu lists April's Masterbook when shared; Illustrated PDF is Shane's own file (others have showcases).
- [x] Wave 9: Investigations Bureau (/investigations, seven case files), Museum of the Sky (/museum, five galleries), Archive ledger (/archive). Menus, route inventory, member page list, observatory places; rule tests.
- [x] Wave 1/3: Our Charts in Zac's menu, opening on Shane; /april report has Back to Zodaci and Print.
- [x] Wave 5: credit purchase confirms by its own ledger row (backoff + Check again); /checkout/return stops spinning on non-membership payments; Admin Digital orders panel (needs-attention filter, prepare/open PDF through book-order-pdf); Developer four-column status board; hidden tabs stop polling (Wonderings, Community, Journal, Activity, April monitor, badges, Developer, Updates).
- [x] Wave 6: the member's saved observatory character is drawn as their stand-in on comic covers (member preview and admin drafts; admin read policy on member_characters). Tested.
- [x] Wave 8 checked: placements already open details everywhere (My Chart, chart section, wheel); sex/gender question already at onboarding; AI writers carry no April details; classic-view banner works for every founder; Volumes IV–VI are built by buildVolumes (not empty pages). Fixed: the "you" wording filter turned the month April into "You" in dates (tested).
- [x] Wave 9: Keepsakes (/keepsakes: printable Birth-Sky Certificate and Star Scroll, for yourself or saved people); Gift collections in the shop; Related panels on readings (titles-only registry, tested); Admin sidebar with Revenue & growth; Founder inventory tab.
- [x] Wave 3: ZacWorkbook already saves one answer at a time per prompt and opens read-only for others. Shane's 24-panel script stays out of public code (private founder content); his Official AstroComic is built from his authorized birth facts.
- [x] Wave 10: Founder inventory baseline saved Nov 12 — April Masterbook 382 chapters (480,832 words), source library 10, Shane 63 (204,372 words), Zac 198 (153,429 words), 17 of 17 stored files. Re-run before and after any founder content move.
- [x] Developer status board browser-checked: four columns (To do 6, In progress 1, Blocked 3, Done 9) with move buttons.
- [>] Wave 7 (needs AI credits): sm-29 correction, Shane/Zac artwork, buyer comics, long readings, Volumes IV–VI, Zac extraction. → O2

## Status — Nov 10 2026 (plan close-out)
All buildable V2.3, Implementation Brief and AstroBook/AstroComic/Demo items are done; everything still open is blocked or optional.

Ready (optional polish):
- [x] April's private artwork refreshed Nov 10: sixteen Compendium illustrations, fifteen Birth Chart Book plates and six Explore pictures. Two additional six-picture sheets supplied missing subjects; existing new artwork reused only for matching themes. All replacements read back exactly, original editions backed up, readings/chart modules unchanged. Authorized gallery, book chapter and Explore verified; nine privacy tests pass. Fixed chapter Markdown stripping authorized JPEG images.
- [x] Phone 393px pass on My Chart wheel looks after future chart changes (last checked Nov 10). 21 Dec: both looks measured at 393px; smallest labels raised from 5.5px to 8.5px or more.
- [x] (Nov 16: file no longer in the project) After the next publish, delete the retired demo podcast asset (zodaci-demo-episode.mp3) so the live site never points at a removed file.

Blocked — AI credits:
- [>] P3b Intelligence Layer (P12 Observatory and Shane's corrections done Nov 10). → O13

Blocked — owner or outside accounts:
- [>] Shane Masterbook birth-detail confirmation (23 chapters) · Zac's documents (Phase 11) · ~~April's archive unlock~~ (verified Nov 13: opens for April's account; Zac private, Shane shared chapter only). Shane birth details confirmed Nov 13. → O3, O2
- [>] Lulu keys + printed sample · AstroComic printer · notify.zodaci.com DNS records · Resend and Search Console connections · licensed Sabian text · asteroid reference degrees · real testimonials and member counts · approved test purchase. → O4, O5, O6, O10, O9
- [x] Owner decisions: World Systems (Volume V) starting edition; AstroBook page-depth targets (Nov 16: Digital+, measured ranges).

## Nov 10 evening request
- [x] Shane's Masterbook corrections: all 63 chapters scanned without AI; flagged chapters patched sentence by sentence and saved (original backup kept). 41 chapters corrected and saved; the rest had no wrong facts about Shane. One chapter (sm-29, one Capricorn Moon mention) fails on the server's memory limit and is still open.
- [x] AI Observatory: /observatory "Consult the Observatory" (chart + today's sky + Current Chapter + Observation Log + opted-in context, source tags, Pro/credit gated); in the Readings menu.
- [x] 3D AstroBook preview and openable book/comic: printed spine (name + title), cover colour carried round the fold, no squeezed crop.
- [x] Home slideshow: Cartographer slide rebalanced with a map key, bigger dial; slide 2 redrawn (faces looking up, current comic style, all 12 signs checked) with cleaner phone layout.
- [>] Matching artwork for Shane's and Zac's editions remains open; April's Compendium, Birth Chart Book plates and Explore artwork are refreshed and verified (Nov 10). → O12
- [>] Personal AstroComic Issue #1 / Issue #2: no comic subscribers yet, so there is no buyer issue to write or draw. Drafting per buyer (buildComicIssue, issue 1 then 2) and Admin artwork already exist; runs when the first subscriber joins. → O2
- [>] Expand Zac's content; founder full-edition walkthrough (April, Shane, Zac); layout and flow review of every page — not started (credits). → O12, O1, O2

## Nov 10 — AstroBook / AstroComic / Demo fixes (done)
- [x] One sample reader everywhere: Rosalind Vance (Collector cover) for the sample book, comic, demo reading, podcast and live sample chart; Pluto line fixed (6th house, 4.3° before the Descendant).
- [x] New sample comic The Garden Gate (lettered cover + six drawn pages + five scripted) replaces the founder-derived issue on AstroComic, Demo and the print page; old issue and art removed. Every placement tested.
- [x] AstroComic page: AstroBook pages and book photos removed; hero is a 3D comic digest that opens and turns pages.
- [x] AstroBook: 3D book opens and turns through bookplate, title, birth facts, planets, house cusps, closest contacts and plates facing their text; signed-in members switch to a book built from their own chart (browser-checked); cover section photo removed.
- [x] Demo: same reader across chart, reading, chapter, podcast (re-voiced in the studio voice, 1 min 15 s), comic and book.
- [x] Print page sells only the buyer's own Issue #1 ($18.99), with the schedule from checkout.
- [x] Tests (sampleComic, bookLeaves; full suite 568 passing), browser checks at 393/1280, activity logs.

Fixed Nov 10: members' Content Center, Observation Log, Reading History and password reset were replaced by My readings (missing from the member page list) — now open, tested and browser-checked; My Chart phone sideways scroll fixed.

Later phases (not started by design): P4 Living AstroBooks · P6 Portraits · P11 Event system.

## Nov 5 product and mobile updates
- [x] Use current shop artwork in all default 3D previews, retaining personal selected covers.
- [x] Refresh product page illustrations and chart/context copy without exposing private Masterbook text.
- [x] Improve slideshow and phone layouts; split the right mosaic rail into tall and small plates.
- [x] Restore top-menu AstroComic; shop order books/comics → atomic zodiac stickers → bags → other items; recommend the next unordered personal issue.
- [x] Refine About artwork; verify desktop/phone and rule tests.

## Nov 4 evening requests
- [x] Current product presentation: use latest shop AstroBook/AstroComic artwork across promotional displays and product pages; rebalance home left rail, add a forecast plate below it and fill the space above the Cartographer without changing projector/TV effects.
- [x] Projector: white tripod screen in a dark room, lamp falloff, flying dust, wheel fits inside.
- [x] 32 cheerful atomic-zodiac box illustrations (src/assets/spots).
- [x] Use box illustrations on every feature/pillar box (ThemeArt/BoxArt + About/home boxes); slow 50s box animations.
- [x] Icons restyled to the same atomic style.
- [x] Merge Blog into Learn: one Learn page, /blog redirects; expanded content and article illustrations.
- [x] Shop: sidebar navigation by category/sign; easier product browsing.
- [x] Forecasts page and content placed under a Learn submenu (not a separate overwhelming top item).
- [x] Restyle recent art to the AstroComic / AstroBook product look (cream paper, navy ink outlines, mustard-gold atomic orbits, brick red, halftone): 33 box spots, Learn articles, Reading Room guides, then channel/place art. Keep home hero and About mural.
- [x] Box styles and animations in the same product-cover style (cream cover cards, navy rule border, orbit rings, slow ink-in reveal); icons recoloured to match.
- [x] Shop sidebar: group the ~57 product types into a few departments so the list is short.
- [x] Learn page: fix 24px sideways scroll on phones.

# Zodaci — Active Project Index

## Visual completion pass (Nov 4, late)
- [x] About and Investors artwork refined into explicit atomic-age zodiac murals; home hero preserved (Nov 4).
- [x] TV channels: open on desktop and phone; each channel wired to its specialist's real sky data (live positions, contacts and upcoming events for that channel), no placeholder text (tested).
- [x] Projector look: stronger slow flicker, film scratches, dust, hand-drawn 1950s poster finish matching the hero; ink-on-paper finish to match.
- [x] Phone check of both wheel looks at 393px; fix cramped wheel or text. 21 Dec: done, see above.
- [x] 1950s icon set (channel logos, shop categories, admin controls, nav places) in the projector style; used on channel tabs, shop, Admin, sidebar.
- [x] More 1950s artwork: remaining explore, reading-room, guide and place illustrations; shop category art; empty states.
- [x] Restyle My Chart, AstroBook reader, comics, shop, podcasts, Admin in projector / ink-on-paper style.
- [x] Observation Log: owner-only sky observations (date, time, location, notes, tags) with the real sky for that day; shown in Timeline Hall (tested).
- [x] Logo/wordmark lockup check against the 1950s look.
- [x] Founder dashboards (April, Shane, Zac) show the same Broadcast Studio TV from the open edition's chart.
- [x] About and Investors 1950s artwork placed.
- [x] Unify April/Shane/Zac menus into one shared layout (same groups and order) while keeping each edition's chapters private.

## Zodaci OS redesign — Astral Research Authority (Nov 4, 12-phase plan)
- [x] P1.1 Blend palette (cream, deep indigo, yellow, red, brass), poster label font, panels/paper/CRT textures, slow reduced-motion animations; selected buttons clearly marked.
- [x] P1.2 New logo icon (star in orbit lens), header logo, favicon.
- [x] P1.3 Observatory pieces: retro TV, signal meter, status light, stamp, constellation draw.
- [x] P1.4 Public header (Charts, AstroBooks, Relationships, Forecasts, Learn, About, Blog, Shop + Generate your chart); member menu renamed to observatory places; Observatory Console sidebar styling; place + staff host strip on every member page.
- [x] P1.5 Observatory home (hero, live chart, how it works, features, Cosmic Archive, pricing, zodiac cards, transmissions, join). Testimonials stay hidden until real ones are supplied.
- [x] P1.6 Current Chapter + Life Compass on the member landing, from real transits only (tested).
- [x] P1.8 Character selection page (/characters) with 12 members (Stargazer featured) and 9 staff; choice saved owner-only.
- [x] P1.7a Global 1950s layer: fonts (Alfa Slab One / Libre Franklin / Bebas Neue / Yellowtail), pill buttons, print-offset cards and panels, halftone, faces-looking-up footer band, poster eyebrow labels on every card.
- [x] P1.7b Specialist portrait banner (place + host) on every member page; Observatory Gift Shop restyle with grouped categories.
- [x] Chart looks: brighter projector (lamp halo, slow flicker, dust) and new Ink-on-paper plate; Projector / Ink on paper switch on My Chart (Nov 4).
- [x] P1.7c Page-specific layouts: AstroBook reader three columns (chapters · reading · insights), AstroBook product page as collector artifact, AstroComic pages, podcasts, counselors, workbooks, private editions, Admin/Developer.
- [>] Zodiac wheels: shared dark projection screen with illuminated diagrams, visible light beam and slow dust across calculated charts and founder wheels; preserve positions and interactions; verify desktop/phone. → O14
- [x] P1.4b Phone "Field Observatory" dock styling.
- [>] P1.9 Signed-in checks at 393/1280 done for dashboard, My Chart, AstroBook, library, relationships, forecast, shop, Sibling Bureau (no overflow, no errors). Admin and founder editions still need an admin/founder session. → O1
- [x] P7a Sibling Bureau (/siblings): brother/sister comparison by channel (talk, home, drive, roles, encouragement) with a practice per channel and third-house overlays; linked from sibling relationships (tested).
- [x] Phone tabs highlight the right section on every member sub-route (tested).
- [x] Issue #1 title/link: shop listing, print page and reader all read "The Alchemist of the Mill Valley" (the shop link's web address keeps its original wording and works).
- [x] P8 Broadcast Engine: channels 01–05 on the Current Chapter TV from real transits, with a slow static change.
- [x] P3a Observation Log: owner-only journal entries with tags; patterns from your own entries and the sky on those days (no AI).
- [x] P2 Context Engine: edit the owner-only personal context from Current Chapter.
- [x] P9 Timeline Hall restyle as an archive wall with retro TVs.
- [x] P10 Founder Command restyle of Admin/Developer.
- [>] P3b Intelligence Layer · P5 AstroComics personal issues · P12 AI Observatory — need AI credits. P4 Living AstroBooks · P6 Portraits · P11 Event system — later phases. → O2, O13

## Completion pass (Nov 2)
- [x] Brighten the home artwork overlay (replaced by the faces-looking-up hero).
- [x] Verify the interrupted edition-view, Admin and home changes; reconcile completed items below.
- [x] Continue remaining book/comic, brother comparison and member-flow implementations; keep externally blocked work explicit.
- [x] Run regression tests and signed-in/public desktop and phone checks.

## Edition views, Zac passage & home (Nov 1)
- [x] Located the dad / 33/6 passage (zac-153) and saved the rewrite under Zac's account (verified Nov 1).
- [x] My chart and Dashboard use the authorized selected edition's birth chart (read-only), never the viewer's.
- [x] Admin grouped into Editions, Products, Orders, Shared Spaces, Members & growth, Platform.
- [x] Public home refreshed (observatory redesign, Nov 4).

## Shop catalog (Oct 31)
- [x] Replaced shop with the 44-product catalog (core, apparel & home, six sign editions); sign filter on the Store page. All 44 listings now carry their catalog photo (extracted from the uploaded catalog PDF).

## Menus, view switch & brand refresh (Oct 31)
- [x] View switch isolation: while Shane views April's or Zac's edition, his own relationships never appear in their menu; a "viewing as" notice with "Back to my edition" shows in the sidebar.
- [x] Shane & Zac menus by plain life topic (Start Here, Past Lives & Karma, Love & Relationships, Family & Brotherhood, Career/Money/Purpose, Shadow Work, Health, Mind & Personality, Spiritual Gifts, Timing, World Systems, Stars & Degrees, More); every chapter listed once, topics fold open/closed, the open page's topic stays open. April's menu unchanged.
- [x] Full "view as" for My chart / Dashboard (Nov 1).
- [x] One place for account switching: merge the edition switch from Admin, account menu and sidebar into one control.
- [x] Separate shared workspaces: April & Shane and Zac & Shane, enforced by the database (space_key + current_shared_space); switcher on /shared, links /shared/april and /shared/zac in Shane's and Zac's menus.
- [x] Registered missing routes; updated /podcasts plan-lock test (Pro = Cosmic features).
- [x] Admin tabs grouped; Developer link without full reload.
- [x] Zac 33/6 rewrite saved (Nov 1).
- [x] Brother comparison: Sibling Bureau (Nov 4). [ ] Zac illustrations and comic art — need AI credits.
- [>] AstroComic: personalised Issue #1 for each buyer, Issue #2 — need AI credits. Title/link mismatch fixed. → O2
- [x] Home top section replaced by the 1950s faces hero.
- [>] Shane's chapter corrections — BLOCKED: Nov 1 credit check confirms 0.00 spendable AI credits. Requested remaining six: sm-10, sm-30, sm-33, sm-45, sm-47, sm-60; earlier 57 temporary drafts are absent, so completing all 63 requires recovering or regenerating those drafts too. No correction requests or saves run on Nov 1. → O3


## Source-answer credit denial (Oct 30)
- [x] Private edition sign-in denial (Nov 1): handle 401/SIGNED_OUT as an access state, offer sign-in on the shared report, and keep denied downloads out of private state.
- [x] Handle expected HTTP denials as inline state across Ask, SmartChat and source summaries; do not throw or save failed requests as answers. AI generation remains blocked until workspace credits are available.

## Finish interrupted corrections (Oct 30)
- [>] Save and validate Shane's corrected private chapters and chapter titles; preserve original backup. BLOCKED: rewrite drafts did not survive the earlier session; AI Gateway returned insufficient credits (402). No replacement chapters were published; original and backup remain private. → O3
- [x] Verify affected Relationships and removal of the self-relationship (Shane account: Zac visible, no self-friend; Zac's saved Shane birth facts match corrected profile; 57 chart/relationship/reader tests pass).
- [x] Verify restored horizontal-cloud logo (one arrival animation, no rotation; browser checked) and remove temporary correction function from deployment and source. Recreate only when the blocked rewrite is resumed.

## Showcase request (Oct 29, evening)
- [x] AstroBook page + AstroComic page: three fully illustrated sample book pages written from Shane's placements under a different name (no personal context)
- [x] Example comic: 8 drawn pages (cover + 7), title moved off the character's face, full read-through
- [x] Private illustrated showcases for April, Shane and Zac: 4 illustrated pages each, the rest as script; owner/share access only
- [x] Investor page: live capabilities, phases, needed work, future social network plan
- [x] Shane and Zac sidebars: short, direct topic titles like April's

## Pre-publish completion (Oct 29 document: "PrePublish Bugs, Gaps and Finishing Implementations")
Every item is checked against the code first; findings already fixed or proven wrong are marked so.

### 1. Private Masterbooks without passwords (lead)
- [x] Masterbooks open by account only: owner, or someone the owner shared the whole book / a chapter with. No passwords, no device tokens. (Server denial verified for a regular member; owner/share access verified in the database.)
- [x] Sharing controls: share whole book or single chapter with April, Shane, Zac or any email; list and revoke; "Shared with me" page and account-menu link. Owner browser walkthrough still needs an owner sign-in.
- [x] Today's access kept as revocable shares (April→Shane, Zac→Shane); April's /april link becomes sign-in + share.
- [x] Session refresh no longer tears down the app; edition switch follows shares (both of Shane's emails); reset password handles code/token links, expiry, confirmation and success.
- [x] Zac in official_editions owners. Zac stays out of April & Shane's private shared space (privacy); client list matches server.

### 2. Personal chart pages (agent)
- [x] Planet/house detail, birth chart, chart guide/elements, reading, data quality, profection, purpose, numerology, Chinese, Feng Shui/Bagua/Flying Stars/Bagua reading/wheel, Other Systems, Volume II, Compendium, uploads routes: signed-in people see their own chart; April keeps her archive pages; no blank-page crashes. (Browser-checked as a regular member.)
- [x] Transit report print / Save as PDF; Chiron pre-1940 note; Zac chart accuracy test; Kua 2005 regression test (formula already correct); lord of the year on profection.

### 3. Relationships (agent)
- [x] Relationship detail/reading/timeline/synastry/Our charts compare against the signed-in person's chart and Kua; Compatibility keeps entered data. (Browser-checked with a temporary partner; no April data shown.)

### 4. Shop, orders and admin (agent)
Audit Oct 29: already done — same-tab cart checkout, Dispatch print-only filter (correct: digital needs no dispatch), Orders final-PDF bucket, subscriber comic PDF, Creator plan check (tier id is 'creator'). Remaining below.
- [x] Admin → Shop & print: Shopify deep links, live product/stock table, print partner matrix; product page with gallery, specs, shipping, sold-out; shop search/sort/type filter in the link; calm offline message; every product loaded (no 50 cap). Browser-checked as admin.
- [x] Dispatch sends/previews/refreshes Lulu jobs and shows Lulu errors and connection; missing address warned instead of crashing (Dispatch + Orders); Orders refreshes every 15s only while an order is moving and the page is visible. Digital orders correctly stay out of Dispatch.
- [x] AstroComic preflight saved on every check (pass or fail), restored on reopen, downloadable as a one-page report PDF (tested); subscriber PDF download already in place.
- [x] Admin → AI & illustrations: AI pause status + Resume (audited); Mystic Ink prompt builder with palette/checklist/copy; print partner matrix with UNVERIFIED tags on admin and /investors; Activity opens on Everyone with any active member selectable; Cosmic Studio plan check already correct. Admin no longer bounces to the dashboard on a fresh load.
- [x] Pricing shows grandfathered plans; checkout return retry/recovery; subscription polling only when needed; invite links use the current site (previews fall back to zodaci.com); custom page delete asks first.

### 5. AstroBook (agent)
Audit Oct 29: payment already waits for a real manuscript (server-checked); remaining below.
- [x] Covers: five curated designs (Midnight Stars, Midnight Ember, Solid Midnight, Violet Dusk, Gold Dawn); textured colour covers; cover editor (crop, pan, zoom, safe zone, print-sharpness check); title = your name, "Your exact placement in print" beneath, AstroBook bottom right — same on chooser, 3D book, PDF page 1 and print file. Artwork redrawn at print resolution with 2:3, US Letter and square reframes (all versions ≥150 ppi; test). 3D-book cover chips now choose the real cover.
- [x] AstroBook as a personal Masterbook: six volumes (I Celestial Matrix · II Twelve Temples · III Planetary Geometry & Aspect Harmonics · IV Esoteric Points · V World Systems · VI Cycles of Time) written from the chart; finished readings woven into their volume; no readings required (verified: Digital and Linen composed in preview). Linen without saved people gets "Your Synastry Keys". Version lists, comparison table, FAQ, public page and sample book updated.
- [>] Decision for owner: World Systems (Volume V) currently starts at Classic; Digital/Pocket have five volumes. Confirm or change (one setting: WORLD_SYSTEMS_FROM). → O11
- [x] Nov 16: decans + Egyptian terms (Vol I) and house-ruler aspects (Vol II) added, Classic and up; opted-in dreams in Vol IV. Earlier note: Page depth: every version now adds an opening letter, dignities, aspect patterns, shadow and breakthrough and ephemeris life cycles (Signature+ midpoints). With no finished readings Digital composes ~38 pages (aim 60–80); Linen ~154 with 12 readings (aim 200–250). Next: per-house ruler aspects and decan/term chapters, or revise targets with the owner.

### 6. Founder editions & member design (agent)
- [x] Shane and Zac edition homes match April's depth (hero, chart title, planet orbs, wheel, volume shelves, module cards).
- [x] ChartWheel gets the illuminated style, larger tap targets (17px hit circles), keyboard selection, reduced-motion.
- [x] Sidebars: Zac has Home/readings/Explore; Shane's Family Editions + shared April link; Zac workbook autosave debounced per question (audited Oct 29).
- [x] Mobile tab active state on member sub-routes (Nov 4, tested).

### 7. Public site & member flow (agent)
- [x] Reading Room: Leo Heroine in Big Three, Gemini Observatory in Transits; Blog ↔ Reading Room links; contact form on /welcome (validation checked at 393px; no test message sent).
- [x] Signup-first CTA; Community sign-in returns; theme CTAs. [x] Demo interactive chart: pick a planet for its calculated position and closest aspects; console sound toggle (off by default), Nov 16. 21 Dec: Community, Wonderings and other sign-in links return to their page (tested).
- [x] Workbook eyebrow, Wonderings link, "Create a chapter about this" topic, Instructions/search leaks, onboarding return to edition, podcast player vs progress overlap, chat safe-area (already padded). Dead Home code removed. 21 Dec: verified with tests; podcast player covered the writing notice, fixed and checked with a local test episode.
- [x] Page titles: pages without their own title take one from the navigation registry (tested); dedicated descriptions still welcome per page.

### 8. AI & payments functions (lead)
Audit Oct 29: Chat/counselors already use the member's chart; podcast/custom page prompts still April-only; checkout lacks membership amount check; webhook lacks checkout activation + invoice events; portal falls back to fixed domain. Podcast assignment is a label, access stays workspace membership (as designed).
- [x] Podcasts for Cosmic members on their own chart + personal context + credits (Cosmic studio + founder podcast maker, which no longer depends on April's chart); custom pages for everyone on their own chart (verified live); Ask/Chat stay on the member's chart; neutral pronouns in workbook/safety prompts; Zac's verified birth saved to his account on first sign-in so counselors use his chart; podcast assignment stays a label.
- [x] Subscription checkout amount check (test prices verified), previews can't take live payments, one membership per account; in-place plan upgrades/switches with proration; checkout return confirms with the provider and retries; billing portal returns to the current site; webhook activates on checkout and syncs renewals/failures; plan status polls only when live updates drop; Cosmic synthesis + chosen tone in readings. Book PDF links stay 60s (fresh link per click, safer). Full paid test purchase not run.

### 9. Wrap-up
- [x] docs/updates-verification.md; regression tests for each rule; browser checks at 393/1280; build clean. 21 Dec.

### Waiting on the owner or outside services
- Store prices/margins sign-off; Lulu live keys + printed proofs; email sender domain; comic printer account; licensed Sabian text; asteroid reference degrees; real testimonials/user counts; live payment test.

## In progress (current request: UPDATES collection, Zac edition, store, investors)
- [x] Separate archive passwords for April, Shane, Zac (edition-scoped unlocks)
- [x] Zac full edition: 198 named chapters from Volumes I–VI, own sidebar/phone menu, classic switch, Diamond Workbook
- [x] Zac's edition granted to shanealecomptegoble@gmail.com (opens once he signs up and saves his birth details)
- [x] April + Shane chapter lists visible without unlock, descriptive titles
- [x] Official AstroBook section for April, Shane, Zac
- [x] Covers: remove Blue Cosmos/Gold Aurora; Midnight Ember variant; solid + gradient options
- [x] Shopify store: posters, stickers, notebooks (prices need owner confirmation)
- [x] /investors page, invite-only, admin-managed access
- [x] Reading Room: 7 illustrated articles, filters, glossary pop-ups, progress bar, save/share
- [x] Official section visibility: April and Zac see only their own Masterbook + AstroComic; only Shane (admin) sees all three (server-checked) 21 Dec: backend test with fictional owners.
- [x] Official AstroComic per founder (built from that founder's chart) + Shane's Illustrated October 2026 PDF in a private page viewer 21 Dec: built; readback needs a founder account.
- [x] Mystic Ink: shared style prefix/negative prompt, palette tokens, 12-sign guide, asset templates, prompt builder; three sample artworks placed — superseded: owner chose the atomic-zodiac style (Nov 6).
- [x] Unified Spec: Full Moon birth by lunar timing, spec orbs + Yod, significance ranking, Shadow & Breakthrough library, Opening Letter, keep readings when birth facts unchanged 21 Dec: covered by existing tests.
- [x] Print report facts in admin production notes and investor page (UNVERIFIED kept) 21 Dec: covered by printPartners tests.
- [x] Zac's workbook prompts served privately (not in the public bundle); answers saved to his account 21 Dec: tested; a refusal no longer reads the private files first.
- [x] Tests: edition password isolation, Zac chart vs Volume I, official visibility, cover list, spec rules 21 Dec: account access replaced passwords; visibility, edition check and cover list tests added.
- [x] Verify every UPDATES document item (checklist in docs/updates-verification.md) 21 Dec: docs/updates-verification.md.


## In progress (current request: navigation & information architecture skill)
- [x] Navigation audit written to docs/navigation-audit.md before code changes (sources, contexts, discovery levels, pain points).
- [x] Member menu rebuilt into five domains (Chart, Readings, Book, Explore, Learn) + Account: desktop mega-menus, phone bottom tabs with domain sheets, admin tools only in Account.
- [x] Wayfinding: domain quick-access row, breadcrumbs on detail pages, "Continue exploring" on every member page, focus/scroll on route change.
- [x] Hubs: Explore hub per spec, Book hub (My Library), Readings hub with core themes restored, Account hub quick links.
- [x] Search, Instructions and welcome tour use the new registry; route-inventory tests prove nothing is lost.
- [x] Verified as admin at 393px/1280px; regular member and April accounts still unverified (need those sign-ins).

## In progress (previous request: finish all remaining implementation)
- [x] Dependency advisories fixed; dependency scan clean (0 known vulnerabilities, 77 packages).
- [x] Lulu Print API integration (Phase 5): admin connection status, live quote per order, submit verified-paid orders, status/tracking sync and signed webhook. Goes live once Lulu keys are added. Remaining: full test run and admin browser check as Shane.
- [x] Admin launch-readiness checklist (Admin → Launch checklist) from live payment, printing, admin and settings signals (Phase 7 "global control checklist") from real system signals.

## Earlier current-request items
- [x] Complete interrupted marketing audit: prices/FAQ verification, route metadata, invitation sharing, honest public claims and mobile/desktop checks; evidence and external limits: docs/marketing-audit-2026-10-20.md.
- [x] Experience Architect audit and repairs; evidence, coverage limits and release gates: docs/experience-audit-2026-10-20.md.
- [x] Chapter readers use consistent navigation, h2/h3 anchors, account-remounted protected room, stale-load cancellation and retry. Founder content walkthrough requires authorized session/password.
- [x] Bookmark account isolation and failed-save feedback; 185 tests pass; actual saved member reading bookmark/reload/remove and phone navigation verified.
- [x] Preserve original upgrade destination through signup/checkout, fix /index welcome redirect, restore non-admin upload exclusion and label comic archive as issue plans.
- [x] Expand Shane’s own archive into chart, theme, system and workbook sections; cross-check source claims against calculated placements without borrowing April’s content.
- [x] Restored late-loaded April archive content; verified her 9 workbook chapters, 45 questions, 46 saved entries, 16 topics and Compendium in her own account; 4 privacy/hydration tests pass.
- [x] Failed lazy imports now show recovery instead of blanking; interrupted demo download, retry, and fresh welcome verified; 3 regression tests pass.
- [x] Requested homepage/demo publication; verified WebM playback and matching reduced-motion fallback; removed decorative numeric eyebrows. Final update requested after verification; deployment completion is not confirmed.
- [x] Admin walkthrough as shanegoble@gmail.com: April's edition opens in admin view; shared space opens without bouncing
- [x] April client page at /april (password link, no account needed)
- [x] Editable print/delivery/fee cost + margin table on Book orders
- [x] Interactive demo (/demo): full vs free reading, podcast sample, 3D AstroBook
- [x] 3D AstroBook mockup on AstroBook order page
- [x] Public core-theme pages (/themes) with titles, descriptions, sitemap entries
- [x] Clearer clickable-card styling
- [x] Cinematic marketing video on homepage, welcome, and AstroBook banners (grain + projector light)
- [x] Demo: Jules Harbor full 7-section reading, linked from Pricing and homepage hero
- [>] Testimonials and user-count social proof (blocked: real customer quotes and numbers from the owner) → O10

## Full document build (Goal run, from checklists in the 12 documents)
- [x] E1 Chart engine: 15 new deductions
- [x] E2 Results page (/results): six tabs with rank-based TierGate, Systems, Deep Dive, AI Readings
- [x] E3 RetroGOOD page: Explorer, tone saved to profile, affirmations carousel, transit overlay, numerology cross-reference
- [x] E4 Report section navigator (MOD-008) on long readings: sticky section list, reading progress, section bookmarks
- [x] S1 Public pricing: monthly/annual, plan intent through signup, FAQ, comparison table, AstroBook cross-sell
- [x] S2 Public homepage (/welcome): rebuilt, verified in browser; footer integrity note; facts strip with real product counts
- [x] S3 Academy learning hub (/academy) and public compatibility page (/compatibility) with Master Build score formula; sitemap/meta/FAQ schema
- [x] B1 AstroBook five versions in pricing, checkout, orders, costs
- [x] B2 AstroBook page: comparison, What's Inside, chapter tabs, 10-question FAQ, gift option, Olivia Chen sample; Lulu print brief
- [x] B3 Book order fulfillment stages (paid → print brief sent → printing → quality check → shipped → delivered) with stage history, customer progress line and CSV
- [x] C1 AstroComic: product page, checkout (monthly/yearly/single), webhook lifecycle, character bible art, chart+transit 24-page issue plan, subscriber archive/address/pause/skip, admin print queue + manifest CSV (physical printing waits on a printer account)
- [x] A1 Admin: grouped tabs (Content / Operations / Platform) with ?tab= persistence, Ctrl+K admin search, audit log viewer, platform settings (feature flags, maintenance, admin list), Activity filters + subscription column
- [x] A2 Admin: Stripe overview via admin-verified function, April activity monitor (activity only, never private text), newsletter drafts/segments (sending waits on email domain), member grants (plan days / bonus credits)
- [x] G1 Referrals page (ZOD- codes, ?ref= links, friend gets 7 days Pro, referrer gets 30 days Pro on friend's first payment), signup bonus claim; installable app (done: manifest/icons)
- [x] R1 Rename leftover "Creator Studio" labels to Cosmic Studio
- [x] D1 Debug Report / site-audit items checked; open only where real-world input is needed: testimonials/user counts, social media accounts
- [>] Sabian symbols: needs a licensed source text (not invented) → O10

## Ready next
- [x] Walked every admin tab and founder pages as Shane; fixed Document Index lock crash, names rewritten to "you" on admin/shared pages, payment mode label, audit empty state.
- [x] Shared podcasts: Whose filter with counts and assign menu work in Shane's own view (were April-view only); verified assign and restore; delete/rename/share report real failures.
- [x] AstroComic production pipeline: per-panel artwork via admin-triggered AI, proof and print PDF (5.5x8.5 + 0.125 bleed, embedded font, 300 DPI preflight), Mark printing requires the print file, illustrated subscriber reader and PDF download. Verified with one real cover (310 DPI) on a removed test issue.
- [x] Cosmic Studio opens for admins and the founders (matched the server rule; it showed an upgrade prompt).
- [x] AstroComic QR panel draws the real scannable code on screen as well as in print.
- [x] Section navigator on protected library chapters and Shane's edition chapters; shared reader exercised with an existing member reading, protected payload still gated.
- [>] AstroComic physical printing (blocked: printer account; CMYK/PDF-X conversion happens in the printer's preflight). → O5

## Launch plan
- .lovable/plan.md (mirrors launch-plan.md) — ongoing launch plan only

- [x] P1 Site settings: maintenance banner + feature switches read through public settings reader (security fix applied)
- [x] V1 Deployed checkout/webhook/admin payments; AstroComic prices created; tests + browser checks on public/member pages and every admin tab (197 tests passing)

## Known external blockers
- Email sender domain — newsletter sending, digests
- Lulu account/API keys — automatic AstroBook print orders
- AstroComic printer account — physical comic printing
- Social media accounts — footer links
- Real Pixartprinting quote (no published prices/API) — printed delivery cost stays an editable estimate
- AI credits top-up (owner action)

## Founder editions (April & Shane)
- [x] Classic view switch for April/Shane (member layout) with banner to return to the full edition.
- [x] April's menu ordered by purpose (chart, houses, timing, systems, books, shared, workbook); planets and personal chart title on her home page; classic view also in the account menu; Shane's edition panel labelled.
- [x] Planet artwork on Results, Deep Dive, Compendium, Transits and Our Two Charts.
- [>] Browser check of April's edition and classic switch (needs a founder session). → O1
- [>] Asteroids Ceres/Pallas/Juno/Vesta (needs Astrodienst/AstroSeek reference degrees for tests). → O10
- [x] Founder access + higher reading limits; Shane Masterbook (63 chapters) at /shane; share-with-April switch
- [x] Side-by-side "Our two charts" page
- [x] Map Shane chapters into topic pages; readings generate on demand from his calculated chart (generation resumed)
- [x] Signed-in April walkthrough: original workbook, saved-entry count, guided questions, topics and Compendium verified without runtime errors.

## Upgrade build (12 documents) — see .lovable/plan/zodaci-upgrade-one-combined-build-from-all-12-documents-2026-10-20.md
- [x] Phase 1a: admin default tab by role, non-admin upload panel removed, styled confirmation dialog replaces browser popups sitewide (retry/filter/subscription bugs were already fixed)
- [x] Phase 2a: Digital Sanctuary palette applied sitewide
- [x] Phase 1b-i: chart anomaly detection (full moon, 29°, stelliums, bucket/handle, grand trine, T-square, grand cross) on My Chart
- [x] Phase 1b-ii: Debug Report items; 15 site-audit issues (social proof and social links need real data)
- [x] Phase 2b-i: single-row welcome menu (About/Blog/Community moved to footer), credit amounts on Pricing
- [x] Phase 2b-ii: homepage section order (hero, facts strip, pillars, sample chart, reading room, process, plans + AstroBook/AstroComic, method, email)
- [x] Phase 3a: Pro $9 / Cosmic $19 (annual $89 / $179) checkout, legacy subscribers grandfathered, renamed sitewide
- [x] Phase 3b-i: monthly AI credits (Free 5 / Pro 60 / Cosmic 150), server-checked in counselors and cover previews, balance on dashboard
- [x] Phase 3b-ii: deduction engine + Key Findings page (/findings) with locked previews for Free
- [x] Phase 4a: RetroGOOD tier rating on My Chart
- [x] Phase 4b-i: RetroGOOD page (/retrogood) + Perception Engine (ranking, narrative, tone)
- [x] Phase 4b-ii: Shane×April synastry page (/our-charts, shared-space only)
- [>] Phase 5: AstroBook 5 versions + Lulu (blocked: Lulu account/API keys) → O4
- [x] Phase 6: AstroComic subscription, checkout and print queue (physical printing blocked: printer account)
- [x] Phase 7a: AI credit use tab
- [x] Phase 7b: Newsletter, April monitor, audit log, settings, Stripe tabs (newsletter delivery blocked: email sender domain)
- [x] Phase 8: PWA, referrals, Academy (email digests blocked: email sender domain)

## Navigation & April finish pass (Oct 21)
- [x] April edition: retry on failed loads, section trail + next page, focus rings, folding Masterbook parts
- [x] Member: get-started banner without chart, Recommended for you on hubs, reading filters + Show all
- [>] April signed-in browser check (needs April's session) → O1
- [>] External: Lulu credentials, email sender domain, licensed Sabian text, real testimonials → O4, O6, O10

## Completion pass (Oct 23)
- [x] April edition load failure shows "couldn't open — Try again" instead of silently switching views
- [x] Classic view: member-listed pages show the member version; April-only pages keep their own content (no unrelated fallbacks); classic search/home follow the member view
- [x] Podcast creation restricted to private-edition accounts; partial uploads cleaned up
- [x] AI credit check fails closed; counselors replay newest 200 turns
- [x] Chart titles never show blank words; ties handled; cover preview copy + "Use recommended"
- [x] Missing landing pages noindexed; privacy FAQ claim made accurate
- [x] Wayfinding from the full sidebar (Shared, Relationships, created pages, submenus, detail-route parents, singleton sections)
- [x] Phone menu: inner close button, background inert, measured header height, focus lands on the new page
- [x] /april shared report: contents list, "shared report" wording, local-only payload
- [x] Launch checklist: dated proof records (test purchase, PDF, print sample, email sender, security review ≤90 days)
- [x] Marketing admin: loading/error/retry, labeled fields, save/publish guards, safe clipboard
- [x] Planet graphics: chart points drawn as points, Chiron small body, unknown → starlight, name normalization
- [x] Promo film: retry + open-in-new-tab fallback
- [x] Cover preview: real-date validation, exact sign-change day detection, arrow-key design choice, long names fit
- [x] Counselors: retry on failed history, generic specialties, accurate privacy note
- [x] Dependency scan Oct 23: 0 known issues in 77 packages after DOMPurify 3.4.17 override (SheetJS CDN tarball unscanned)
- [x] Browser matrix Oct 23 (393/1280): April full + classic via admin edition tab, phone menu, Shane admin launch/marketing, signed-out /books /welcome /lp /april — no overflow, no page errors
- [>] April's Masterbook chapters with the archive unlocked — blocked: archive password is hidden from the agent; owner unlocks once in preview → O1
- [>] Social share image — hosting adds the social preview; set a custom one only from an owner-provided public image URL → O11
- [>] Owner/external: Lulu keys + printed sample, email sender domain, AstroComic printer, licensed Sabian text, asteroid reference degrees, real testimonials, approved test purchase → O4, O5, O6, O10, O9

## Investor + access request (Oct 29, night)
- [x] Investor page: live numbers, trust section, chart-matched shop, comic character creator, 3 comic styles, income projection, social+shop upside
- [x] April can open investor page; menu renamed "Founder Editions"
- [x] Chart accuracy tests re-run (51 passed)
- [x] Pro gets every feature; Cosmic differs only by credits
- [x] Creator Studio: wallpapers, posters, journal pages, affirmation cards — download + save to private library

## Credits, developer dashboard, comic shop (Oct 29, late)
- [x] Credit packs $15/$20/$25/$30/$50/$100 (one-time purchase → credits)
- [x] Developer dashboard (admin): live stats, costs, implemented, gaps, bugs, plans, editable list (Shane only)
- [x] Developer timeline from original "zodaci" project to this build
- [x] Investor page: Creator Studio income analysis
- [x] AstroComic shop: pre-order page, print specs, real delivery timeline
- [x] AstroBook/AstroComic purchase flow checked (Nov 13): book readiness list explains a greyed-out pay button, comic plans, orders page, and the payment return page now says plainly when a payment link can't be confirmed
- [>] Shane Masterbook: 23 chapters use Moon Capricorn/Venus Pisces etc. vs calculated chart — waiting on owner to confirm birth details → O3
- [x] Re-check founders' birth data vs content
- [x] Theme superseded by the Astral Research Authority 1950s redesign (Nov 4).

## Concept mosaic redesign (Nov 4 2026, from the user's Designer concept)
- [x] Forecast page /forecast linked from Learn and its desktop/phone submenu: two original AstroComic illustrations, live general sky and 30-day calendar, signed-in saved-chart TV channels, personal/general slow retro slideshows and calculation/interpretation notes. Existing founder forecasts preserved. Browser verified Learn → Forecast, public slides, authenticated Shane channel/reel and no 393px overflow/runtime errors; 20 forecast/metadata tests pass.
- [x] Home: weathered panel mosaic (motto rail, hero slideshow, observatory poster, five destination tiles, quote plate, Cosmic Archive shelf, How astrology works, Explore the Zodiac, Latest transmissions, Join the observatory).
- [x] Hero slideshow: slide 1 the Cartographer (a woman, never a Vault Boy-like boy) pointing at a zodiac wheel with planet meanings; slide 2 keeps the current faces hero; slide 3 AstroBook/AstroComic. Keep the Yellowtail script line as the subheading.
- [x] Public header as panel plates (logo, nav plate, tagline plate); footer as a navy bar.
- [x] Global panel look: obs-panel = navy plate with mustard inset rule; obs-paper = aged cream paper.
- [x] Member, founder (April/Shane/Zac) and shared dashboards render the same mosaic opening before their animated TV and existing content; Shane/Zac edition libraries include the same opening and chart-fed TV. No chapters changed.
- [x] Preserve animated TVs below the mosaic: Zac desktop/393px channel switching, tuning static and film layers verified. Zac ownership and Shane's two explicit edition shares confirmed in live access records; signed-out redirects to sign-in and unrelated signed-in account renders no private chapters or TV. Admin role alone grants no edition access.
- [>] Verify home and dashboards at 393px and 1280px (home and Zac library TV verified Nov 4; remaining dashboard account matrix pending). → O1
- [x] Repair older member navigation test expectations following Learn consolidation (3 failures: Academy/Blog legacy destinations and Academy breadcrumb label); 24 sky-channel/founder-frame tests pass.
- [x] Preview fonts: package font files were blocked by the preview server, so headings showed a fallback serif; the server now serves them (Nov 4).
- [x] Projector additions (kept the existing look): lamp warm-up on first appearance, faint wall glow behind the screen; hero dial gets lamp beam + dust.

## Implementation Brief build (Nov 5 2026) — see .lovable/plan/zodaci-implementation-brief-full-build-plan-2026-11-05.md
- [x] Founder birth prompt: birth lookup falls back to the account's own official edition
- [x] AstroComic in public top menu
- [x] Shop featured order: books/comics, stickers, bags, rest
- [x] Wave 1 rest: Learn phone overflow (fixed earlier; Demo button row fixed), birth-detail entry returns to the sending page or My Chart (onboardingReturn + StartLink, tested), podcast player sits above both phone docks and reserves page space
- [x] Wave 2: Forecast/Sibling Bureau/Characters/AstroComic in all founder menus, "My Official AstroBook" label everywhere, April loading line, "Viewing: … edition" strip (tested), shop shelves (books & comics → stickers → bags → departments) with side-scrolling rows, portrait book/comic frames, AstroBook + AstroComic lead cards, signed-out "Issue #1", signed-in next unordered issue (tested)
- [x] Wave 3: 3D book uses the Taurus shop cover on all promotional spots (AstroBook gallery, Demo) with drag/touch turning; personalization story + side-by-side specificity examples (sample edition facts, tested) on AstroBook page and home; callouts on AstroComic and book/comic product pages; sample comic relabelled so Issue #1 is the buyer's own
- [x] Wave 4: comic cutout (WebP) on the press slide, starbursts above the Cartographer, 7-word motto rail with descriptors, right column = tall Explore poster + short Forecast plate, hero first on phones/tablets, expanded How it works
- [x] Wave 5: About (mural, pillar drawings, fifth pillar, How we calculate, Why different, founders), Pricing trust section, restyle Demo/BookPreview/themes
- [x] Wave 6: icon set completion, feature-card drawings, place/empty-state art, logo lockup, animations audit
- [x] Wave 7: founder edition homes, Zac menu by volume, Sibling Bureau links, 3-column reader, podcasts/counselors/workbooks restyle, phone dock, Timeline Hall archive wall, Observation Log, context editing from Current Chapter, full-moon + Nodes/Chiron fixes
- [x] Wave 8: Admin/Developer restyle, SEO page data, accessibility pass, full checks, developer activity log

## Nov 6 requests (evening)
- [x] Finish: Atomic Zodiac + department combined filter keeps the collection; visual check of hero projector / retro monitor / classic projector charts.
- [x] AstroBook covers show the sample person's name, birthplace, birth time and date on the cover to show personalization (public sample only).
- [x] Product slide: one "Take the Sky Home" slide with real marketing copy; resize the AstroComic/AstroBook art on it.
- [x] Page openings: new pages open at the top; links with a section open at that section under the sticky header.
- [x] Body text formatting consistency, softer hand-made corner rounding, and plainer, trustworthy copy that doesn't read as AI (keep hero headline styles).

## Atomic collection and chart displays (Nov 6 2026)
- [x] Faces-looking-up artwork is the first/default home slide; Cartographer and print slides remain.
- [x] Atomic Zodiac Collection: curated visual order, newest dates, atomic-only sign/department filtering, atomic editions first within shop categories.
- [x] Live wheels use the hero's dark lamp/dust projection; founder NatalWheel uses an automatic retro monitor; home sample preserves the classic pale tripod projector. Ink-on-paper remains for print.
- Blocked: comics/Shane corrections (AI credits), Lulu keys, notify.zodaci.com DNS, testimonials, Sabian license

## Nov 6 — V2.3 master plan
- [x] Execute approved master plan (.lovable/plan.md): hero slides, mosaic tiles, real 3D covers, cover-style icons, cut-out shop grid, About hero/text, image redraws, V2.3 Gaps 1–47, image library page, build cost at $0.35/credit, founder data extraction last.
- [x] Completeness review of plan against all attachments and the V2.3 doc (Nov 6).
- [x] Phase 1.1: Cartographer slide is now slide 1; phone spacing tightened (woman points at the dial).
- [x] Phase 10: build cost at $0.35/credit on Developer, Admin (Platform → Build costs, admin-editable snapshot) and Investors; open-work estimate with per-item credits (tested).
- [x] Phase 1.2–1.3: three new slides (Astronomy-grade precision, Field guide to the stars, Observatory Gift Shop); six slides, none removed; slow autoplay pauses off-screen. Verified 393/1280.
- [x] Phase 2: Learn-to-read-the-sky, gift-shop window and precision tiles on the home mosaic. Verified 393/1280.
- [x] Phase 3 (shelf): Cosmic Archive shelf shows real product covers from the shop plus the sample AstroBook covers.
- [x] Phase 5: cut-out gift-shop department grid on atomic backgrounds (Store + home window); damaged cut-outs left out.
- [x] Phase 6: About hero "Astronomy-grade precision. Plain-language depth." + "Why Zodaci exists" section; headline fits at 393px.
- [x] Phase 12 logs: Developer "Latest updates" + timeline entries to Nov 6; member and founder dashboards show "What's new" (public-safe).
- [x] Admin Image library (Products → Image library): every site image by area with file name, where used, View and Download.
- [x] Gap 35: Developer dashboard restyled (paper plates, grouped stats, build-cost card, quick links).
- [x] Phase 6 rest: "Why Zodaci" line and trust strip on Pricing and AstroBook pages.
- [x] Phase 9: public sample edition moved off a founder's chart onto the fictional Collector reader (Rosalind Vance) with three new plates; side-by-side examples and AstroComic section updated (tested).
- [x] Sample AstroComic Issue #1 ("Elias") is still drawn from a founder's sign placements and hints at a mill town; redraw for a fictional reader — needs AI credits. (Resolved Nov 13: Issue #1 art already shows the fictional Rosalind Vance — see D1.)
- [x] Phase 3 rest: AstroBook page and Demo turn the same 3D book with real sample covers; shelf books share one angle and lift.
- [x] Phase 4: icon set in the book-cover style — heavier ink, halftone tint, gold orbit ring at emblem sizes, hand-cut badge frames (registry names kept). Destination tile headings fit their tiles.
- [x] Phase 7 rest: desk astrologer art; place/explore/reading-room art refresh.
- [x] Phase 8b: Timeline Hall cycle wall — each member's own returns/squares/oppositions pinned across 90 years with a Now marker (tested, verified 393/1280 signed in); support email is help@zodaci.com everywhere (Gap 2).
- [x] Phase 8a: dashboard TV has a tuning dial, reception bars, a slow sky-wire crawl and full-screen mode (verified 393/1280, signed in).
- [x] Phase 8: V2.3 Gaps (founder art and menus; member page restyles; Observation Log/Context Engine; content; nav/theme check; pricing trust; investor figures).
- [x] Phase 11 (last): Shane's 63 chapters and Zac's documents — blocked on AI credits and owner accounts.

## Nov 6 (late) — V2.3 gaps, this run
- [x] Home shelf: books stand on one ledge, captions sit clear beneath (two lines reserved), first book no longer hides under the arrow; "Sample covers" note centred under the Take the Sky Home stack.
- [x] Theme sweep (Gaps 18, 23, 24, 29, 30, 31, 39, 41, 46): old small-caps/gold eyebrows → label style; founder banners/badges/links squared; header + phone dock (Gap 9); Learn sideways scroll.
- [x] April menus (Gap 5/6): Flying Stars intro + submenu, Interactive Bagua Map intro/rename, menu descriptors; Zac in podcasts + Workspaces hero (Gap 37); new founder topic groups (Gap 44).
- [x] Observation Log (Gap 11) and reading progress/history (Gap 45): owner-only tables, pages, dashboard "Recently read", sidebar read marks (tested, Nov 7).
- [x] Personal Context restyle + Content Center (Gaps 26, 27); "Update my context" on the Current Chapter TV (Nov 7).
- [x] Page restyles (Nov 8): Relationships + detail (15), Counselors (21), My Readings (39), Pricing "same sky" plate (19), Learn (16, already in place). Retrogrades (41) now calculated from each member's own chart: born-retrograde planets, every retrograde period in the next 12 months with shadow dates and houses (tested against published 2024 dates); April keeps her chapter.
- [x] Demo (23) and AstroBook page (24) final pass.
- [x] Sign-based shop picks on member dashboards (36, tested: Sun → Moon → Rising, Atomic Zodiac first, whole-word match).
- [x] Placement attribution (25): reading writers require each claim to name its placement; one revision pass when 3+ claims lack one; custom pages report a quality note (tested, deployed).
- [x] Workbook themes (32): "Based on your entries" on the member workbook (browser-only keyword count), opt-in "Add to my personal context" per reflection.
- [x] Forecast (33): Coming soon banner, 90-day personal timeline by life area (workbook areas first), signal notes as paper cards.
- [x] Investor unit economics/costs/scenarios with sources (47); TV depth (34).
- [x] Reading Room articles expanded (22); shop departments in sidebar (3B); three-column reader (4A: sections · reading · chapter facts on 2xl, tested Nov 10). April plate redraws (Gap 12) moved to Ready below.
- [x] Activity logs (Developer + dashboards) updated; tests; 393/1280 checks.
- Note: V2.3 "Mystic Ink" image prompts are read as the atomic-zodiac style (owner decision). OG image (Gap 14) left to hosting per standing rule.

## Execution batches 1–42 (see chat batch specs)
- [x] Batch 1a: Astral Bureaus group in founder menus; Archive, Keepsakes, Sibling Bureau in member "Bureau & Museum"; Shane "Full Masterbook" button opens contents
- [x] Batch 2: supplier shortlist on Investor page (estimates labelled)
- [x] Batch 3 (part): April chapter document filter + reading times
- [x] Batch 4 (part): welcome "first ten pages" sample drawer
- [x] Batch 5 (part): shipped email with tracking from print webhook
- [x] Batch 7 (part): four SVG teaching diagrams on Learn
- [x] Batch 1b: next-step links on dead-end pages (context, credits, creator, investors, developer)
- [x] Batch 3b: plain-language "What's new for you" notes + account glance on April's, Shane's and Zac's homes (content/founderNews)
- [x] Batch 4b: per-person first-ten-page AstroBook + AstroComic previews (library, official editions, comic page)
- [x] Batch 5b: monthly credit refresh confirmed (calendar-month allowance in credit_status)
- [>] Batch 5c: automatic print dispatch after a hold — blocked: needs Lulu production keys and Shane's go-ahead (spends real money) → O4
- [x] Batch 6: personalised shop items ("personalized" tag) collect recipient birth details as cart-line attributes; cart lines keyed per recipient
- [x] Batch 8: AstroComic issue switcher (next three issues) and planet cast art on previews
- [-] Batches 9–42: superseded by the master resource v3 batch plan below (all free batches done)

## Master resource v3 batches (Nov 13 2026)
- [x] B1–B12, V0, P1, P3, P4, P5, C1 (dream readings), C2 (diary photo/PDF reading), C3 (photo characters)
- [x] Cosmic Studio name (replaces Creator Studio)
- [x] D1 sample Issue #1: existing art already shows the fictional reader Rosalind Vance consistently; no redraw needed unless the owner asks
- [-] P2 My Comic deferral — skipped by owner (risky)
- [>] E1 Lulu sandbox proof — blocked: sandbox rejects saved keys (need sandbox keys or go-ahead for production) → O4
- [x] Referral reward: 20 bonus credits per subscribing friend (owner chose credits)
- [x] Member dashboard character badge (Stargazer default)
- [>] Owner decisions: email sender domain, legal sign-off Privacy/Terms → O11, O6
- [x] Keepsake print PDFs (certificate landscape, Star Scroll 8.5×14)
- [x] Spine width from page count in the 3D book (Lulu paperback formula; hardcover estimate)
- [>] Cover customizer travels with order + Lulu cover-dimensions check — blocked on working Lulu keys → O4
- [x] Museum microfilm reader, Investigations "Archive this case", citation drawer
- [x] Print & Physical Goods pavilion tabs, staff question chips, 393px tap-target pass (public pages; signed-in pages not rechecked)

## UX/navigation/design pass (Nov 13, "start from the beginning and complete all mentioned")
- [x] Audit: five hubs, phone tabs, breadcrumbs, homepage demo, book preview, context flow already built (B1–B12)
- [x] Phone check signed in (393px): dashboard, chart, timeline, other systems, consult, archive, readings, explore, shop — no sideways scrolling
- [x] Fixed Explore crash for founder accounts (menu data missing outside member layout)
- [x] Larger tap targets for My Readings topic chips and "Show all topics"
- [>] Lulu AstroComic printing — paused by owner, finish later (deploy + quote check) → O5
- [x] Ready-made public pages (title, description, summary) shown instantly before the app loads; home page code fetched in parallel

## Goal run Nov 13 (evening) — demos, previews, AstroBook/AstroComic, content generation, Zac, performance, home, navigation, UX
- [x] Colour tuning first pass: one yellow main button on Pricing/AstroBook/AstroComic, crisper ink on cream cards, stronger card edges on phones
- [x] Performance: dashboard main-thread freeze fixed (wording helper loop); after-load busy time now ~0.5s on dashboard and Zac. Re-read real-visitor speed figures after the next publish
- [x] Performance: transit cache, pdfjs pre-bundle done; no leftover will-change; My Comic deferral stays skipped (owner)
- [x] Interactive demo runs the real wheel, reading section, book spread and comic page on the fictional reader (Part 15)
- [x] AstroBook showcase and AstroComic preview parity: /demo, /astrobook and /astrocomic share the same open-book and comic readers; sample book error text names the one fictional reader
- [x] Founder pages: automatic one-time retry before showing "Retry" (Official AstroBook, Zac workbook)
- [x] Zac: dashboard leads with his library and investor overview in plain language; updates feed current
- [x] Navigation: welcome tour (member shell, tested), Sibling Bureau add-and-return, Compendium guide (tested), Results/RetroGOOD/Siblings exit links, no-chart prompts
- [>] Content generation: reviewed placement library + transit templates feeding readings — blocked: needs owner go-ahead to spend AI credits writing ~216 entries and owner review before they feed readings → O2
- [x] Home-screen install prompt (manifest already present; no offline caching)

### Performance plan (Nov 13, approved)
- [x] Phase 1: Stripe pure import, FirstViewReveal batching, transit cache + deferred 31-day events, pdfjs pre-bundle, will-change removed
- [x] Phase 2: dashboard skeleton, ParticleField pause/throttle
- [x] Phase 3: interactive demo with real components, AstroBook showcase, comic preview parity
- [x] Phase 4: Zac plain-language overview, auto one-time retry on founder pages
- [x] Phase 5: home-screen install prompt, final 393/1280 nav check (no sideways scroll; RetroGOOD filters enlarged for phones)

## Nov 13 — Phases 3–5 + cleanup
- [x] Removed six unused font packages; kept Stripe (memberships, credits, books, comics) and motion (used by AI shimmer).
- [x] Founder editions list retries once automatically.
- [x] Demo steps jump to the live chart, reading and book sections.
- [x] Phone home-screen prompt (manifest only, dismiss remembered).
- [x] Deleted retired demo podcast asset (unused).

## Nov 13 — Safety check after slimming
- [x] Fixed About page (and other fallback pages) crash from the slimming pass
- [x] Browser sweep: 22 public + 14 signed-in pages clean; fixed dashboard freeze from the wording helper rewriting text endlessly
- [x] "Continue exploring" links at the end of Results, RetroGOOD and Siblings
- [x] Zac's library links his investor overview; overview opens with a plain-language summary; workbook framed as a private notebook
- [x] Member, founder and developer feeds updated

## Nov 14 — Part 28 sweep (42 batches + 11 pages, Shopify) — see docs/master-implementation-resource.md Part 28
- [x] Step 0: memory refreshed (obsolete agency memories removed; design, brand, commerce split, calculation trust, planned modules, founder boundaries saved)
- [x] Step 1: Part 28 written; feature register (src/lib/featureRegister.ts); owner reference copy in Files
- [x] Step 6: investor page lists every feature with status; developer dashboard "Next implementations"
- [x] Step 2 checks: credit renewal, contact spam, comic archive confirmed live
- [x] Step 2: "Share my signs" public link (signs + first name only); 11 pages opened signed out at 393/1280 — no crashes, no sideways scroll
- [>] Step 2 follow-up: signed-out visitors to /ephemeris and /chinese are sometimes sent to sign-in (needs a decision: public or member-only) → O11
- [x] Step 3: five-spread AstroBook showcase; demo polish (done as T1.2; My AstroComic issue picker remembers the open issue in the link, Nov 16)
- [>] Step 4: variant paging, admin shop layout, order fields — Shopify order history blocked (admin app), emails blocked (sending domain) → O7, O6
- [x] Step 5: "How we calculate" copy (T1.4) and feature copy checked against the register (21 Dec); product descriptions are written by the owner in Shopify
- [>] Step 7: overnight items — 21 Dec: built ones recorded in docs/audit/part30-later-slices-2026-12-21.md; "overnight list", "explainer" and "uncertainty helper" have no written spec → O13

## Nov 14 — Finish Part 28, investor readiness first (approved)
- [x] T1.1 Investor page: needs list from register blockers, revenue by product
- [x] T1.2 Five-spread AstroBook showcase, demo polish, comic sample
- [x] T1.3 Admin shop layout
- [>] T1.3b Product descriptions — blocked: Shopify sign-in needed to read listings, then owner approval → O7
- [x] T1.4 "How we calculate" copy on home, pricing, books, investors
- [x] T1.5 Decided: no Ephemeris page exists; Chinese page shows April's pillars, stays member-only
- [x] T2 Contact trap field, variant paging, shop-order note, 11 unbatched pages checked
- [>] T2b Shopify orders on My Orders — blocked: store-owned Shopify admin app → O7
- [x] T3 Part 28 final, reference v2 + PDF, instructions text
- [>] T4 Later items — 21 Dec: Forecast TV, stamps and windowing done; founder-doc check (needs founder documents) and pen-name handle (owner decision) open; three items without a written spec → O13 (pen names and founder document check built 22 Dec)

## Nov 14 — Part 29 navigation audit, live data, UX states (approved)
- [x] Audit table, overlaps, route map in master resource Part 29 and reference v3
- [x] Today's ephemeris + UTC/local times + error/Retry on Moon Calendar
- [x] Not-found pages for lessons, articles, themes; header/footer link test
- [x] Results and Chart Calculator error/Retry and inline field messages
- [>] Compatibility card design — waiting: owner picks option A, B or C (Part 29.6) → O11
- [>] Ephemeris page, Famous Charts — planned later (Famous Charts needs sourced birth data) → O10

## Nov 14 — Part 30: all remaining items from both plan collections (approved)
Full ordered list: docs/master-implementation-resource.md Part 30.
- [x] Slice 0 documents (Part 30, reference v4)
- [x] Slice 1 Compatibility cards, option A
- [>] Slices 2–8 Tier 1 — 21 Dec: 2, 3, 5, 7 (monthly recurring revenue + retention), 8 (export) done; 4 waits on an approved test purchase; 6 cost per call needs live provider answers → O9
- [>] Slices 9–17 Tier 2, 18–21 Tier 3, 22–30 Tier 4 — 21 Dec: item-by-item status in docs/audit/part30-later-slices-2026-12-21.md → the item-level table in docs/audit/final-completion-2026-12-22.md
- [>] Waiting: email domain, Lulu production, comic decision, Shopify admin app, licensing, real testimonials → O4, O5, O6, O7, O10

- [x] Part 30 step 2: locked Pro sections show a clear line from the member's own chart (signs/counts only)
- [x] Slice 3 AstroBook three-page teaser (Sun, Moon, Rising from the saved chart, no AI)
- [>] Slice 4 gift an AstroBook written from the recipient's birth details: built (recipient picker, dedication page, gift notice email, recipient download, locks); browser walk-through of a full gift order still to do → O9
- [x] Slice 5 15-point accuracy suite: 13 public Swiss Ephemeris moments + both founders, Part of Fortune, polar Porphyry notice, southern hemisphere; public /accuracy page reruns it live
- [x] Slice 6 admin AI spending: Admin → AI spending shows uses by feature/day, month-end projection, last month (Nov 16). Tokens/dollar cost not recorded per call; budget alert open — 22 Dec: model and token counts are recorded when the AI service reports them, with an admin report and in-app limit alerts. Dollar cost stays "not reported" until a service reports one.
- [x] Slice 26 Solar Return · 27 progressions (/progressions, Swiss Ephemeris references) · 28 Academy progress · 29 read-aloud (device voice only) · 30 ephemeris page (21 Dec; video lessons and Famous Charts stay blocked)
- [>] Slices 22–25 — 21 Dec: archive paging, activity counts export, case stamps, newsletter unsaved-changes/copy/15-minute rule done; past versions, test send, typed SEND and reports wait on a storage decision and the sender domain → O6 (past versions now kept, 22 Dec)
- [x] Documents: Part 30 progress in master resource, feature register, developer log (21 Dec); owner reference v5 not regenerated (no v4 copy in Files)

## Nov 18 — Book/comic presentation and About completion
- [x] Consolidate AstroBook into one live sample/member reader; remove cramped duplicate previews and place the sample beside its introduction.
- [x] Preserve AstroBook’s established Atomic Zodiac cover; redesign Shane’s comic cover only, retaining private chart boundaries.
- [x] Complete related book/comic explanatory sections and readable responsive spacing.
- [x] Rewrite About around chart specificity, supported methods, private context and calculation transparency; replace generic horoscope positioning in public copy.
- [x] Run regression tests and desktop/mobile reader checks.
- [x] Shane’s comic cover: finish a redesigned Shopify-style retro Atomic Zodiac comic cover, distinct from the unchanged AstroBook artwork.
- [x] Final review: enhance relevant product, About, investor and pricing copy/spacing where needed, without changing unrelated functionality.
- [x] Strengthen waitlist copy and depth while preserving existing signup delivery and the approved visual direction.
- [x] Add concise calculation proof and privacy reassurance beside waitlist signup and clarify value on pricing/investors.
- [x] Enhance Relationships and Learn landing hierarchy/spacing; include relevant unfinished Learn hub items except article expansion.

Verification: 156 suites / 1,281 tests pass; preview build OK. Desktop/393px checks cover public product pages, About, authenticated book/customizer and Shane comic, Learn, Relationships, pricing, investors and waitlist. Waitlist delivery was preserved but a new confirmation email delivery was not tested. Existing Academy progress remains in Part 30, outside this presentation pass.

## Nov 20 — Unified Retrograde Guide
- [x] Consolidate navigation and member rendering at /retrogrades; preserve /retrogood as a redirect.
- [x] Add ephemeris-derived recent debrief, active stations and 12-month calendar with shadows, houses and double-Rx.
- [x] Retain natal dignity, patterns, tone, affirmations and transit tools without gamified labels.
- [x] Verify calculations and navigation regressions; all 156 suites / 1,294 tests pass. Signed-in guide browser walkthrough remains unverified.

## Nov 20 — Shared book and comic storytelling
- [x] Keep one main AstroBook reader, personalized for signed-in readers and fictional for public visitors; preserve authorized founder chart inputs.
- [x] Strengthen About’s side-by-side examples with measured compound placements and practical, human interpretations.
- [x] Integrate a chart-relevant external-influence cast member into every generated comic issue and preview; keep astrology dates and terminology out of protagonist dialogue.
- [x] Verify shared comic presentation and storyline regressions: 1,294 tests pass; personal book page turns, comic pages 18–19 cast beat and PDF download verified; desktop/mobile checks show no sideways overflow or browser errors.

Verification limits: the current signed-in account exposes no official Shane comic reader, so its authorized founder walkthrough and a populated paid archive were not exercised. Public samples remain fictional; no edition access rules were changed. Preview build OK.

## Nov 20 — Uploaded Master Plan, Phases 1–3
Execution details: docs/master-phases-1-3.md. Preserve existing canonical routes and fictional reader; never copy founder facts into public fixtures.
- [x] Phase 1: ledger-only calculations, external cast controllers, shared 24-page digest and distinct authorized founder issues; new admin drafts use the same engine and saved scripts stay unchanged.
- [x] Phase 2: one personalized hero reader with sample switch; richer measured About examples.
- [x] Phase 3 visual tools: age 0–100 profection wheel, Four Pillars/Lo Shu, relocated solar return bi-wheel, Jones shapes, node options and planetary speeds.
- [x] BaZi strength: visible-element/resource support count is live and clearly distinguished from full seasonal/hidden-stem strength assessment. Full assessment remains outstanding; no invented strength verdict. — 22 Dec: the seasonal hidden-stem model was already live; its hidden-stem table is now checked against an independent library (one order corrected, method version seasonal-2). The weights stay a disclosed convention; no universal strong/weak verdict is claimed.
- [x] Verify regression suites, clean preview, signed-in flows and 393px/1280px layouts; record external-reference/access limits.

Verification: 159 suites / 1,335 tests pass; preview build OK. Independent Swiss Ephemeris true-node references agree within 0.1°; existing 15-chart benchmarks, timed/untimed books/PDFs, transits, compatibility and ledger/privacy regressions pass. Signed-in saved-chart book/sample switching, book/comic turns, real solar-return relocation, BaZi/Lo Shu and true-node switching verified without browser errors or horizontal overflow. Profection remains correctly Pro-gated for the available free account: age/ruler math tested, paid slider browser walkthrough not exercised. Founder covers/scripts are tested with explicit edition identity, but available account has no authorized founder comic; founder-specific walkthrough and owner-approved authorial scripts remain unverified. Canonical fictional reader remains Rosalind Vance, not newly invented duplicate fixtures. Phase 4–6 work and print production unchanged.

## Nov 21 — Experience plan Phases 1–4 (see approved plan)
- [x] Phase 1 navigation: four public pillars, Observatory Decks, extended Cmd+K
- [x] Phase 2 synthesis: paradox matrix, BaZi cross-check, vignettes, three-layer cards
- [x] Phase 3 investors: thesis, live inspector, economics breakdown, measured asset register
- [x] Investor scenario calculator: $100–$50k+ amounts, ownership share, conservative/base/growth outcomes (illustrative)
- [x] Phase 4 graphics: medallions, background cast, tactile controls
- [x] Painted graphics pass: home dome slide + station folios, AstroBook/AstroComic/Keepsakes heroes, Learn/Compendium/Ephemeris/BaZi/Relationships banners, spot-art stipple, April/Shane/Zac edition headers

## Dec 13 — Master plan batch 1 (A0 baseline, C02)
Records: docs/audit/A0-baseline-2026-12-13.md, A0-routes.md, A0-functions.md, C02-credit-fail-closed.md. Sequence: 01–02 baseline · C01–08/C22/C26 credits · 03–06 founder access · 07–10 readings · 11–14 public journey · 15–16 studio/jobs · 17–18 comic · 19–20 audio · 21–23 books/archive · 24–26 plans/fulfillment/investor · 27–28 regression/release.
- [x] A0: baseline f6e3b0a1 measured (tests, type check, build pass; lint fails with 90 pre-existing errors); routes, functions, access contexts, preservation and rollback recorded.
- [x] C02: credit pre-check fails closed on missing, ambiguous or malformed credit data; 49 function tests; consumers verified.
- [>] C02 deployment of the 11 credit-checked functions — waits on approval (no production operations in this batch). → O15
- [>] C01–C08, C22, C26 (docs/audit/C01-C26-credit-controls-2026-12-13.md): atomic credit holds, daily budgets, charge-on-saved-result, server-checked sources and one entitlement resolver are built across all 16 AI functions with database and handler tests. Stopped when credits ran out. → O15, O11
- [x] Re-run the full function suite, Vitest, type check, build and lint (18 Dec: 155 function tests, 1,424 app tests, type check and build pass; lint still fails, see A1). Record: docs/audit/C06-source-authority-2026-12-18.md.
- [x] 18 Dec: main's a35c9fb1 changes brought into this draft (generated types kept); passage wording and labels now come from the server's copy in all six passage-taking functions; comic-art finished-stream, topic-readings failure/stop and edition-correct rewrite tests added.
- [x] Remaining C-items (21 Dec): per-use consent for personal notes with completion-time checks; admin daily limits and reconciliation list. Record: docs/audit/remaining-work-2026-12-21.md.
- [x] F1 confirmed Dec 22: keep the existing policy; failed or stopped readings still use a credit. No charging behaviour changed in the release.
- [x] Remaining owner decisions from 18 Dec: a stopped rewrite marks the earlier reading failed (F2); April-only source filter runs only in the browser (F3). — Done 22 Dec in draft 5: an earlier reading stays untouched until its replacement is finished (F2) and the April-only rule also runs on the server (F3). Not deployed.
- [>] Owner decisions: daily limit values, 3-vs-1 credit price for portraits, uncharged stopped replies, Free access to source answers. → O11
- [x] Deploy the approved consent/chart-id/private-edition functions after approval (Dec 22; nine functions and live refusal checks, listed above). Other AI-function deployments in C02 remain separate.
- [x] A1 (21 Dec): lint gate at 0 errors; backend functions stay linted except the untyped-value rule.
- [>] Pending evidence: staging recovery drill; founder, shared-space, investor, paid and admin account walkthroughs. → O14, O1

## Dec 18 — Chart facts and first visitor journey (plan items 05, 06, 11, 12)
- [x] Draft restored on top of main a35c9fb1 after the refresh (71 draft-only files put back exactly; roadmap, Companion, SocialIntegration and generated types kept from the draft, which already held main's edits).
- [x] 05: aspect direction calculated (applying / separating / undetermined); Vedic minutes round down; chart fact register and feature-to-fact map in src/lib/chartFacts.ts; sample text prints its degrees from the calculated chart (Sun 12°28′, Mercury 7°48′). 174 suites / 1,443 tests, type check pass.
- [x] 11: "All results and tools" on Explore, checked in a browser; its search word, and the demo's tab, chapter and chart view, live in the address so Back and reload restore them. Shared starfield header, paper body, teal inspection controls and vermilion action.
- [x] 12 (21 Dec): "Explore sample results" first on the pre-launch page and /welcome; /demo opens on Rosalind's illustrated passage with "What this draws on", ringed chart points, Focused view / Full wheel / Positions, and "Continue this chapter"; resume panel on Consult the Observatory. Record: docs/audit/05-12-chart-facts-visitor-journey-2026-12-21.md. 176 suites / 1,459 tests.
- [x] 05: fact sheet with method, source and certainty on Placements & Houses (members and demo), with a download; wheel, chapter and download print the same minute.
- [x] 06 (21 Dec): each saved reading can remember the chart id it was written from (optional field added in this draft only; reaches the app when the draft is accepted). topic-readings writes it after a verified finish (not deployed); the reading page and dashboard shelf compare by chart id and fall back to the save date for older readings. Checked in a browser with two test readings (removed afterwards). Owner-only "Correction notes" on April's Masterbook chapters compare the placements a chapter writes out with the owner's calculated chart; the chapter text is never changed.
- [x] 05 (21 Dec): clock times inside a daylight-saving change are flagged (skipped or repeated) and make angles and houses provisional; fixtures for the 2020 equinox sign change, both clock changes, 69.6° north in all four house systems with the Porphyry fallback, and aspect direction against three published events (2020 great conjunction, April 2024 New Moon, March 2024 Full Moon).
- [x] 11 (21 Dec): "Sample results first" switch in Admin › Platform settings (on by default; off restores the earlier first action, the sample stays open), checked both ways in a browser. Reference screenshots saved to Files (zodaci-baselines-2026-12-21).
- [x] 12 (21 Dec): element and mode balance with real counts, ruler network and Connection Atlas with filters and a list equivalent, on Placements & Houses for members (Pro/Cosmic) and the demo; filters live in the address. 181 suites / 1,484 tests.
- [x] 06 (21 Dec): chart ids on episodes, Sky Portraits, Cosmic Studio designs, book orders and comic drafts; saved, append-only correction history.
- [x] 06 (21 Dec, evening): owner-only correction notes and history on Shane's and Zac's chapters, compared with the edition's own saved birth details.
- [>] 06 still open: walkthrough as a real edition owner (needs April's, Shane's or Zac's account). Approved backend functions deployed Dec 22. → O1
- [x] 05 (21 Dec): Swiss Ephemeris references for high-latitude angles and cusps and a separate-library Ba Zi set, within 0.1°; found and fixed the Ascendant returning the setting point inside the polar circles.
- [>] 11 still open: side-by-side comparison with the linked concept images (not available in this draft). → O14
- [x] 12 (21 Dec): shared timeline, contact grid and tradition diagrams with list/table equivalents; 188 suites / 1,523 tests, 163 backend tests.
- [x] 12 (21 Dec, evening): timeline carries Moon phases, slow-planet transits, solar return and profection year; sample passage and chapters link to the matching comic page and back. 190 suites / 1,540 tests, 163 backend tests; lint 0 errors, 110 warnings (reasons in docs/audit/remaining-work-2026-12-21.md).
