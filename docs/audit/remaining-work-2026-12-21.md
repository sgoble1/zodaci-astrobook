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
