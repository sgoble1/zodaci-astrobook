# A0 · Function inventory (39 deployed function folders at f6e3b0a1)

Markers come from a source scan (keyword presence), not from live calls; treat each as a pointer to verify, not proof of enforcement.
`preview-transactional-email` and `edition-correct` show no caller-JWT marker in the scan and need a manual access review in batch 03–06.

| Function | Markers found in source |
|---|---|
| `admin-stripe-overview` | caller JWT read in code, has_role check, service-role client, Stripe |
| `ask-sources` | caller JWT read in code, service-role client, AI provider |
| `auth-email-hook` | signature/HMAC/token check |
| `book-cover` | caller JWT read in code, has_role check, service-role client, AI provider, creditShortfall |
| `book-gift-notice` | caller JWT read in code, service-role client, signature/HMAC/token check, email/public form |
| `book-order-pdf` | caller JWT read in code, has_role check, service-role client, private storage |
| `brand-newsletter` | service-role client, email/public form |
| `change-plan` | caller JWT read in code, service-role client, Stripe |
| `chart-portrait` | caller JWT read in code, service-role client, AI provider, creditShortfall, private storage |
| `comic-art` | caller JWT read in code, has_role check, service-role client, AI provider, private storage |
| `comic-release-notice` | caller JWT read in code, has_role check, service-role client, email/public form |
| `contact-message` | caller JWT read in code, service-role client, email/public form |
| `context-extract` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `create-checkout` | caller JWT read in code, service-role client, signature/HMAC/token check, Stripe, private storage |
| `creator-studio` | caller JWT read in code, has_role check, service-role client, AI provider, private storage |
| `customer-portal` | caller JWT read in code, service-role client, Stripe |
| `dream-reading` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `edition-correct` | service-role client, AI provider, private storage, edition access check |
| `generate-page` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `gift-claim` | caller JWT read in code, service-role client |
| `lulu-print` | caller JWT read in code, has_role check, service-role client, signature/HMAC/token check, Lulu, private storage |
| `lulu-webhook` | service-role client, signature/HMAC/token check, Lulu |
| `make-podcast` | caller JWT read in code, service-role client, AI provider, creditShortfall, private storage |
| `observatory-consult` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `payments-webhook` | service-role client, signature/HMAC/token check, Stripe |
| `photo-character` | caller JWT read in code, service-role client, AI provider, creditShortfall, private storage |
| `preview-transactional-email` | none found — review |
| `private-edition` | caller JWT read in code, service-role client, private storage, edition access check |
| `protected-content` | caller JWT read in code, has_role check, service-role client, private storage, edition access check |
| `shopify-order-link` | caller JWT read in code, signature/HMAC/token check, Shopify |
| `shopify-order-webhook` | service-role client, signature/HMAC/token check, Shopify |
| `shopify-sync` | caller JWT read in code, has_role check, service-role client, Shopify |
| `social-counselor` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `sync-checkout` | caller JWT read in code, service-role client, Stripe |
| `therapy-chat` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `topic-readings` | caller JWT read in code, has_role check, service-role client, AI provider |
| `workbook-feedback` | caller JWT read in code, service-role client, AI provider, creditShortfall |
| `workspace-audio` | caller JWT read in code, service-role client, private storage |
| `workspace-feed` | service-role client, email/public form |

## AI-spending functions and their gate

- Shared credit pre-check (`creditShortfall`, 402 before provider and usage write): book-cover, chart-portrait, context-extract, dream-reading, generate-page, make-podcast, observatory-consult, photo-character, social-counselor, therapy-chat, workbook-feedback.
- Own gate, not the shared check: ask-sources, comic-art (admin + daily cap), creator-studio (role/grant logic), edition-correct, topic-readings (paid plan/admin lanes). These are C03–C08 review items; unchanged in this batch.
- `_shared` holds 41 helper modules; Deno tests exist for credits, plain-response-stream and request-deadline only.
