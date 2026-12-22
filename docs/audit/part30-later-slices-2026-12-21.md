# Part 28 Steps 5 and 7, T4 and Part 30 Slices 2–30 — item-level record (21 Dec 2026, draft 4)

Draft only. Nothing deployed, accepted, charged, emailed, printed or generated. Providers mocked; backend tests reach
only the draft backend on 127.0.0.1:8001. Hosted tests (`admin-stripe-overview`, `create-checkout`) were not run.
Specs read: roadmap lines 709, 710, 722, 730, 736, 737, 745–747 and `docs/master-implementation-resource.md` Part 30.
The words "overnight list", "explainer" and "uncertainty helper" have no written spec in the repository or the chat
history that could be searched; they are recorded below against what exists, not against a guessed spec.

## Built in this pass
| Item | What | Test or check |
|---|---|---|
| Podcast player over the writing notice (line 362) | Real overlap found: both sat at the same spot and the player covered the notice and its Resume button. The notice now sits above the player and returns when it closes. | Browser, local 3-minute test tone, 1280 and 393: before y=1723/715 inside the player; after 1601/593 above it; no overlap with the tab bar |
| Slice 27 progressions | `/progressions`: ten progressed planets beside birth positions, sign and direction changes, progressed Moon phase, any date, date kept in the address. No progressed angles or houses (convention not chosen for the reader). Untimed charts mark the Moon and phase approximate. | `progressions.test.ts` (11): four independent Swiss Ephemeris cases within 0.1° and matching direction; browser 1280/393 |
| Slice 28 Academy progress | Signed-in members mark a lesson complete; Learn shows a bar, per-path counts and the next lesson. Saved in the member's own reading history. Signed out: nothing saved, sign-in link returns to the lesson. | `lessonProgress.test.ts` (4); browser both widths and signed out |
| Slice 29 read-aloud | Lessons and long readings read aloud part by part by a voice installed on the device. The control is absent when no such voice exists, so private text never goes to a speech service. No credits. | `readAloud.test.ts` (5); browser with a stand-in device voice (lesson page) |
| Slice 7 growth numbers | Admin Growth: subscribers and estimated recurring revenue for 12 months, retention at 1/3/6/12 months, from records through two admin-only functions (migration 0106). | `growthMonthly.test.ts` (5); `_shared/growth-reports_test.ts` (3: refusal, month counting, test-mode excluded, counts only); browser |
| Slice 8 launch checklist | Spreadsheet download of every live check and recorded proof. | `launchReport.test.ts` (4); browser download read back |
| Slice 23 activity export | "Download counts": totals per page, button and media item; no names, emails, single-action times or typed text. | `activityExport.test.ts` (2); browser download read back |
| Slice 22 archive paging | The Archive says when older records may exist and loads them in steps kept in the address. | `archivePaging.test.ts` (3); browser |
| Slice 24 stamps | Case files carry "Confidential" and "Verified" (timed chart) or "Provisional" (no birth time). | Browser both widths |
| Slice 25 newsletter editor | The tested rules existed but the editor did not use them. Now: 15-minute minimum, "Unsaved changes" with a question before leaving, copy as a new draft. | `newsletterRules.test.ts` (existing); browser: flagged, 5-minute time refused, saved, copied, both removed |

