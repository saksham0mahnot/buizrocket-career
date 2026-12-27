import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/**
 * Creates a fresh mocked Google Apps Script runtime and loads Code.gs cleanly.
 */
function createAppsScriptHarness(options = {}) {
  const scriptProperties = {
    ORGANIZER_EMAIL: 'recruitment@buizrocket.com',
    ORGANIZER_NAME: 'BuizRocket Recruitment Team',
    CALENDAR_ID: 'primary',
    BOOKING_SHEET_ID: 'sheet-123',
    PREVENT_DUPLICATE_EMAIL_BOOKINGS: 'true',
    SEND_EMAILS: 'true',
    ...(options.properties || {}),
  };

  const sentEmails = [];
  const calendarEvents = [...(options.initialCalendarEvents || [])];
  const calendarInsertCalls = [];
  const sheetRows = [...(options.initialSheetRows || [])];
  const cacheStore = new Map();
  let lockShouldSucceed = options.lockShouldSucceed !== false;
  let calendarInsertError = options.calendarInsertError || null;
  let lockReleased = false;
  let nowOverride = options.nowMs ?? Date.parse('2026-12-27T18:25:00.000Z');

  // Inject mocked GAS globals
  const originalDateNow = Date.now;
  Date.now = () => nowOverride;

  globalThis.PropertiesService = {
    getScriptProperties: () => ({
      getProperty: (key) => (key in scriptProperties ? scriptProperties[key] : null),
    }),
  };

  globalThis.LockService = {
    getScriptLock: () => ({
      tryLock: () => lockShouldSucceed,
      releaseLock: () => {
        lockReleased = true;
      },
    }),
  };

  globalThis.CacheService = {
    getScriptCache: () => ({
      get: (key) => (cacheStore.has(key) ? cacheStore.get(key) : null),
      put: (key, value) => {
        cacheStore.set(key, value);
      },
    }),
  };

  globalThis.ContentService = {
    MimeType: { JSON: 'application/json' },
    createTextOutput: (text) => {
      const obj = {
        _text: text,
        _mime: null,
        setMimeType(mime) {
          obj._mime = mime;
          return obj;
        },
        getContent() {
          return obj._text;
        },
      };
      return obj;
    },
  };

  globalThis.Calendar = {
    Events: {
      list: (_calId, params) => {
        const minMs = Date.parse(params.timeMin);
        const maxMs = Date.parse(params.timeMax);
        const filtered = calendarEvents.filter((ev) => {
          const s = Date.parse(ev.start?.dateTime || ev.start?.date || '');
          const e = Date.parse(ev.end?.dateTime || ev.end?.date || '');
          return !Number.isNaN(s) && !Number.isNaN(e) && s < maxMs && e > minMs;
        });
        return { items: filtered };
      },
      insert: (resource, calendarId, opts) => {
        calendarInsertCalls.push({ resource, calendarId, opts });
        if (calendarInsertError) {
          throw new Error(calendarInsertError);
        }
        const created = {
          id: `evt_${calendarInsertCalls.length}`,
          status: 'confirmed',
          htmlLink: `https://calendar.google.com/calendar/event?eid=evt_${calendarInsertCalls.length}`,
          hangoutLink: `https://meet.google.com/bzr-test-${calendarInsertCalls.length}`,
          start: resource.start,
          end: resource.end,
          conferenceData: {
            entryPoints: [
              {
                entryPointType: 'video',
                uri: `https://meet.google.com/bzr-test-${calendarInsertCalls.length}`,
              },
            ],
          },
        };
        calendarEvents.push(created);
        return created;
      },
    },
  };

  globalThis.MailApp = {
    sendEmail: (mail) => {
      sentEmails.push(mail);
    },
  };

  globalThis.Utilities = {
    formatDate: (date) => {
      return new Date(date.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    },
  };

  const mockSheet = {
    getName: () => 'Bookings',
    getLastRow: () => 1 + sheetRows.length,
    setFrozenRows: () => {},
    appendRow: (row) => {
      sheetRows.push(row);
    },
    getRange: (startRow, _startCol, numRows) => ({
      getValues: () => sheetRows.slice(startRow - 2, startRow - 2 + numRows),
    }),
  };

  globalThis.SpreadsheetApp = {
    openById: () => ({
      getSheetByName: () => mockSheet,
      insertSheet: () => mockSheet,
    }),
  };

  // Clear require cache so each test gets clean module state
  const modulePath = require.resolve('../backend/google-apps-script/Code.gs');
  delete require.cache[modulePath];
  const backend = require(modulePath);

  return {
    backend,
    sentEmails,
    calendarEvents,
    calendarInsertCalls,
    sheetRows,
    wasLockReleased: () => lockReleased,
    restore: () => {
      Date.now = originalDateNow;
    },
  };
}

function makeValidBooking(overrides = {}) {
  return {
    action: 'book',
    requestId: 'req-001',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    positionId: 'software-engineer-intern',
    positionTitle: 'Software Engineer Intern',
    date: '2026-12-28',
    startTime: '10:30',
    endTime: '11:00',
    timezone: 'Asia/Kolkata',
    message: 'Here is my GitHub portfolio: https://github.com/aarav',
    ...overrides,
  };
}

test('generates 19 valid 30-min slots per day from 10:30 to 19:30 (ending 20:00 IST)', () => {
  const harness = createAppsScriptHarness();
  try {
    const slots = harness.backend.generateSlotsForDate_('2026-12-28');
    assert.equal(slots.length, 19);
    assert.equal(slots[0].startTime, '10:30');
    assert.equal(slots[0].endTime, '11:00');
    assert.equal(slots[slots.length - 1].startTime, '19:30');
    assert.equal(slots[slots.length - 1].endTime, '20:00');
  } finally {
    harness.restore();
  }
});

test('doGet?action=availability returns all 3 dates and flags booked, calendar-busy, and past slots', () => {
  const harness = createAppsScriptHarness({
    // Dec 28, 2026 at 10:45 AM IST (05:15 UTC) => 10:30 slot is past
    nowMs: Date.parse('2026-12-28T05:15:00.000Z'),
    initialSheetRows: [
      ['BZR-1', '2026-12-27', 'CONFIRMED', "'2026-12-28", "'11:30", "'12:00", 'Asia/Kolkata', 'qa-testing-intern', 'Software Testing & QA Intern', 'Priya', 'priya@example.com'],
    ],
    initialCalendarEvents: [
      // Busy 14:00 - 15:00 IST on Dec 28
      {
        status: 'confirmed',
        start: { dateTime: '2026-12-28T14:00:00+05:30' },
        end: { dateTime: '2026-12-28T15:00:00+05:30' },
      },
      // Cancelled event should NOT block 16:00 IST
      {
        status: 'cancelled',
        start: { dateTime: '2026-12-28T16:00:00+05:30' },
        end: { dateTime: '2026-12-28T16:30:00+05:30' },
      },
      // Transparent ("Free") event should NOT block 16:30 IST
      {
        status: 'confirmed',
        transparency: 'transparent',
        start: { dateTime: '2026-12-28T16:30:00+05:30' },
        end: { dateTime: '2026-12-28T17:00:00+05:30' },
      },
    ],
  });

  try {
    const res = JSON.parse(
      harness.backend.doGet({ parameter: { action: 'availability' } }).getContent()
    );
    assert.equal(res.success, true);
    assert.equal(res.timezone, 'Asia/Kolkata');
    assert.equal(res.dates.length, 3);
    assert.deepEqual(
      res.dates.map((d) => d.date),
      ['2026-12-28', '2026-12-29', '2026-12-30']
    );

    const dec28 = Object.fromEntries(res.dates[0].slots.map((s) => [s.startTime, s]));
    assert.equal(dec28['10:30'].available, false);
    assert.equal(dec28['10:30'].reason, 'past');
    assert.equal(dec28['11:00'].available, true);
    assert.equal(dec28['11:30'].available, false);
    assert.equal(dec28['11:30'].reason, 'booked');
    assert.equal(dec28['14:00'].available, false);
    assert.equal(dec28['14:00'].reason, 'calendar_busy');
    assert.equal(dec28['14:30'].available, false);
    assert.equal(dec28['14:30'].reason, 'calendar_busy');
    assert.equal(dec28['16:00'].available, true);
    assert.equal(dec28['16:30'].available, true);
    assert.equal(dec28['19:30'].available, true);
  } finally {
    harness.restore();
  }
});

test('successful booking creates Calendar event with Meet link, logs Sheet row, and notifies both parties', () => {
  const harness = createAppsScriptHarness();
  try {
    const res = JSON.parse(
      harness.backend
        .doPost({ postData: { contents: JSON.stringify(makeValidBooking()) } })
        .getContent()
    );

    assert.equal(res.success, true);
    assert.equal(res.data.positionTitle, 'Software Engineer Intern');
    assert.equal(res.data.meetLink, 'https://meet.google.com/bzr-test-1');
    assert.equal(res.data.emailSent, true);
    assert.equal(res.data.organizerNotified, true);
    assert.ok(harness.wasLockReleased(), 'Lock must always be released');

    // Verify Calendar API insert used conferenceDataVersion: 1 & sendUpdates: 'all'
    assert.equal(harness.calendarInsertCalls.length, 1);
    const call = harness.calendarInsertCalls[0];
    assert.equal(call.opts.conferenceDataVersion, 1);
    assert.equal(call.opts.sendUpdates, 'all');
    assert.equal(call.resource.conferenceData.createRequest.conferenceSolutionKey.type, 'hangoutsMeet');
    assert.equal(call.resource.attendees.length, 2);

    // Verify both emails sent
    assert.equal(harness.sentEmails.length, 2);
    assert.equal(harness.sentEmails[0].to, 'aarav.sharma@example.com');
    assert.match(harness.sentEmails[0].htmlBody, /meet\.google\.com\/bzr-test-1/);
    assert.equal(harness.sentEmails[1].to, 'recruitment@buizrocket.com');
    assert.match(harness.sentEmails[1].body, /\+91 98765 43210/);
    assert.match(harness.sentEmails[1].body, /Software Engineer Intern/);

    // Verify Sheet row persisted
    assert.equal(harness.sheetRows.length, 1);
  } finally {
    harness.restore();
  }
});

test('prevents double booking of the same slot and rejects duplicate email bookings', () => {
  const harness = createAppsScriptHarness();
  try {
    const first = JSON.parse(
      harness.backend
        .doPost({ postData: { contents: JSON.stringify(makeValidBooking()) } })
        .getContent()
    );
    assert.equal(first.success, true);

    // Different candidate tries same slot
    const conflict = JSON.parse(
      harness.backend
        .doPost({
          postData: {
            contents: JSON.stringify(
              makeValidBooking({
                requestId: 'req-002',
                fullName: 'Riya Verma',
                email: 'riya@example.com',
              })
            ),
          },
        })
        .getContent()
    );
    assert.equal(conflict.success, false);
    assert.equal(conflict.code, 'SLOT_UNAVAILABLE');

    // Same candidate email tries a different slot
    const dupEmail = JSON.parse(
      harness.backend
        .doPost({
          postData: {
            contents: JSON.stringify(
              makeValidBooking({
                requestId: 'req-003',
                startTime: '11:00',
                endTime: '11:30',
              })
            ),
          },
        })
        .getContent()
    );
    assert.equal(dupEmail.success, false);
    assert.equal(dupEmail.code, 'DUPLICATE_BOOKING');
    assert.equal(harness.calendarInsertCalls.length, 1);
  } finally {
    harness.restore();
  }
});

test('idempotency requestId returns original confirmation without creating duplicate event', () => {
  const harness = createAppsScriptHarness();
  try {
    const payload = JSON.stringify(makeValidBooking({ requestId: 'same-idemp-key' }));
    const first = JSON.parse(harness.backend.doPost({ postData: { contents: payload } }).getContent());
    const second = JSON.parse(harness.backend.doPost({ postData: { contents: payload } }).getContent());

    assert.equal(first.success, true);
    assert.equal(second.success, true);
    assert.equal(second.data.bookingId, first.data.bookingId);
    assert.equal(harness.calendarInsertCalls.length, 1);
    assert.equal(harness.sentEmails.length, 2);
  } finally {
    harness.restore();
  }
});

test('rejects invalid input, out-of-window slots, and sanitizes HTML in email output', () => {
  const harness = createAppsScriptHarness();
  try {
    const badDate = harness.backend.handleBooking_(makeValidBooking({ date: '2026-12-31' }));
    assert.equal(badDate.success, false);
    assert.equal(badDate.code, 'INVALID_INPUT');

    const badEnd = harness.backend.handleBooking_(
      makeValidBooking({ startTime: '20:00', endTime: '20:30' })
    );
    assert.equal(badEnd.success, false);
    assert.equal(badEnd.code, 'INVALID_INPUT');

    const badRole = harness.backend.handleBooking_(makeValidBooking({ positionId: 'ceo-intern' }));
    assert.equal(badRole.success, false);
    assert.equal(badRole.code, 'INVALID_INPUT');

    // XSS payload should be escaped in HTML email bodies
    const xssRes = harness.backend.handleBooking_(
      makeValidBooking({
        fullName: 'Test <script>alert(1)</script>',
        message: '<img src=x onerror=alert(2)>',
      })
    );
    assert.equal(xssRes.success, true);
    assert.ok(!harness.sentEmails[0].htmlBody.includes('<script>'));
    assert.ok(harness.sentEmails[0].htmlBody.includes('&lt;script&gt;'));
    assert.ok(!harness.sentEmails[1].htmlBody.includes('<img src=x'));
    assert.ok(harness.sentEmails[1].htmlBody.includes('&lt;img src=x'));
  } finally {
    harness.restore();
  }
});

test('returns LOCK_TIMEOUT gracefully and CALENDAR_ERROR without fake booking when Calendar insert fails', () => {
  const lockHarness = createAppsScriptHarness({ lockShouldSucceed: false });
  try {
    const res = lockHarness.backend.handleBooking_(makeValidBooking());
    assert.equal(res.success, false);
    assert.equal(res.code, 'LOCK_TIMEOUT');
    assert.equal(lockHarness.calendarInsertCalls.length, 0);
  } finally {
    lockHarness.restore();
  }

  const calErrHarness = createAppsScriptHarness({ calendarInsertError: 'Quota exceeded' });
  try {
    const res = calErrHarness.backend.handleBooking_(makeValidBooking());
    assert.equal(res.success, false);
    assert.equal(res.code, 'CALENDAR_ERROR');
    assert.equal(calErrHarness.sheetRows.length, 0);
    assert.equal(calErrHarness.sentEmails.length, 0);
    assert.ok(calErrHarness.wasLockReleased());
  } finally {
    calErrHarness.restore();
  }
});

test('rejects booking cleanly if ORGANIZER_EMAIL Script Property is missing', () => {
  const harness = createAppsScriptHarness({ properties: { ORGANIZER_EMAIL: '' } });
  try {
    const res = harness.backend.handleBooking_(makeValidBooking());
    assert.equal(res.success, false);
    assert.equal(res.code, 'SERVER_ERROR');
    assert.match(res.message, /ORGANIZER_EMAIL/);
  } finally {
    harness.restore();
  }
});
