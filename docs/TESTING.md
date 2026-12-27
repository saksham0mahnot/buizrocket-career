# Testing Documentation — BuizRocket Careers

## 1. Automated Tests

Run from `BuizRocket/Career/`:

```bash
# TypeScript strict check
npm run typecheck

# Production build check
npm run build

# Automated backend & schedule logic tests (uses Node built-in test runner)
npm test
```

### What `tests/booking-backend.test.mjs` Covers

- **Schedule & Timezone Rules**
  - Exact 3 interview dates: `2026-12-28`, `2026-12-29`, `2026-12-30` (`Asia/Kolkata`).
  - Exact 19 slots per day starting at `10:30` IST and ending at `20:00` IST (last valid start time `19:30`).
- **Server-Side Validation & Sanitization**
  - Rejects missing/short full names, invalid emails, invalid mobile numbers, unknown internship position IDs, invalid dates, and out-of-window start/end times (e.g., `20:00–20:30`).
  - Escapes HTML payloads inside email HTML bodies (`<script>`, `<img onerror=...>`) and strips CRLF/control characters from single-line fields.
- **Availability Endpoint (`doGet?action=availability`)**
  - Marks past slots as unavailable (`reason: "past"`).
  - Marks Google Sheet confirmed slots as unavailable (`reason: "booked"`).
  - Marks overlapping Google Calendar busy events as unavailable (`reason: "calendar_busy"`), while ignoring cancelled or transparent ("Free") events.
- **Atomic Booking & Conflict Prevention (`doPost`)**
  - Happy path creates a Google Calendar event with `conferenceDataVersion: 1`, `hangoutsMeet`, `sendUpdates: "all"`, extracts the real Meet URL, logs the booking in Google Sheets, and sends both candidate confirmation & organiser notification emails.
  - Rejects double booking when a slot is already recorded in the Sheet (`SLOT_UNAVAILABLE`).
  - Rejects double booking when a slot overlaps a busy Calendar event inside the lock (`SLOT_UNAVAILABLE`).
  - Returns `LOCK_TIMEOUT` gracefully if `LockService` cannot acquire the lock.
  - Deduplicates repeated submissions sharing the same `requestId` (idempotency cache) without creating duplicate Calendar events.
  - Blocks duplicate bookings from the same email address when `PREVENT_DUPLICATE_EMAIL_BOOKINGS` is enabled (`DUPLICATE_BOOKING`).
  - Rejects missing `ORGANIZER_EMAIL` configuration cleanly.
  - On Calendar API failure, returns `CALENDAR_ERROR` without recording a fake booking or sending confirmation emails.

---

## 2. Manual Functional & Responsive QA Checklist

### A. Brand & Content
- [ ] Official green B-shaped rocket emblem appears undistorted in Header, Hero card, and browser tab favicon.
- [ ] Tagline displays `BUSINESS SOLUTIONS | ACCELERATED GROWTH`.
- [ ] All 5 internship cards render with exact titles, responsibilities, preferred knowledge, learning expectations, and working `Apply / Select This Position` button.
- [ ] Internship Structure section transparently states: min 4 weeks, extendable in 4-week cycles, remote, 5 days (5–6 depending on projects), flexible task-oriented, unpaid disclosure, and goodies non-guarantee disclaimer.
- [ ] Benefits section lists all 10 learning & professional benefits clearly.
- [ ] Footer links to `https://buizrocket.com`, Privacy Policy (`/privacy`), and configured recruitment email.

### B. Interactive Booking Flow
- [ ] Clicking `Apply / Select This Position` on any internship card pre-selects that role in the booking dropdown and scrolls to `#booking`.
- [ ] Attempting to proceed with invalid/empty required fields shows clear inline validation errors.
- [ ] Candidate details must be confirmed before selecting a time slot.
- [ ] Optional mobile number and message can be left blank cleanly.
- [ ] Date selector switches between Mon 28 Dec, Tue 29 Dec, and Wed 30 Dec 2026 cleanly.
- [ ] Last slot shown is `7:30 PM` (ending `8:00 PM IST`).
- [ ] When `VITE_BOOKING_API_URL` is **unset**, portal displays honest "Live booking backend not connected yet" banner and disables the confirm button (zero fake confirmations).

### C. Live End-to-End Test (After Deploying Apps Script)
1. Open `https://careers.buizrocket.com` in two browser windows (A & B).
2. Confirm both windows show the same live available slots.
3. In Window A, book a slot using a test email.
4. Verify:
   - Confirmation screen displays Booking Ref, date, time, timezone, and working Google Meet link.
   - Google Calendar event exists on organiser calendar with candidate attendee and Meet link.
   - Candidate receives both Google Calendar invite + HTML confirmation email.
   - Organiser receives booking notification email with candidate info, Meet link, and Calendar link.
   - Bookings Google Sheet contains the new row.
5. In Window B (without refreshing), try booking the **same slot** with a different email.
6. Verify Window B receives a conflict message (`SLOT_UNAVAILABLE`), refreshes availability, and marks the slot **Booked**.
7. Clean up the test Calendar event and change the test row status in the Sheet to `CANCELLED`.

### D. Responsive & Accessibility
- [ ] Desktop (1440×900): clean multi-column layout, no horizontal overflow, sticky header.
- [ ] Tablet (768×1024): readable spacing, mobile/compact nav drawer accessible, no clipped cards.
- [ ] Mobile (390×844): stacked CTAs, single-column forms, 2-column time slot grid, zero horizontal scroll.
- [ ] Keyboard navigation: Tab through links/buttons/inputs/slot pills with visible emerald focus ring; `Escape` closes mobile menu.
