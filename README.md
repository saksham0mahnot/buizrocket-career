# BuizRocket Careers — Recruitment & Internship Portal

Standalone recruitment and internship portal for **https://careers.buizrocket.com**, built using BuizRocket's existing stack (**React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Lucide React**) and official brand identity (**green B-shaped rocket emblem** + warm cream, emerald/forest green, lime accents, and dark navy contrast).

> Existing repositories (`buix/`, `Frontend/`, `Backend/`, `workers-api/`) remain completely untouched.

---

## Features

- **Responsive Recruitment Portal**: Header with mobile drawer, Hero section with role quick-select, 5 complete internship opportunity cards with track filtering, Internship Structure & Compensation Disclosure, 10 Professional Benefits, Privacy Policy page (`/privacy`), and Footer.
- **Integrated Interview Booking (28–30 December 2026, Asia/Kolkata)**:
  - Candidate details collected before slot selection (`Full Name`, `Email`, optional `Mobile`, `Preferred Position`, optional `Message`).
  - 30-minute slots from **10:30 AM to 8:00 PM IST** (last start time **7:30 PM**, 19 slots/day).
  - Live availability syncing with real-time conflict prevention (`SLOT_UNAVAILABLE`, `DUPLICATE_BOOKING`, `PAST_SLOT`, `LOCK_TIMEOUT`).
  - **Honest configuration state**: never fakes a confirmation or hardcodes booked status when `VITE_BOOKING_API_URL` is unconfigured.
- **Separate Google Apps Script Backend** (`backend/google-apps-script/`):
  - Atomic locking (`LockService`) to prevent race conditions and double bookings.
  - Real **Google Calendar event creation** + **Google Meet link generation** (`conferenceDataVersion: 1`).
  - Calendar invitations (`sendUpdates: 'all'`) + HTML/plain-text confirmation & organiser notification emails.
  - Google Sheet booking ledger + server-side validation, HTML escaping, and idempotency key support.

---

## Directory Structure

```text
Career/
├── public/
│   ├── buizrocket-emblem.png         # Optimized official green B-rocket emblem
│   ├── apple-touch-icon.png
│   ├── favicon.png
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── BrandLogo.tsx
│   │   ├── Header.tsx
│   │   ├── HeroSection.tsx
│   │   ├── InternshipPositions.tsx
│   │   ├── InternshipExperience.tsx
│   │   ├── BenefitsSection.tsx
│   │   ├── InterviewBooking.tsx
│   │   ├── PrivacyPolicyPage.tsx
│   │   └── Footer.tsx
│   ├── config/siteConfig.ts          # Env-driven public config (no secrets)
│   ├── data/internships.ts           # All 5 internship role descriptions
│   ├── services/bookingService.ts    # Availability & booking API client
│   ├── types/index.ts
│   ├── utils/
│   │   ├── schedule.ts               # IST slot generation & date metadata
│   │   └── validation.ts             # Form validation & sanitization
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── backend/google-apps-script/
│   ├── Code.gs                       # Standalone booking backend
│   ├── appsscript.json               # Calendar v3 Advanced Service manifest
│   └── SETUP.md                      # Step-by-step Google setup guide
├── tests/
│   └── booking-backend.test.mjs      # Automated tests for backend & schedule rules
├── docs/
│   ├── DEPLOYMENT.md                 # careers.buizrocket.com Vercel + DNS guide
│   └── TESTING.md                    # Automated & manual QA test documentation
├── .env.example
├── vercel.json                       # SPA rewrites + security headers
└── package.json
```

---

## Quick Start

```bash
cd BuizRocket/Career
npm install
cp .env.example .env.local
# Edit .env.local to set VITE_BOOKING_API_URL and VITE_RECRUITMENT_EMAIL
npm run dev
```

Visit `http://localhost:5176`.

## Required Configuration Before Production Launch

1. **Google Apps Script Backend**: Deploy [`backend/google-apps-script/Code.gs`](./backend/google-apps-script/Code.gs) and configure `ORGANIZER_EMAIL` and `BOOKING_SHEET_ID` in Script Properties. See [`SETUP.md`](./backend/google-apps-script/SETUP.md).
2. **Frontend Environment Variables**:
   - `VITE_BOOKING_API_URL`: Deployed Apps Script Web App URL.
   - `VITE_RECRUITMENT_EMAIL`: Official BuizRocket recruitment inbox email.
3. **Subdomain Deployment**: Deploy to Vercel and point only the `careers` CNAME record to Vercel. See [`DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

## Scripts

- `npm run dev` — Start Vite dev server on port `5176`
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run build` — Typecheck and build production bundle to `dist/`
- `npm test` — Run automated backend & scheduling tests