## Every entry, with its real dependency
| Entry | Status | Evidence or what it depends on |
|---|---|---|
| Step 5 product descriptions (709) | Owner's own step | Part 30: the owner writes them in Shopify and the shop shows them within about 15 minutes. No code needed. |
| Step 5 "How we calculate" copy | Done | T1.4 (ticked); register entry `calc-trust`. |
| Step 5 site-wide feature copy | Done for what is checkable | One feature register feeds the investor page and developer dashboard; this pass corrected five entries to match the code. No public page links to Famous Charts, video lessons or other unbuilt features (searched). A human read of every page's wording was not done. |
| Step 7 / T4 "overnight list", "explainer", "uncertainty helper" (710, 722) | No written spec | Closest existing work: How we calculate sections, unknown-time and clock-change notices, chart fact register with certainty. Needs the owner to say what was meant if something else. |
| T4 Forecast TV | Done | `/forecast`, `ForecastReel`. |
| T4 / Slice 24 stamps | Done | This pass. |
| T4 / Slice 24 windowing | Done | Chapter cards off screen are skipped by the browser (`EditionPieces`). A measured timing on a 382-chapter edition needs a founder account. |
| T4 / Slice 24 founder-document check | Partial, blocked | Admin Founder inventory compares counts only. Line-by-line upload and compare needs the founder documents and their owners' accounts. |
| T4 / Slice 24 pen names | Partial | Community posts carry a name the member types. A saved handle with a placement badge would need a new saved field: owner decision on showing chart placements publicly. |
| Slice 24 cassette player | Done | Register `cassette`; player overlap fixed above. |
| Slice 2 locked previews | Done | Roadmap "Part 30 step 2". |
| Slice 3 teaser | Done | Roadmap. |
| Slice 4 gift | Blocked for the last step | Built; a full gift order walk-through needs an approved test purchase. |
| Slice 5 accuracy suite | Done | `/accuracy`, plus independent references added 21 Dec. |
| Slice 6 AI spending | Partial | Uses by feature and day, projection, daily limits and reconciliation exist. Model, tokens and dollar cost per call are not recorded: they only exist on real provider answers, which were not made here. Per-member "set to zero": owner decision (it changes credits). |
| Slice 7 growth | Done | This pass. The investor page is unchanged: publishing these figures there is an owner choice. |
| Slice 8 launch checklist | Done except content check | Export added. No automated "content" check exists; the proofs are recorded by the owner. |
| Slice 9 node choice, speeds, stations | Done | `/chart-dynamics`, `/my-chart`. The mean/true choice is now saved per member (see "Follow-up, same day" below); it changes display only. |
| Slice 10 chart shapes | Done | Seven Jones shapes with tests (`jonesShapes`). |
| Slice 11 saved readings refresh | Partial | Readings are marked older when birth details or the chart id change (21 Dec). Tone and text-library version are not tracked per reading; rewriting on change is paid generation. |
| Slice 12 one ranking | Done | `rankPatterns` is used by the opening letter, the book, Shadow and Breakthrough, case files and the Retrograde Guide. Perception's own short list still orders by its insight weights: merging changes existing reading text, not done. |
| Slice 13 cheaper generation | Partial, blocked | 280 placement blocks and zero-credit calculated chapters exist; daily limits exist. Model routing and the reviewed text need the owner's review and paid calls. |
| Slice 14 context flow | Done | Register `context-flow`; per-use consent added 21 Dec. |
| Slice 15 Shane sm-29 | Blocked | Founder text and paid correction run. |
| Slice 16 moving around | Done except the tour | Recommended block and breadcrumbs come from the shared registry; "Needs your chart" badges now sit on every menu surface (see below). The first-use tour still has 8 steps. |
| Slice 17 profection wheel, pillars, Lo Shu | Done | `/profection`, `/bazi`. |
| Slices 18–19 content and artwork | Blocked | Paid generation and founder documents. |
| Slice 20 bylines | Blocked | Needs real names from the owner. |
| Slice 21 tone for the retrograde calendar | Owner decision | The natal section follows the saved tone. A second Gentle/Direct/Strategic set would overlap it; the wording is not written. |
| Slice 22 past versions | Not possible today | Only the version number is kept; earlier wording is overwritten. Keeping it needs a storage decision. |
| Slice 26 Solar Return | Done | `/solar-return`. |
| Slice 28 video lessons | Blocked | No video material. |
| Slice 29 full reader for purchased books | Done | Book reader with notes and glossary exists (18 Nov entries); read-aloud is on lessons and long readings, not inside the page-turning book. |
| Slice 30 ephemeris page | Done | `/ephemeris`. |
| Slice 30 Famous Charts | Blocked | Needs sourced, rated birth data. |
| Slice 30 lesson address move | Not done, optional | Would change public addresses; owner choice. |
| Documents (747) | Done here | This file, Part 30 progress in the master resource, feature register, developer log, roadmap. The owner reference copy (v5 .md/PDF) was not regenerated: no v4 copy is in this project's Files to continue from. |

