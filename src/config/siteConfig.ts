/**
 * Central public configuration for BuizRocket Careers.
 * All secrets, Google credentials, OAuth tokens, and organizer inbox addresses
 * MUST live strictly on the backend (Google Apps Script Script Properties or server env).
 */

const rawBookingApiUrl = (import.meta.env.VITE_BOOKING_API_URL as string | undefined)?.trim() ?? '';
const rawRecruitmentEmail = (import.meta.env.VITE_RECRUITMENT_EMAIL as string | undefined)?.trim() ?? '';
const rawMainSiteUrl = (import.meta.env.VITE_MAIN_SITE_URL as string | undefined)?.trim() ?? 'https://buizrocket.com';
const rawCareersSiteUrl =
  (import.meta.env.VITE_CAREERS_SITE_URL as string | undefined)?.trim() ?? 'https://careers.buizrocket.com';

export const SITE_CONFIG = {
  brandName: 'BuizRocket',
  portalName: 'BuizRocket Careers',
  tagline: 'BUSINESS SOLUTIONS | ACCELERATED GROWTH',
  mainWebsiteUrl: rawMainSiteUrl.replace(/\/+$/, ''),
  careersUrl: rawCareersSiteUrl.replace(/\/+$/, ''),
  /**
   * Deployed Google Apps Script Web App URL or custom booking API endpoint.
   * Empty string means the live booking backend is not yet connected.
   * When empty, the portal explicitly shows a configuration notice and NEVER fakes bookings.
   */
  bookingApiUrl: rawBookingApiUrl.replace(/\/+$/, ''),
  isBookingConfigured: rawBookingApiUrl.length > 0,
  /**
   * Official recruitment email address.
   * Configure VITE_RECRUITMENT_EMAIL in hosting environment variables.
   */
  recruitmentEmail: rawRecruitmentEmail,
  isRecruitmentEmailConfigured: rawRecruitmentEmail.length > 0,
  social: {
    linkedin: 'https://www.linkedin.com/company/buizrocket',
    instagram: 'https://www.instagram.com/buizrocket/',
  },
  companyLegalName: 'BuizRocket',
  location: 'Bengaluru, Karnataka, India',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST (Asia/Kolkata)',
  interviewDurationMinutes: 30,
  interviewStartTime: '10:30',
  interviewEndBoundary: '20:00',
} as const;
