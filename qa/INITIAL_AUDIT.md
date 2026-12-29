# Nivasa go-live review — 28 December 2026

**Verdict: NO-GO.** The UI has been improved and tested locally, but account security, guest privacy, payment integrity, booking persistence, and refunds have release-blocking defects.

## Executed checks

| Check | Result | Scope |
| --- | --- | --- |
| Production build | PASS | TypeScript and Vite production compilation |
| ESLint | PASS | Project's existing configured checks |
| Runtime dependency audit | PASS | `npm audit --omit=dev`: zero reported vulnerabilities; does not prove application security |
| Live local API checks | 5 PASS / 6 FAIL | Connected configured MongoDB; actual admin login; read-only checks and invalid payloads |
| Isolated API contract tests | 2 PASS / 9 FAIL | Real Express handlers with in-memory model doubles; no real booking/account changes |
| Admin page rendering | 10 PASS | Dashboard, reservations, rooms, guests, reports, settings, hotels, suites, home editor, destinations editor with initial fixture data |
| Browser checks | See below | Chromium, local development server and production preview |

Raw results: [live API](results/live-readiness.json), [API contracts](results/api-readiness.tap), [admin rendering](results/admin-render.json), [dependency audit](results/npm-audit.json).

## Browser coverage and UI fixes

Reviewed public pages at 320px width: home, hotels, stays, rooms, room detail, hotel detail, login, register, About, Destinations, My Bookings, and thank-you. Also checked representative desktop (1440px), tablet (768px), and mobile (390px) layouts. Checked all ten admin screens at narrow widths using HTML rendered from the actual React components with safe initial fixtures.

Verified hotel search navigation with dates, hotel filtering, room selection, NIVASA10 discount calculations, guest login redirect, mobile navigation, FAQ expansion, empty-search recovery, and the admin login gate. The configured admin's API login succeeds; invalid credentials and anonymous CMS/reservation PATCH requests are rejected.

Changes made:

- Removed a global `sans-serif !important` override that prevented both the intended public heading font and admin font from applying. Removed the same legacy stylesheet's pale select-text override.
- Fixed intrinsic grid widths on home, hotels, stays, About, Destinations, and hotel room cards so they fit narrow screens.
- Fixed admin header wrapping so Sign out remains visible. Made admin filter/action groups and long amenity badges wrap.
- Improved the mobile login/register layout by shortening the image panel and preserving the overlay's containing block.
- Associated guest login, registration/profile, and admin login labels with their inputs; added login autocomplete attributes and an announced admin login error.
- Added a visible empty hotel-search message and a working “View all hotels” button.
- Added keyboard focus outlines, mobile menu expanded-state attributes, and reduced-motion handling for the hero animation.
- Added a narrow-screen layout for booking dates and prevented search input overflow.

The production homepage loads the intended images and fonts. No errors/warnings were captured for the production homepage during the check. The “Unauthorized” overlay seen in development is a development-tool badge and is absent from the production build.

## Release blockers

### 1. Existing accounts can be overwritten during registration — critical

`server/app.js`, `/api/auth/register`, uses `findOneAndUpdate` with `$set` and `upsert: true`. Registering an existing email replaces the stored password/profile and issues a new session. The isolated contract test expects HTTP 409 and receives 201.

The frontend also stores registered guest passwords in `registeredUsers` in localStorage and falls back to local authentication. Registration ignores the API's success/failure result and signs the guest in locally anyway (`src/store/dormstelStore.tsx`).

**Required:** reject duplicate registration without changing existing accounts; provide a separate authenticated profile update flow; remove plaintext password persistence and local authentication fallback; handle server errors before advancing the UI.

### 2. Public bootstrap exposes private data — critical

The live anonymous `/api/bootstrap` check returned a nonempty `users` collection. The handler also returns all reservations, guests, internal activity/notifications, and complete settings without admin authentication. An isolated fixture confirms reservation/user records and a configured `settings.razorpayKeySecret` are included.

**Required:** split public content, authenticated guest-owned reservations/profile data, and admin operations into authorized endpoints. Keep payment secrets exclusively on the server. Inspect prior deployments for exposure and rotate any secrets that were actually exposed.

### 3. Payments can be reported as successful without verified payment — critical

The live `/api/payments/verify` endpoint accepts an empty request and returns `verified: true`. The `/api/reservations/:ref/pay` handler has no authentication/ownership check and directly marks a booking Paid. The isolated handler test confirms an anonymous payment update succeeds.

The frontend's default checkout is a local simulation. `src/lib/razorpay.ts` also calls the success callback when the external checkout script cannot load. The connected UI does not complete the server-created-order and verified-order lifecycle. Razorpay server credentials are absent in the tested local configuration.

**Required:** calculate amounts on the server, create a provider order bound to the reservation, require complete provider verification, reconcile verified payment state on the server, and fail visibly if checkout is unavailable. Keep sandbox behavior explicitly separated from live operation.