## Results
- App tests: 202 files / 1,589 pass (was 195 / 1,555). Type check passes. Preview build OK. Lint 0 errors, 110 warnings (unchanged count).
- Backend tests, 18 files with the two hosted ones excluded: 168 passed, 0 failed (155 in one run of 17 files + 13 in `creator-studio/index.test.ts`).
- Browser, example account and signed out, 1280 and 393: player and notice, progressions, lesson progress, read-aloud control, stamps, both downloads, growth view (empty state: this draft has no real subscriptions), newsletter editor, Archive.

## Not run
- Read-aloud on a member's long reading in the browser (only on a lesson), and with a real voice: the test browser has none, so a stand-in voice was used and nothing was heard.
- The growth chart with real subscriptions (the draft has none; the counting is covered by the backend test).
- The Archive's "Show older records" with more than 300 readings.
- Any payment, gift order, email, print job or paid generation; founder accounts.

## To know before accepting
- Migration 0106 adds two admin-only read functions; accepting the draft applies it. No stored data changes.
- A lesson marked complete appears in the member's reading history as "Lesson: …".

## Follow-up, same day: the two partly done items, and the three unverified checks

Draft only. Nothing deployed or accepted; no payment, mail or print. One mistake of mine did cause paid writing: see "What went wrong" below.

### "Needs your chart" badges (Slice 16)
- Requirement source: every menu page was opened as a signed-in member with no birth details (111 addresses). A page is marked only when it shows nothing but a request for birth details. Plan-locked pages were read in the code instead.
- Marked (29 addresses plus every topic reading and other-system reading): My Chart, Planets, Houses, Aspects, Star Map, Results, Key Findings, Elements & Modes, Shapes & motion, Chart Calculator, My Readings, Investigations, Museum, Siblings, Our Two Charts, the four Workbook pages, Transits, Profection, Solar Return, Progressions, Timeline, Other Systems, Chinese, Four Pillars, Numerology, Purpose.
- Deliberately not marked, because they still show something without a chart: the demo and sample book, AstroBook, shop, Forecast, Moon Calendar, Retrograde Guide, Dream Ledger, Observatory, dashboard, library, comic, lessons, FAQ, pricing, Ephemeris and every account page.
- Shown only to a signed-in member whose birth details are known to be missing: not while loading, not signed out. The link stays open; the page's own request is unchanged.
- Surfaces: header menus, phone sheets, the quick row on hubs (icon with a spoken label), "Continue exploring", Explore cards, "All results and tools", and member search.
- Code: `CHART_REQUIRED`, `needsChart`, `chartBadgeFor` in `src/content/memberNav.ts`; `ChartBadge`.
- Tests: `src/content/chartRequired.test.ts` (5): only real menu addresses; each marked page really asks for birth details in its own code or is replaced by the member-chart fallback; 30 sample/public/account addresses never marked; loading and signed-out never show it.
- Browser, 1280 and 393: 65 badges in the full list, 10 in the Mapping Center menu and phone sheet, 14 of 23 in Broadcast Deck; sample rows unmarked; marked link still opens its page; demo and 5 signed-out public pages carry none; no sideways scroll at 393.

### Saved mean/true node choice (Slice 9)
- `profiles.node_mode` (migration 0107): `mean` by default, only `mean` or `true` accepted. Existing owner-only profile rules apply; no new access rule.
- `useNodeMode` + `src/lib/nodePreference.ts`: follows the signed-in account, device copy keyed by account, falls back to mean for anything unreadable, reverts and says so if saving fails. Signed out it lasts for the visit. A signed-in account whose birth details exist only on the device is told the choice stays on that device.
- Display only: My Chart and Shapes & motion. The saved chart, readings, books, orders and chart ids are calculated with the mean node exactly as before; the code that saves birth details never reads the choice (tested).
- Tests: `nodePreference.test.ts` (5); backend `_shared/node-preference_test.ts` (2): starts on mean, a member changes only their own row, another member's row and a signed-out caller change nothing, an unknown value is refused, the saved chart is byte-identical afterwards.
- Browser, 1280 and 393: chose True Node (save answered 200), note "Saved to your account…", wheel shows "North Node (true)", choice kept after reload and on Shapes & motion. The stored chart value was unchanged afterwards (read back).

