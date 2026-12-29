# Nivasa / StayNest

React, TypeScript, Express, and MongoDB hotel booking site with a protected operations and website editor panel.

## Booking and payment behavior

The approved launch mode is `PAYMENT_MODE=pay_at_property`. Guests receive a confirmed, unpaid reservation with the server-calculated total. Staff record payment only after actually collecting it. Cash refunds require staff acknowledgment and a receipt/reason. My Bookings contains the authoritative reservation confirmation.

Online checkout is optional and disabled in this mode. To enable it later, configure Razorpay server keys and a separate webhook secret, then test the real provider before switching `PAYMENT_MODE=razorpay`. The production application has no fake checkout or fallback payment success. The server creates the order, verifies the signature and fetches the captured payment, checking its amount, currency and order. Failed or pending refunds remain pending until the provider confirms processing.

Email uses Resend when `RESEND_API_KEY` and a verified `EMAIL_FROM` are configured. Without them, reservations still work and the UI does not claim email delivery. An account and a sending domain you control are required; the Vercel hosting subdomain does not provide a verified email sender.

## Local development

Copy `.env.example` to `.env` and configure the database, admin credentials, an independent random `AUTH_SECRET` of at least 32 characters, origin, and payment mode. Never commit secrets or prefix them with `VITE_`.

Run `npm ci`, then `npm run server` and `npm run dev` in separate terminals. Use MongoDB Atlas or a replica set because inventory allocation uses transactions. Sign in at `/sign-in`, initialize the catalog if prompted, and verify each hotel's room inventory. Legacy administrators must upgrade their password in Settings before performing writes. Changing `ADMIN_PASSWORD` in the environment does not reset an existing database account.

Authentication uses HttpOnly, SameSite cookies. Private users and bookings are excluded from public bootstrap data. CMS saves require authorization and a matching revision; errors retain unsaved drafts and offer Retry. Sessions and passwords are not stored in localStorage.

## Checks

- `npm run lint`
- `npm run build`
- `npm run test:api` — isolated HTTP contract tests; no real payments or email.
- `npm run test:admin` — server-render checks for ten admin screens; does not establish interactive browser success.
- `npm run test:mongo` — requires configured MongoDB access; creates a uniquely named QA database, tests transactions/concurrency, then drops only that QA database. Never uses production collections for writes.
- `npm run test:readiness` — read-only checks against `QA_API_URL` (default local API port 5000). Does not create bookings, collect money, or change real credentials.

For manual local testing only, `npm run qa:server` and `npm run qa:dev` use disposable memory data and an explicitly labeled simulated payment provider. See `qa/support/test-services.mjs` for dummy QA account details. The QA harness is not part of the production application.

## Vercel launch checklist

1. Deploy the reviewed build to the existing Vercel project. Local environment changes do not update Vercel.
2. In Vercel's **Production** server environment, configure `MONGODB_URI`, `MONGODB_DB`, `APP_ORIGIN=https://stay-nest-psi-navy.vercel.app`, unique `AUTH_SECRET`, `PAYMENT_MODE=pay_at_property`, and initial admin email/password/name. Redeploy after changing environment variables.
3. Sign in as the owner, complete the mandatory password upgrade, and initialize/check the real catalog and room units. Set actual contact information, hotel photos, prices, tax policy and cancellation terms. Confirm these business details with the property owner before accepting reservations.
4. Require `/api/ready` to return HTTP 200 with `ready:true`. Email may remain an explicit warning; keys are not required for pay-at-property bookings.
5. Run the read-only readiness checks against the deployed URL, then manually verify guest reservation, reload/My Bookings, staff operations and mobile layouts on that deployment. Do not record a real cash payment unless it was collected.
6. If email is enabled, test delivery to an authorized recipient. If Razorpay is enabled later, test real sandbox checkout, dismiss/failure/retry, duplicate webhooks, captured payment reconciliation and refunds before enabling live keys.

See `qa/GO_LIVE_REPORT.md` for the current verification results and remaining launch gates. A successful build alone is not production certification.