### 4. Reservation ownership, validation, and inventory allocation are incomplete — critical

Reservation creation and cancellation lack guest authorization. The isolated handler tests accept a reservation with reversed dates and client-supplied zero price/Paid status. Client data supplies totals/status instead of the server calculating them from inventory and approved promotions.

Multi-room bookings multiply the price but allocate only one room unit. Availability uses a read-then-create sequence, which does not make concurrent allocation atomic. The guest UI creates a local reservation before the server responds and ignores failures, including conflicts.

**Required:** authenticate guests, authorize each reservation operation, validate dates and guest counts, calculate prices/taxes centrally, allocate every requested unit atomically, and await server confirmation before presenting success or opening checkout.

### 5. Admin publishing and operational changes can falsely appear saved — high

CMS save buttons immediately show Saved after updating local React state. Actual persistence is debounced in `src/store/dormstelStore.tsx`; failures are ignored, and `{ ok: false }` responses are not handled as failures. Reservation/payment/cancellation updates also optimistically change local state and swallow errors.

State is bootstrapped only on initial load. A running admin session does not subscribe/poll for bookings made in another guest session. Broad whole-state saves also need concurrency handling to avoid stale edits overwriting newer changes.

**Required:** show saving/saved/error states based on awaited API results, retain drafts on failure, reconcile authoritative server records, refresh operational data, and test competing staff/guest sessions.

### 6. Refunds and cancellation policy are not implemented end to end — high

Cancellation marks a paid reservation `Refunded` without calling a provider refund API. The isolated test reproduces this. The server does not enforce the advertised 48-hour cancellation window. A local status change is not evidence that money was refunded.

**Required:** enforce the policy on the server, request provider refunds, track pending/failed/completed refund states, reconcile provider events, and show accurate guest messaging.

### 7. Additional public write endpoints lack required controls — high

The initial bootstrap/seed route accepts unauthenticated state initialization. Review submission requires neither a guest session nor a completed stay and sets `approved: true` immediately. The isolated tests confirm both missing authorization controls. The booking-email endpoint also lacks ownership checks and abuse controls.

**Required:** restrict seeding to an explicit administrative setup operation, verify review eligibility and moderation, and authorize/rate-limit email-triggering and authentication endpoints.

### 8. Required production configuration is incomplete — high

The tested local configuration has no explicit `AUTH_SECRET`, no Razorpay server credentials, and no `RESEND_API_KEY`. The server falls back to a database URI/development value for signing configuration; email handling falls back to a preview instead of delivery.

**Required:** configure independent server-only authentication secrets and production payment/email credentials, then test actual provider sandbox delivery and reconciliation before enabling live payments. Validate the deployed environment separately.

## Other findings to resolve

- Invalid hotel slugs silently show the first hotel; unknown URLs render home instead of a meaningful not-found page. Test invalid links and deleted CMS entries.
- Home hero images only honor a `data:` image; an uploaded externally hosted URL can be saved by CMS but ignored by the homepage.
- Home/footer location copy, the search example text, and operational property details contain inconsistent/demo-oriented content. Have the owner validate hotel names, addresses, terms, support contacts, and displayed destination claims.
- Several large source images are served as PNG (hero approximately 1.66 MB; auth image approximately 2.46 MB). Measure production performance on a throttled mobile connection and optimize formats/sizes. This review does not claim a Core Web Vitals pass.
- Payment dialogs still need a complete keyboard/focus and screen-reader audit. Accessible labels/focus fixes in this change are not a full WCAG certification.

## Reproduce

```powershell
npm run build
npm run lint
npm run test:admin
npm run test:api
# With the configured backend running on port 5000:
npm run test:readiness
npm audit --omit=dev
```

`test:api` and `test:readiness` currently exit nonzero intentionally because the required safety contracts fail. Do not change assertions to make the release look green. `test:admin` generates ignored HTML fixtures under `qa/results/admin` for local layout review; these static fixtures have no working admin event handlers and are not authenticated end-to-end tests.

## Limits and release gate

This review tested the local checkout and configured local backend, not a supplied deployed URL. Real guest bookings, cancellations, account overwrites, payments, refunds, emails, and CMS publishing were not performed against the connected database. Unsafe write cases were reproduced with in-memory doubles. Admin login was checked against the real API; authenticated dashboard/CMS workflows were reviewed through code and component fixtures rather than a signed-in browser session.

Before launch: resolve the critical/high findings; make the contract/readiness checks pass; run authenticated guest and admin end-to-end tests in a dedicated staging database with provider sandbox payments, refund reconciliation, email delivery, multiple guests/staff, and backend failure scenarios; then verify the deployed domain's HTTPS, routing, environment variables, and browser compatibility. A production launch is not approved by the current results.
