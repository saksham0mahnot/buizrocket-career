# Deployment Guide — `careers.buizrocket.com`

BuizRocket Careers is a **completely standalone** frontend application located at `BuizRocket/Career/`. Deploying it does **not** modify `buizrocket.com`, the seller dashboard, admin panel, or existing production APIs.

---

## Hosting Architecture

| Component | Recommended Host | URL |
| :--- | :--- | :--- |
| Careers Portal (React + Vite SPA) | **Vercel** (same hosting ecosystem as `buix`, `Frontend`, `onboarding`) | `https://careers.buizrocket.com` |
| Booking Backend (Calendar + Meet + Email) | **Google Apps Script Web App** | `https://script.google.com/macros/s/<ID>/exec` |
| Main Website (unchanged) | Existing Vercel Project | `https://buizrocket.com` |

---

## Step 1: Deploy the Google Apps Script Backend

Follow [`backend/google-apps-script/SETUP.md`](../backend/google-apps-script/SETUP.md) first to obtain your Web App URL:

```text
https://script.google.com/macros/s/AKfycb.../exec
```

Make sure `ORGANIZER_EMAIL` and (recommended) `BOOKING_SHEET_ID` are set in **Apps Script → Project Settings → Script Properties**.

---

## Step 2: Create a Dedicated Vercel Project

1. Push the `BuizRocket/Career` folder to its own repository (or connect your existing monorepo and set **Root Directory** to `Career`).
2. Configure build settings in Vercel:
   - **Framework Preset**: `Vite`
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variables** in Vercel (**Settings → Environment Variables**):

| Variable | Example Value | Notes |
| :--- | :--- | :--- |
| `VITE_BOOKING_API_URL` | `https://script.google.com/macros/s/AKfycb.../exec` | Deployed Apps Script Web App URL |
| `VITE_RECRUITMENT_EMAIL` | `careers@buizrocket.com` | Official recruitment email displayed in footer & support text |
| `VITE_MAIN_SITE_URL` | `https://buizrocket.com` | Main website link |
| `VITE_CAREERS_SITE_URL` | `https://careers.buizrocket.com` | Canonical URL |

> **Security Note:** Never add Google OAuth client secrets, API keys, service account JSON keys, or private tokens to Vercel frontend environment variables. All Google credentials remain inside the organiser's Google Apps Script runtime.

4. Click **Deploy**. `vercel.json` automatically configures SPA rewrites (including `/privacy`), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and long-term asset caching.

---

## Step 3: Attach the Subdomain `careers.buizrocket.com`

**Do NOT change root-domain (`@` / `buizrocket.com`) DNS records or nameservers.**

1. In the new Vercel Careers project, go to **Settings → Domains**.
2. Add custom domain: **`careers.buizrocket.com`**.
3. Vercel will display the exact DNS record required (typically a `CNAME` record).
4. In your existing DNS provider (where `buizrocket.com` DNS is already managed), add **only** the subdomain record:

| Type | Name / Host | Value / Target | TTL | Proxy (if Cloudflare DNS) |
| :--- | :--- | :--- | :--- | :--- |
| `CNAME` | `careers` | `cname.vercel-dns.com` *(or exact target shown by Vercel)* | Auto / 300 | **DNS only** (grey cloud) during SSL verification |

5. Return to Vercel and wait for status **Valid Configuration** + automatic HTTPS/TLS certificate provisioning.
6. Verify:
   - `https://buizrocket.com` continues serving the unchanged marketing site.
   - `https://careers.buizrocket.com` serves the Careers portal with valid HTTPS.
   - `https://careers.buizrocket.com/privacy` loads the Careers Privacy Policy cleanly (SPA rewrite).

---

## Step 4: Post-Deployment Verification Checklist

- [ ] Official green B-shaped rocket emblem loads cleanly on header, hero card, and favicon.
- [ ] Recruitment email shows your configured official address (not the setup notice).
- [ ] Booking section loads live availability without the "backend not connected" banner.
- [ ] Performing a test booking creates a real Google Calendar event, generates a real Google Meet link, sends candidate confirmation + organiser notification emails, and marks the slot **Booked** upon reload.
- [ ] Clean up the test booking (delete calendar event + mark row `CANCELLED` in the Bookings Sheet).
