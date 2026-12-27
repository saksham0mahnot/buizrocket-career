import type { InterviewDateOption, TimeSlot } from '@/types';

export const INTERVIEW_TIMEZONE = 'Asia/Kolkata';
export const IST_UTC_OFFSET = '+05:30';
export const INTERVIEW_DURATION_MINUTES = 30;
export const INTERVIEW_START_MINUTES = 10 * 60 + 30; // 10:30 AM IST
export const INTERVIEW_END_BOUNDARY_MINUTES = 20 * 60; // 8:00 PM IST

export const INTERVIEW_DATES: InterviewDateOption[] = [
  {
    date: '2026-12-28',
    dayName: 'Monday',
    shortDay: 'Mon',
    dayNumber: '28',
    monthYear: 'December 2026',
    fullLabel: 'Monday, 28 December 2026',
  },
  {
    date: '2026-12-29',
    dayName: 'Tuesday',
    shortDay: 'Tue',
    dayNumber: '29',
    monthYear: 'December 2026',
    fullLabel: 'Tuesday, 29 December 2026',
  },
  {
    date: '2026-12-30',
    dayName: 'Wednesday',
    shortDay: 'Wed',
    dayNumber: '30',
    monthYear: 'December 2026',
    fullLabel: 'Wednesday, 30 December 2026',
  },
];

export const INTERVIEW_DATE_MAP = new Map(INTERVIEW_DATES.map((d) => [d.date, d]));

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function minutesToHHMM(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${pad2(hours)}:${pad2(mins)}`;
}

export function formatTime12Hour(hhmm: string): string {
  const [rawH, rawM] = hhmm.split(':').map(Number);
  const hours = Number.isFinite(rawH) ? rawH : 0;
  const mins = Number.isFinite(rawM) ? rawM : 0;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${pad2(mins)} ${period}`;
}

export function toIstIsoString(date: string, hhmm: string): string {
  return `${date}T${hhmm}:00${IST_UTC_OFFSET}`;
}

/**
 * Generates all valid 30-minute interview slots for a given interview date.
 * Ensures every interview ends on or before 8:00 PM IST (last start: 19:30 -> ends 20:00).
 */
export function generateSlotsForDate(date: string): TimeSlot[] {
  const slots: TimeSlot[] = [];

  for (
    let startMin = INTERVIEW_START_MINUTES;
    startMin + INTERVIEW_DURATION_MINUTES <= INTERVIEW_END_BOUNDARY_MINUTES;
    startMin += INTERVIEW_DURATION_MINUTES
  ) {
    const endMin = startMin + INTERVIEW_DURATION_MINUTES;
    const startTime = minutesToHHMM(startMin);
    const endTime = minutesToHHMM(endMin);
    const startLabel = formatTime12Hour(startTime);
    const endLabel = formatTime12Hour(endTime);

    slots.push({
      slotId: `${date}T${startTime}`,
      date,
      startTime,
      endTime,
      startLabel,
      rangeLabel: `${startLabel} – ${endLabel}`,
      startIso: new Date(toIstIsoString(date, startTime)).toISOString(),
      endIso: new Date(toIstIsoString(date, endTime)).toISOString(),
    });
  }

  return slots;
}

export function groupSlotsByPeriod(slots: TimeSlot[]): {
  label: string;
  slots: TimeSlot[];
}[] {
  const morning: TimeSlot[] = [];
  const afternoon: TimeSlot[] = [];
  const evening: TimeSlot[] = [];

  for (const slot of slots) {
    const hour = Number(slot.startTime.split(':')[0]);
    if (hour < 12) {
      morning.push(slot);
    } else if (hour < 17) {
      afternoon.push(slot);
    } else {
      evening.push(slot);
    }
  }

  return [
    { label: 'Morning', slots: morning },
    { label: 'Afternoon', slots: afternoon },
    { label: 'Evening', slots: evening },
  ].filter((group) => group.slots.length > 0);
}

export function isSlotInPast(date: string, startTime: string, nowMs: number = Date.now()): boolean {
  const slotStartMs = Date.parse(toIstIsoString(date, startTime));
  if (Number.isNaN(slotStartMs)) return true;
  return slotStartMs <= nowMs;
}
