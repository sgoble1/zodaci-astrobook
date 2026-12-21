# Remaining work pass — consent by use, daily limits, chart ids, correction history, shared diagrams, accuracy (21 Dec 2026, third pass)

Draft 4 only. Nothing deployed, accepted, charged, emailed, printed or generated. Providers mocked; tests reach only the
draft backend on 127.0.0.1:8001. Hosted tests (`admin-stripe-overview`, `create-checkout`) were not run. Builds on 3ced9e54.

## Built
| Item | What | Where |
|---|---|---|
| C07 consent by use | Each personal note lists its allowed uses: readings, consult, audio, studio. Old notes (no list) keep every use. Every writer filters by its use; the completion fence re-checks the use before saving. topic-readings gained a completion-time check it did not have. | migration 0105 (`personal_context.purposes`), `_shared/context-consent.ts`, `completion-fence.ts`, creator-studio, make-podcast, generate-page, topic-readings, observatory-consult; `lib/contextConsent.ts`, `components/context/NotePurposes.tsx`, `pages/PersonalContext.tsx` |
| C02/C07 admin limits | Admin › AI spending now lists each feature's daily limits with 24-hour use and lets an admin change an existing row or switch it off (server-checked, validated). Reconciliation list of requests that did not end in a normal charge, grouped by kind. Limit values unchanged. | `admin_ai_budget_overview`, `admin_set_ai_budget` (0105), `lib/aiBudgets.ts`, `components/admin/AiBudgets.tsx` |
| 06 · 02C chart ids | Episodes (make-podcast, creator-studio), Sky Portraits, Cosmic Studio designs, book orders (recipient's chart for gifts) and comic issue drafts record the chart id they were made from. | 0105 (`library_items`, `book_orders`, `comic_issues` `.chart_snapshot`), functions above, `useLibrary`, `CreationMaker`, `Books`, `ComicQueue` |
| 06 · 02D correction history | Owner can save a dated record of a chapter comparison. Append-only, owner-read, edition-owner-insert; stores a checksum of the chapter, the chart id and the compared placements, never the chapter text. Originals untouched. | 0105 (`archive_correction_notes`), `lib/correctionHistory.ts`, `components/readings/CorrectionHistory.tsx`, `CorrectionNotes`, `MasterbookChapter` |
| 12 · 05B shared diagrams | Retrograde timeline (12 months), two-chart contact grid (no score), Ba Zi pillars, Lo Shu square, Eight Mansions compass; each with a list or table. | `lib/chartDiagrams.ts`, `components/chart/{ChartTimeline,ChartComparison,TraditionDiagrams,ChartOutlook}.tsx`; mounted on Placements & Houses (members Pro/Cosmic and demo), demo synastry, Relationship detail |
| 05 accuracy | Independent references added: Swiss Ephemeris 2.10.03 (pyswisseph, Moshier mode) for Sun, Moon, Ascendant, Midheaven and all cusps at 69.6°N (five moments), 64.1°N, 60.2°N and 54.8°S in four house systems; lunar_python for eight Ba Zi charts incl. both sides of Lichun. | `lib/fixtures/independentReference.json`, `lib/independentReference.test.ts` |
| A1 lint | 135 errors → 0. Backend functions stay linted except `no-explicit-any`; 12 app errors fixed without behaviour change (three documented exemptions). | `eslint.config.js` and the files it named |

## Finding fixed: Ascendant inside the polar circles
The reference check failed for two of five Tromsø moments: the app returned the point setting in the west (azimuth 208°
and 190°, checked with the Swiss horizon routine) as the Ascendant. `angles()` now takes the opposite point whenever the
result is not within 180° after the Midheaven, which is the eastern rising degree. Charts below the polar circles are
unaffected (all earlier accuracy tests pass unchanged). Any saved chart for a birthplace above about 66.5° latitude can
change its Rising sign and houses when recalculated; this draft's data holds none.

## Evidence
- Backend function tests, safe set (16 files): 163 passed, 0 failed (was 155). New: `_shared/context-consent_test.ts` (7), `book-order-pdf/retrieval_test.ts` (1).
- App tests: 188 files / 1,523 tests pass (was 181 / 1,484). Type check passes. Preview build OK. Lint: 0 errors.
- Approved edition retrieval: a paid order returns the frozen file; after the working manuscript is replaced the same bytes come back; the reviewed snapshot equals the approved manuscript byte for byte; another member gets 404, unpaid and held orders 409.
- Browser, 1280 and 390 wide, signed out: sample passage → same chapter (Sun 12°28′) → book section → episode player; timeline lists 10 periods; pillars, 9 Lo Shu squares; contact grid 46 squares with list; no sideways scroll (a 382px overflow from hidden labels was found and fixed).
- Browser, example admin account: a note saved for podcasts only, then set private; admin limits load, an invalid limit is refused, a change saved and was put back; reconciliation shown.

## Not verified
- Correction history as a real edition owner (needs April's account; this draft has no edition owners). Covered by the database test with a fixture owner and a screen test with fictional text.
- Relationship detail contact grid in a browser (no saved relationship opened); same component as the demo.
- Screen reader pass; comparison with concept images (not available).
- The demo has no comic step; /astrocomic opens signed out but the passage → comic link was not built.

## Still open
- Deploy the changed functions (owner approval). Until then the app keeps the old single switch behaviour on the live backend.
- Owner decisions unchanged: daily limit values, portrait price, F1–F3, Free access to source answers.
- Chart ids are recorded going forward only; existing rows stay empty. Comic issues carry it at draft time only.
- Correction history exists for April's Masterbook chapters only; Shane's and Zac's chapter pages do not show the notes yet.
- Timeline covers retrogrades only (no transits or profections on the shared track).

---

# Fourth pass (21 Dec 2026, evening) — the gaps listed above

Draft 4 only. Nothing deployed, accepted, charged, emailed, printed or generated. No database structure change in
this pass. One disposable saved person (fictional) was added for a browser check and removed afterwards.

## Built
| Gap | What | Where |
|---|---|---|
| Passage → comic → back | Each sample chapter, and the first-fold passage, links to the drawn sample-comic page for the same part of the fictional reader's chart. The comic page opens first on /astrocomic with the chapter it came from, the chart points both use, the same chart id the chapter prints, and a link back to that exact chapter. An address that names no real chapter shows the normal page. | `lib/sampleJourney.ts`, `components/sample/SampleComicMatch.tsx`, `pages/AstroComic.tsx`, `pages/Demo.tsx`, `components/sample/SampleResult.tsx` |
| Correction notes for Shane and Zac | The owner of Shane's or Zac's edition sees the correction notes and saved history under each chapter. Ownership comes from the backend's answer (`is_own`), the comparison uses the birth details saved for that edition (never the viewer's profile), and an admin view, a shared reader or the owner of another edition sees nothing. The archive is read only; saving is the same append-only history as April's. | `lib/officialEditions.ts` (`editionIdentity`), `components/readings/EditionCorrectionNotes.tsx`, `CorrectionNotes.tsx`, `pages/ShaneEdition.tsx` |
| Timeline beyond retrogrades | The twelve-month track now also carries every New and Full Moon (with house and natal contacts within 3°), each slow-planet transit to a personal point on its closest day, the solar return (calculated instant) and the start of the profection year. All dates are also in lists. Without a birth time: no houses, no profection year, no transits to Moon/Ascendant/Midheaven, solar return to the day only, and the page says so. | `lib/chartDiagrams.ts` (`chartTimeline`), `components/chart/ChartTimeline.tsx`, `ChartOutlook.tsx` |
| Warnings | 128 → 110, 0 errors, no check switched off. Seven stale exemptions removed; nine effects now depend on the account id they actually use; three lists no longer rebuild on every render. | Onboarding, six backend files (comment line only), Characters, Observatory, MemberAnswer, MemberDashboard, MyTopicReading, ShaneEdition, Keepsakes, MoonCalendar, MemberWorkbook |

## Warnings left on purpose (110)
- 98 are a development-only hint (a file exports a screen piece and a helper together, which only affects live reload while editing). Clearing them means splitting about sixty files; not done in a preservation pass.
- 6 are request counters bumped when a page closes, so a late answer for a previous account or page is dropped. The suggested change would stop that protection.
- 3 are deliberate re-runs (the Retrograde Guide "Retry" buttons; the founder slide list refreshing when April's space loads).
- 2 are 10/30-second refresh timers (Community, admin activity) and 1 is the shared-space list refreshing when the open conversation changes. Changing them alters when data reloads; left for a pass with those accounts available.

## Evidence
- App tests: 190 files / 1,540 tests pass (was 188 / 1,523). New: `sampleJourney.test.ts` (5), `EditionCorrectionNotes.test.tsx` (5), timeline tests (+7, one existing file). Type check passes; preview build OK; lint 0 errors.
- Backend function tests (hosted ones excluded, 16 files): 163 passed, 0 failed (150 + 13 in two runs). The existing database test already proves a Zac owner can add history and nobody else can, and that entries cannot be changed or removed.
- Browser, 1280 and 390 wide, signed out, by keyboard: passage → comic page 1 (same chart id) → back to the same chapter; third chapter → comic page 3 → back to the third chapter; browser Back also returns; bad address shows no panel; timeline shows 10 retrograde periods and 76 dated marks, drawing and list agree; no sideways scroll.
- Browser, example account, 1280 and 390 wide: a saved relationship page shows the contact grid (43 filled squares) with its list; "Pick up where you left off" opens the saved place by keyboard and another account's saved place is not shown.

## Exact blockers (cannot be done in this draft)
1. Correction notes as the real owner of April's, Shane's or Zac's edition: needs that person signed in. This draft has no edition owners and no founder text, by design.
2. Deploying the changed backend functions: needs approval. Until then the live app keeps the old single note switch and does not record chart ids.
3. Screen-reader pass with a real screen reader, and side-by-side comparison with the concept images (not in this draft).
4. Anything that generates, charges, emails or prints.

## Decisions waiting on the owner, in plain language
- **F1 — Should a reading that fails still use a credit?** Today, starting a reading counts one credit and one of the day's 50 the moment it starts. If the writing then fails or the member stops it, the credit is not given back. Options: keep as is; give it back on failure only; give it back on failure and when the member stops.
- **F2 — What should happen to the old reading when a rewrite is stopped?** Today, if a member starts a rewrite and stops it (or changes birth details mid-way), the earlier reading keeps its words but is labelled failed, so it no longer shows as ready. Options: keep as is; keep the earlier reading shown as ready until a new one finishes.
- **F3 — Should the "April only" source filter also run on the server?** Today, the rule that keeps Shane's chart and relationship material out of April's pages is applied in the browser. Access to the text itself is already checked on the server; this is about filtering within what April may read. Options: keep as is; also apply it on the server (a backend change and deploy).
- Unchanged: daily limit values, portrait credit price (3 or 1), whether stopped replies are charged, whether Free members get source answers.
