# Nivasa — Boutique Hotel & Sanctuary Booking Platform

**Nivasa** is a full-stack hotel booking web application and operations/CMS admin panel built with **React 19, TypeScript, Vite, Express, and MongoDB Atlas**.

---

## Features

### Guest Website
- **Hotel-First Booking Flow**: Browse curated sanctuaries (`/hotels`), filter by check-in/check-out dates, inspect live suite availability, and book directly on `/hotels/:slug`.
- **Guest Authentication**: Register and sign in (`/login`, `/register`) with salted `scrypt` password hashing stored in MongoDB.
- **Promo Codes & Pricing**: Apply coupon codes (e.g., `NIVASA10`, `LONGSTAY15`), view transparent 12% GST & fee breakdowns, and see clear 48-hour free cancellation terms.
- **Razorpay Checkout**: Built-in Razorpay Test Sandbox (Card, UPI, Netbanking, Wallets) plus optional live Razorpay order & HMAC-SHA256 signature verification (`/api/payments/create-order`, `/api/payments/verify`).
- **My Bookings & Invoices**: View reservation status, cancel bookings (with automatic refund status tracking on paid stays), print/save GST tax receipts, and submit verified guest reviews (`/bookings`).
- **Destinations, FAQ & Concierge**: Explore nearby attractions (`/destinations`), interactive FAQ accordion, and a floating WhatsApp Concierge link.

### Admin Panel (`/admin`)
- **Protected Admin Access**: Secured via `/sign-in` (`POST /api/admin/login`) with HMAC-signed bearer tokens.
- **Hotel Operations**: Live KPI dashboard, reservations management, room housekeeping board, guest directory, and live MongoDB-backed reports (`/admin/reports`).
- **Page-Wise Website Editor (CMS)**: Dedicated edit pages for **Hotels**, **Suites & Pricing**, **Home Hero / About / Contact**, **Destinations & Amenities**, **Promo Codes**, and **Guest Review Moderation**, with image upload previews and sticky **Save Changes** publishing.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, custom CSS (`src/styles/nivasa.css`, `src/styles/lobby-theme.css`)
- **Backend**: Node.js, Express 5, Mongoose (MongoDB Atlas)
- **Deployment**: Vercel (`vercel.json` SPA + `/api/*` serverless rewrites via `api/index.js`)

---

## Project Structure

```text
StayNest/
├── api/
│   └── index.js                 # Vercel Serverless entrypoint
├── server/
│   ├── app.js                   # Express API routes & auth/payment/upload handlers
│   ├── db.js                    # MongoDB Atlas connection & caching
│   ├── index.js                 # Local Express server entrypoint (port 5000)
│   └── models/                  # Mongoose schemas (Admin, User, Reservation, AppState)
├── src/
│   ├── components/              # Layout, Footer, Razorpay modal, AdminLayout, ImageUploadField
│   ├── data/                    # Initial hotel, room, attraction, and slide seed data
│   ├── lib/                     # API client (api.ts), date helpers, Razorpay helper
│   ├── pages/                   # Nivasa* public pages & admin/ pages
│   ├── store/                   # Central state & MongoDB sync (dormstelStore.tsx)
│   └── styles/                  # Design system stylesheets
├── .env.example                 # Environment variable template
└── vercel.json                  # Vercel rewrites for API & SPA routing
```

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI and admin credentials:
   ```bash
   cp .env.example .env
   ```

3. **Run backend API + frontend dev server** (in two terminals):
   ```bash
   npm run server   # Express API on http://localhost:5000
   npm run dev      # Vite frontend on http://localhost:5173
   ```

4. **Build & lint**:
   ```bash
   npm run build
   npm run lint
   ```

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `MONGODB_DB` | No | Database name (default: `staynest`; e.g., `staynest_prod` for production) |
| `ADMIN_EMAIL` | Yes | Default admin login email |
| `ADMIN_PASSWORD` | Yes | Default admin login password |
| `ADMIN_NAME` | No | Display name for admin user (default: `StayNest Admin`) |
| `AUTH_SECRET` | Recommended | Secret key for signing admin/guest session tokens |
| `RAZORPAY_KEY_ID` | Optional | Live/Test Razorpay Key ID for real order verification |
| `RAZORPAY_KEY_SECRET` | Optional | Razorpay Key Secret for HMAC signature verification |
| `CLOUDINARY_CLOUD_NAME` | Optional | Cloudinary cloud name for external image hosting |
| `CLOUDINARY_UPLOAD_PRESET` | Optional | Unsigned upload preset for Cloudinary |
| `RESEND_API_KEY` | Optional | Resend API key for booking confirmation emails |
| `EMAIL_FROM` | Optional | Sender address (default: `Nivasa Concierge <concierge@nivasa.com>`) |

---

## Deploying to Vercel

1. Push the repository to GitHub (`.env` and `*.env` files are git-ignored).
2. Import the project in **Vercel** (`Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. Add `MONGODB_URI`, `MONGODB_DB`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AUTH_SECRET` under **Vercel → Project Settings → Environment Variables**.
4. In **MongoDB Atlas → Security → Network Access**, allow `0.0.0.0/0` so Vercel's serverless functions can connect.
