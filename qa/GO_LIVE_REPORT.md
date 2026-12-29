# Go-live verification — 28 December 2026

**Verdict: NOT READY on the current production deployment.** The corrected source supports the approved pay-at-property launch, but deployment, the owner password upgrade, and a final interactive production check remain outstanding.

## Production finding

A read-only check of https://stay-nest-psi-navy.vercel.app returned HTTP 200 for the homepage and health endpoint. Its anonymous `/api/bootstrap` still includes nonempty `users` and `reservations` collections. `/api/ready` returns 404. These observations show the corrected API is not deployed. Do not treat the current deployment as launch approved. No private record contents or credentials were included in the saved report.

Deploy the corrected source promptly. Review the scope of historical exposure and rotate any secrets actually exposed in prior deployments. No real guest booking, payment, refund, or credential change was performed during verification.

## Fixes in the local source

- Duplicate registration cannot overwrite an existing account. Removed plaintext password persistence and offline authentication/payment success fallbacks. Sessions use HttpOnly cookies, server authorization, expiry, origin checks, and rate limits.
- Public content excludes private users, reservations, guest contacts, activity and payment secrets. Guests can access only their own reservations; admin operations require an authorized session.
- Server validates dates, room counts, promotions and price consent. It calculates totals including GST, allocates every requested unit transactionally, prevents concurrent overselling, expires online holds, and deduplicates retried requests.
- Pay-at-property bookings are Confirmed/Unpaid. Staff record actual collection and cash refunds separately. Online checkout requires a server order, valid callback signature and a fetched captured payment matching the order, amount and currency. No fake success path exists in the production app.
- Cancellation enforces the advertised window. Provider refunds remain pending until processing is confirmed. Verified webhook handling and payment reconciliation tolerate duplicate events and lost callbacks.
- Checkout marks all allocated units dirty and releases stay locks in one transaction. The admin payment display distinguishes Paid, Unpaid and Refunded. Guest/admin screens show refund status and all allocated units.
- CMS publishing awaits successful persistence, detects competing edits, retains drafts on failure, and provides Retry. Operational data refreshes from the API. Upload errors are visible. Reviews require an owned completed stay and moderation.
- Typography, narrow layouts, navigation, input labels, focus states, date handling, empty results, invalid routes and externally hosted hero images were corrected. These UI changes still need final interactive retesting after the backend rewrite.
- Resend integration reports delivery accurately; missing email configuration does not create a false sent message. Security headers and server-only environment documentation are included.

## Verification evidence

| Check | Result | Scope / limit |
| --- | --- | --- |
| API regression suite | 33 passed | Real Express handlers, isolated repository, simulated provider; includes admin authorization, failure cases, multiroom concurrency, payment/refund contract and housekeeping rollback |
| MongoDB integration | 8 passed | Unique disposable Atlas QA database; real transactions, ownership, concurrent booking/idempotency, cash workflow, simulated provider persistence, checkout housekeeping and concurrent CMS publishing |
| Admin render suite | 10 passed | Dashboard, Reservations, Rooms, Guests, Reports, Settings and four CMS screens; static React rendering, not interactive certification |
| Production build | Passed | TypeScript and Vite |
| Lint | Passed | Configured ESLint checks |
| Production dependency audit | Passed | Zero reported runtime dependency vulnerabilities; not proof of application security |
| Configured local database readiness | 8 passed / 1 failed | Only remaining readiness failure: existing owner password setup must be completed in Settings |
| Deployed read-only checks | Launch blocked | Existing deployment still exposes private collections; new readiness endpoint absent |
| Final interactive UI regression | Incomplete | Browser control repeatedly timed out. User chose to continue available checks instead of alternate Playwright automation |
| Actual Razorpay/provider sandbox | Not run | Keys unavailable. Online checkout remains disabled in the approved launch mode |
| Real email delivery | Not run | No account API key / verified sender configured |

The original visual review covered public routes at 320px and representative 390/768/1440px layouts, plus ten narrow admin fixtures. Its earlier results are preserved in `INITIAL_AUDIT.md`; they do not certify every subsequent UI change. No claim of perfect alignment or full end-to-end completion is made.

Results: [API](results/api-readiness.tap), [MongoDB](results/mongo-integration.json), [admin rendering](results/admin-render.json), [readiness](results/live-readiness.json), [deployed public checks](results/deployed-readonly.json), [dependency audit](results/npm-audit.json).

## Required launch steps

1. Deploy this corrected source to the existing Vercel project. The current workspace changes have not been pushed or deployed; there is no configured local Vercel deployment session.
2. Configure Production server variables as described in `../.env.example`: MongoDB, independent `AUTH_SECRET`, `APP_ORIGIN=https://stay-nest-psi-navy.vercel.app`, `PAYMENT_MODE=pay_at_property`, and admin setup credentials. Local `.env` changes do not configure Vercel. Redeploy after environment changes.
3. Owner: sign in and complete the mandatory password upgrade in Settings. Existing accounts are deliberately not reset from environment variables. Verify actual property contact details, inventory, prices, tax policy and cancellation terms.
4. Require deployed `/api/ready` HTTP 200 with `ready:true`; rerun `QA_API_URL=<deployment> npm run test:readiness` using secure local credentials. Verify anonymous bootstrap redaction on that deployment.
5. Complete the interactive guest reservation → reload/My Bookings → admin operations flow and mobile/desktop layout checks on the deployed build. Record payments only when actually collected.

Email is optional for pay-at-property launch: confirmation remains in My Bookings. Resend offers a free plan, but requires a user-owned account/key and verified sending domain. A Vercel hosting subdomain alone cannot supply that sender. See [Resend pricing](https://resend.com/pricing) and [domain verification](https://resend.com/docs/dashboard/domains/introduction).

Before enabling online payment, configure provider keys/webhooks and run actual provider test checkout, failure/dismiss/retry, reconciliation, duplicate events and refund processing, then validate live configuration. Contract simulations do not establish real provider compatibility. See [Razorpay integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps) and [webhooks](https://razorpay.com/docs/webhooks).
