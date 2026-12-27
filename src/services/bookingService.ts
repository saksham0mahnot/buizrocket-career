import { SITE_CONFIG } from '@/config/siteConfig';
import type {
  AvailabilityApiResponse,
  BookingApiResponse,
  BookingRequestPayload,
} from '@/types';

const REQUEST_TIMEOUT_MS = 20000;

function withTimeout(signal: AbortSignal | undefined, timeoutMs: number): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      window.clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onExternalAbort);
    },
  };
}

export function createRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Fetches live slot availability from the configured backend endpoint.
 * Never fabricates availability when the backend is unconfigured or unavailable.
 */
export async function fetchAvailability(signal?: AbortSignal): Promise<AvailabilityApiResponse> {
  if (!SITE_CONFIG.isBookingConfigured) {
    return {
      success: false,
      timezone: SITE_CONFIG.timezone,
      durationMinutes: SITE_CONFIG.interviewDurationMinutes,
      dates: [],
      message: 'Booking backend URL (VITE_BOOKING_API_URL) is not configured yet.',
    };
  }

  const url = new URL(SITE_CONFIG.bookingApiUrl);
  url.searchParams.set('action', 'availability');
  url.searchParams.set('tz', SITE_CONFIG.timezone);
  url.searchParams.set('_ts', String(Date.now()));

  const { signal: timedSignal, cleanup } = withTimeout(signal, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: timedSignal,
    });

    const json = (await response.json()) as AvailabilityApiResponse;

    if (!response.ok || !json || typeof json.success !== 'boolean') {
      return {
        success: false,
        timezone: SITE_CONFIG.timezone,
        durationMinutes: SITE_CONFIG.interviewDurationMinutes,
        dates: [],
        message: 'Unable to verify live slot availability right now. Please try again shortly.',
      };
    }

    return json;
  } catch (error) {
    const isAbort = error instanceof DOMException && error.name === 'AbortError';
    return {
      success: false,
      timezone: SITE_CONFIG.timezone,
      durationMinutes: SITE_CONFIG.interviewDurationMinutes,
      dates: [],
      message: isAbort
        ? 'Availability check timed out. Please refresh to try again.'
        : 'Could not reach the scheduling service. Please check your connection and try again.',
    };
  } finally {
    cleanup();
  }
}

/**
 * Submits an interview booking request.
 *
 * Uses `text/plain;charset=utf-8` so Google Apps Script Web Apps accept the POST
 * as a CORS simple request without failing preflight OPTIONS checks.
 */
export async function submitBooking(
  payload: BookingRequestPayload,
  signal?: AbortSignal
): Promise<BookingApiResponse> {
  if (!SITE_CONFIG.isBookingConfigured) {
    return {
      success: false,
      code: 'NOT_CONFIGURED',
      message:
        'Interview booking is not connected to the live calendar backend yet. Please configure VITE_BOOKING_API_URL before accepting bookings.',
    };
  }

  const { signal: timedSignal, cleanup } = withTimeout(signal, 30000);

  try {
    const response = await fetch(SITE_CONFIG.bookingApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        action: 'book',
        ...payload,
      }),
      signal: timedSignal,
    });

    const json = (await response.json()) as BookingApiResponse;

    if (!response.ok && !json?.code) {
      return {
        success: false,
        code: 'SERVER_ERROR',
        message: 'The scheduling server returned an unexpected error. Please try again.',
      };
    }

    return json;
  } catch (error) {
    const isAbort = error instanceof DOMException && error.name === 'AbortError';
    return {
      success: false,
      code: 'NETWORK_ERROR',
      message: isAbort
        ? 'The booking request timed out. Please refresh slot availability before retrying.'
        : 'Unable to submit your booking right now. Please check your connection and refresh availability.',
    };
  } finally {
    cleanup();
  }
}
