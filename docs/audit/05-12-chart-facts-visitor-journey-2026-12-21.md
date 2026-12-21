# Plan items 05, 06, 11, 12 — chart facts, sources and the first visitor journey (21 Dec 2026)

Draft 4 only. No deployment, no production data, no paid calls. Builds on 9579a81e.

## Built in this batch
| Item | What | Where |
|---|---|---|
| 12 · 05A | "Explore sample results" is the first action on the pre-launch page and on /welcome; waitlist/sign-up follow it | `pages/PrelaunchLanding.tsx`, `pages/BrandLanding.tsx` |
| 12 · 05A/05B | /demo opens on one illustrated passage for fictional Rosalind (The Garden Gate): passage → "What this draws on" → the exact points ringed on the wheel → "Continue this chapter" opens the same chapter | `components/sample/SampleResult.tsx`, `pages/Demo.tsx` |
| 12 · 05B | Focused view / Full wheel / Positions. Positions is the table equivalent of the wheel | `SampleResult.tsx`, `components/chart/ChartFactRegister.tsx` |
| 05 | Fact sheet (value, certainty, method, source, chart id) on Placements & Houses for members and the demo, with a CSV download | `ChartFactRegister.tsx`, `components/results/PlacementsTab.tsx`, `factsCsv` in `lib/chartFacts.ts` |
| 06 · 02C | Source rules: the facts behind a passage, five statement kinds (calculated, traditional reading, own notes, our wording, fiction), chart-id comparison for older results | `lib/provenance.ts` |
| 06 · 02D | Archive correction notes as rules only: agrees / differs / cannot be checked / statement about a life. Original wording is never edited | `reconcileArchive` in `lib/provenance.ts` |
| 11 · 05C | Explore search word and the demo's tab, chapter and chart view live in the address, so Back and reload restore them | `components/layout/ExploreHub.tsx`, `pages/Demo.tsx` |
| 11 · 05D | Shared pieces: black starfield header, warm paper body, teal inspection controls, vermilion action; wheel highlight/focus marks that move nothing | `index.css` (Sample result block), `components/chart/ChartWheel.tsx` |
| 12 | "Pick up where you left off" on Consult the Observatory (device-only, keyed by account) | `pages/Observatory.tsx` |

Existing demo deep links (`?tab=`) and all five demo tabs are unchanged; the six Results tabs were not touched apart from the added fact sheet section. Demo plan locks are unchanged.

## Evidence
- Vitest: 176 files / 1,459 tests pass (was 174 / 1,443). New: `lib/provenance.test.ts` (12), `components/sample/SampleResult.test.tsx` (5). Tests were written first and failed for the missing modules before the code existed.
- Same fact in three places: the wheel/source list, the chapter fact line and the CSV all print the Sun as Taurus 12°28′ (asserted in `provenance.test.ts`).
- Wheel geometry: markup with and without a highlight is identical once the highlight marks are removed (asserted).
- Preview build: OK after the last change.
- Browser, signed out, 1280 and 390 wide: /coming-soon and /welcome show "Explore sample results" first and it opens /demo; on /demo the source list shows 4 points and 4 ringed marks, Full wheel removes the dimming, Positions shows the table with 4 marked rows and survives reload, the fact sheet downloads, Continue (keyboard) opens the chapter and Back returns to the previous view; `?tab=edition&chapter=2` and `?tab=placements` open directly. No sideways scroll, no page errors.
- Browser, signed in as the draft's example account, 390 wide: Explore search writes `?q=`, survives Back and reload; the Observatory resume panel appears when a reading position exists on the device.
- Lint on the changed files: 0 errors, 3 warnings.

## Not run / not checked
- Backend function tests, full lint, hosted tests (`admin-stripe-overview`, `create-checkout`).
- Founder, shared-space, paid and admin accounts; screen reader; visual comparison against the linked concept images.

## Still open
- 06: the chart id is not yet saved with each generated reading (needs an additive column and a change in the writing functions, which cannot be deployed from this draft). Older readings are still recognised by date, on the reading page only.
- 06: no owner screen for archive correction notes; the rules exist and are tested, but no founder archive has been run through them.
- 05: independent reference values for aspect direction; more boundary-date, high-latitude and house-system fixtures.
- 11: staging flag for the public results path; visual baselines.
- 12 · 05B: Connection Atlas, ruler network and tradition-specific diagrams as shared components; the layered 20–50 / 150–300 / 600–1200 word lengths are only applied to the sample passage.

## Follow-up, 21 Dec (second pass)

Built and checked:
- Diagrams: `src/lib/chartDiagrams.ts`, `src/components/chart/ChartConnections.tsx` (balance, ruler network, Connection Atlas), mounted in `PlacementsTab`. Browser, 1280 and 390 wide: 33 connections, Square filter 6, Square + Moon 3, filter survives reload, no sideways scroll.
- Boundaries: `src/lib/chartBoundaries.test.ts` (10 tests). New `clockTimeIssue` in `astro.ts` flags skipped and repeated clock times; `chartFacts` marks the moment, angles and houses provisional.
- Chart id with readings: migration 0104 (`generated_pages.chart_snapshot`, optional), `_shared/chart-snapshot.ts`, `topic-readings` writes it after a verified finish, `readingStaleness` in `readingExperience.ts`. Parity test `src/lib/chartSnapshot.test.ts`. Browser: a reading with another chart id is marked; one with the current id and an older date is not.
- Correction notes: `src/components/readings/CorrectionNotes.tsx`, owner-only on `MasterbookChapter`. Unit-tested with fictional text only; not opened as April.
- Switch: `sampleResults` in `site.flags` (already on the public allow-list, no database change). Browser: on and off, pre-launch and /welcome.
- Results: 181 suites / 1,484 tests pass; build OK. Backend function tests not run; nothing deployed.

Not verified: correction notes with a founder account; `topic-readings` end to end (no generation allowed); comparison with concept images.
