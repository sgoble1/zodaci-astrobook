# Approved backend release — 22 Dec 2026

The owner approved the latest per-use personal-note consent, chart-id recording and safer private-edition checks. This release deploys existing source only; it does not publish the frontend, change charging behaviour, run AI, email anyone, place an order or print.

## Deployed
creator-studio, make-podcast, generate-page, topic-readings, observatory-consult, chart-portrait, protected-content, private-edition, book-order-pdf.

The deployment tool confirmed success for all nine. Live POST requests with invalid credentials returned 401 for each function, with sanitized sign-in messages and no private content. protected-content, topic-readings and make-podcast logs showed normal startup and no reported errors in the returned window.

## Prerequisites and checks
- Confirmed on the live database: personal_context.purposes; library_items/book_orders/comic_issues.chart_snapshot; archive_correction_notes; consent/access/admission and admin-budget RPC prerequisites. No schema change was needed.
- Targeted Deno checks: 13 passed, 0 failed, 9 ignored. The ignored tests require an isolated draft database, which this main-project session does not have. No fixture users or founder grants were created in the live database.
- Current automatic build entry: build OK.
- Hosted refusal probes verify reachability and credential rejection, not authorized success, consent completion races or private archive retrieval. No paid generation or real-founder walkthrough was performed.

## Owner decision F1
Keep the existing policy: starting a reading uses a credit even if it fails or the member stops it. No refund-policy or charging code change was requested or made. This release does not claim a verified charging success case.

## Still separate
Other C02 AI-function deployments, founder-account walkthroughs, paid-provider success tests and unanswered F2/F3 decisions are outside this approval. Existing rows are not backfilled with chart ids.