### The three checks left open in 6e9a202d
All with made-up records in this draft, removed afterwards.
- **Archive over 300.** 320 fixture readings plus one more: the page showed 299 of them with "Show older records"; after pressing it the address carried `older=2`, all 320 showed, the button went away, and a reload kept the longer list. Both widths.
- **Growth with subscriptions.** Seven live fixture subscriptions over nine months (two ended). The table read 0, 0, 1, 1, 3, 3, 4, 5, 4, 4, 5, 5 subscribers and $0, $0, $9, $9, $37, $37, $56, $65, $46, $46, $65, $65, which matches a hand count at $9 Pro and $19 Cosmic. Chart and table visible at both widths; at 393 the table scrolls sideways inside its own box. Retention showed "No account is old enough" (true for this draft): retention with aged accounts is still only covered by the backend test.
- **Read-aloud on a long reading.** A six-part, 20,000-character fixture reading, with a stand-in voice marked as on-device and a network voice offered beside it: the control named the device voice, read 24 pieces (longest 219 characters), paused, resumed, skipped to part 2, ran on by itself into part 3, and stopped. No request left the machine. Defect found and fixed: each section's heading was spoken twice (`speechSections` kept the heading in the text and the player also announced it); test updated. A real voice was still not heard: the test browser has none.

### What went wrong
- For the Growth and read-aloud checks the test member was given a paid plan, birth details and the admin role. One of my follow-up browser runs did not block writing calls. The app's normal "first pages" queue then started for that member and made **five real AI calls** (four topic readings and one Masterbook starter), 23:30:40–23:31:12 UTC, about **0.71 credits** in total by the gateway log. Inputs were the fixture birth details only; no member or founder data.
- Stopped at once: the plan was removed and the member's writing was cancelled; the count stayed at five. The written pages, the fixture rows, the role and the test profile were deleted. The five usage rows for the test member remain as the record.
- Rule added to `supabase/functions/AGENTS.md`: a browser check signed in as a paid member with birth details must block the writing functions first.
- Noticed, not changed: those four readings were saved as finished although their text says the placements were missing (the fixture profile had no real saved chart). A real member's profile always has one, so this was not reproduced as a member-facing fault.

### Results after this follow-up
App tests 204 files / 1,599 passing. Backend 170 passing across 19 files (hosted `admin-stripe-overview` and `create-checkout` not run). Type check and build pass. Lint 0 errors / 110 warnings (unchanged). Gateway log re-read after all runs: still five calls, none after 23:31:12 UTC.

## Pre-merge fix, Dec 22: no writing without usable placements

Closes the item above that was "noticed, not changed" (readings saved as finished although their text said the placements were missing).

- Cause: the server paths only checked that `profiles.chart` was present, so an empty chart (`{}`) passed, the request was admitted, the provider was called with no placements and its reply was saved as `ready`.
- Rule (`supabase/functions/_shared/chart-ready.ts`, mirrored by `src/lib/chartReady.ts`): a birth date plus the ten planets, each with one of the twelve signs and whole degrees and minutes. Houses, Ascendant and Midheaven are not required, so unknown-time charts pass.
- Server: `topic-readings` and `creator-studio` (first pages, custom chapters, episodes) refuse with 400 and code `chart_incomplete` after returning any already-saved reading and before admission, job claim, provider call or page write. `ask-sources`, `book-cover` and the shared counselor/episode/custom-page context (`member-profile.ts`) use the same rule in place of the old presence check.
- App: the automatic first-pages queue (`starterQueueMayStart`) and the readings queue (`GenerationProgress`) do not ask the server for anything without a usable chart; the first-pages queue is not marked as tried, so saving birth details starts it later.
- Existing readings and chapters are untouched: no row is rewritten, hidden or deleted. The four readings written by accident on Dec 21 were already removed with their fixture account.
- Tests, all offline: `_shared/chart-ready_test.ts` (12: rule cases; both real handlers against an in-memory backend for four kinds of unusable chart; usable timed and unknown-time charts reach admission; saved work still opens; every writing function checks before admission) and `src/lib/chartReady.test.ts` (5: app/server parity, charts the calculator really saves, queue rule, queue order in both components).
- The shared backend test chart now lists all ten planets so the database-backed handler tests keep a usable chart. Those tests (90) create fixture accounts and were not run for this fix by instruction; they should be run once in a draft before release.
- Merge check: migrations 0101–0107 follow main's 0100 in order and `drizzle-kit check` passes; no stray test files, focused/skipped tests or debug output in the draft's changes; `.env` files unchanged from main.
