export type InternshipId =
  | 'software-engineer-intern'
  | 'app-development-intern'
  | 'qa-testing-intern'
  | 'ui-ux-graphic-design-intern'
  | 'management-business-ops-intern';

export interface InternshipPosition {
  id: InternshipId;
  title: string;
  shortTitle: string;
  category: 'Engineering' | 'Mobile' | 'Quality' | 'Design' | 'Operations';
  summary: string;
  responsibilities: string[];
  preferredKnowledge: string[];
  whatYouWillLearn: string[];
  duration: string;
  mode: string;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  iconName: 'code' | 'smartphone' | 'shield-check' | 'palette' | 'briefcase';
}

export interface InterviewDateOption {
  /** ISO date string in Asia/Kolkata, e.g. 2026-12-28 */
  date: string;
  dayName: string;
  shortDay: string;
  dayNumber: string;
  monthYear: string;
  fullLabel: string;
}

export interface TimeSlot {
  /** 24-hour start time in IST, e.g. "10:30" */
  startTime: string;
  /** 24-hour end time in IST, e.g. "11:00" */
  endTime: string;
  /** Unique slot identifier, e.g. "2026-12-28T10:30" */
  slotId: string;
  /** ISO date string, e.g. "2026-12-28" */
  date: string;
  /** Human-friendly label, e.g. "10:30 AM" */
  startLabel: string;
  /** Human-friendly range, e.g. "10:30 AM – 11:00 AM" */
  rangeLabel: string;
  /** UTC ISO start timestamp computed from Asia/Kolkata (+05:30) */
  startIso: string;
  /** UTC ISO end timestamp computed from Asia/Kolkata (+05:30) */
  endIso: string;
}

export type SlotAvailabilityStatus = 'available' | 'booked' | 'unavailable' | 'past';

export interface AvailabilitySlotState {
  startTime: string;
  endTime: string;
  available: boolean;
  reason?: 'booked' | 'calendar_busy' | 'past';
}

export interface DayAvailabilityResponse {
  date: string;
  timezone: string;
  durationMinutes: number;
  slots: AvailabilitySlotState[];
}

export interface AvailabilityApiResponse {
  success: boolean;
  timezone: string;
  durationMinutes: number;
  dates: DayAvailabilityResponse[];
  generatedAt?: string;
  message?: string;
}

export interface CandidateFormData {
  fullName: string;
  email: string;
  phone: string;
  positionId: InternshipId | '';
  message: string;
}

export interface BookingRequestPayload {
  requestId: string;
  fullName: string;
  email: string;
  phone: string;
  positionId: InternshipId;
  positionTitle: string;
  date: string;
  startTime: string;
  endTime: string;
  timezone: string;
  message: string;
}

export interface BookingConfirmation {
  bookingId: string;
  candidateName: string;
  candidateEmail: string;
  positionTitle: string;
  date: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  timeRangeLabel: string;
  timezone: string;
  meetLink: string | null;
  calendarEventUrl: string | null;
  emailSent: boolean;
  organizerNotified: boolean;
  message?: string;
}

export interface BookingApiResponse {
  success: boolean;
  code?:
    | 'SLOT_UNAVAILABLE'
    | 'DUPLICATE_BOOKING'
    | 'INVALID_INPUT'
    | 'PAST_SLOT'
    | 'CALENDAR_ERROR'
    | 'LOCK_TIMEOUT'
    | 'RATE_LIMITED'
    | 'SERVER_ERROR'
    | 'NOT_CONFIGURED'
    | 'NETWORK_ERROR';
  message: string;
  data?: BookingConfirmation;
  fieldErrors?: Partial<Record<keyof CandidateFormData | 'slot', string>>;
}
