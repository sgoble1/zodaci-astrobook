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
| Slice 9 node choice, speeds, stations | Done, one gap | `/chart-dynamics`. The node choice is per page, not saved per member: saving it changes every saved reading's basis, so it waits on Slice 11. |
| Slice 10 chart shapes | Done | Seven Jones shapes with tests (`jonesShapes`). |
| Slice 11 saved readings refresh | Partial | Readings are marked older when birth details or the chart id change (21 Dec). Tone and text-library version are not tracked per reading; rewriting on change is paid generation. |
| Slice 12 one ranking | Done | `rankPatterns` is used by the opening letter, the book, Shadow and Breakthrough, case files and the Retrograde Guide. Perception's own short list still orders by its insight weights: merging changes existing reading text, not done. |
| Slice 13 cheaper generation | Partial, blocked | 280 placement blocks and zero-credit calculated chapters exist; daily limits exist. Model routing and the reviewed text need the owner's review and paid calls. |
| Slice 14 context flow | Done | Register `context-flow`; per-use consent added 21 Dec. |
| Slice 15 Shane sm-29 | Blocked | Founder text and paid correction run. |
| Slice 16 moving around | Partial | Recommended block and breadcrumbs come from the shared registry; pages that need a chart ask for it in place (`ChartRequired`, `StartLink`). A separate "Needs your chart" badge on every menu item is not built; the first-use tour has 8 steps. |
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
