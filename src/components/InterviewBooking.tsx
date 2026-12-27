import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  Video,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { INTERNSHIP_BY_ID, INTERNSHIP_POSITIONS } from '@/data/internships';
import {
  INTERVIEW_DATES,
  INTERVIEW_DATE_MAP,
  INTERVIEW_TIMEZONE,
  generateSlotsForDate,
  groupSlotsByPeriod,
  isSlotInPast,
} from '@/utils/schedule';
import {
  hasErrors,
  sanitizeMultiLine,
  sanitizeSingleLine,
  validateCandidateForm,
  type CandidateFieldErrors,
} from '@/utils/validation';
import { createRequestId, fetchAvailability, submitBooking } from '@/services/bookingService';
import type {
  AvailabilitySlotState,
  BookingConfirmation,
  CandidateFormData,
  InternshipId,
  TimeSlot,
} from '@/types';

interface InterviewBookingProps {
  selectedPositionId: InternshipId | '';
  onPositionChange: (positionId: InternshipId | '') => void;
  onOpenPrivacy: () => void;
}

type AvailabilityStatus = 'idle' | 'loading' | 'live' | 'error' | 'unconfigured';

export const InterviewBooking: React.FC<InterviewBookingProps> = ({
  selectedPositionId,
  onPositionChange,
  onOpenPrivacy,
}) => {
  const [form, setForm] = useState<CandidateFormData>({
    fullName: '',
    email: '',
    phone: '',
    positionId: selectedPositionId,
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<CandidateFieldErrors>({});
  const [detailsConfirmed, setDetailsConfirmed] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string>(INTERVIEW_DATES[0].date);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);

  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    SITE_CONFIG.isBookingConfigured ? 'loading' : 'unconfigured'
  );
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [availabilityMap, setAvailabilityMap] = useState<
    Record<string, Record<string, AvailabilitySlotState>>
  >({});
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{ code?: string; message: string } | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [copiedMeet, setCopiedMeet] = useState(false);

  const idempotencyKeyRef = useRef<string>(createRequestId());
  const stepTwoRef = useRef<HTMLDivElement>(null);

  // Sync external position selection from cards / hero
  useEffect(() => {
    if (selectedPositionId) {
      setForm((prev) => ({ ...prev, positionId: selectedPositionId }));
      setFieldErrors((prev) => ({ ...prev, positionId: undefined }));
    }
  }, [selectedPositionId]);

  const loadAvailability = useCallback(async (signal?: AbortSignal) => {
    if (!SITE_CONFIG.isBookingConfigured) {
      setAvailabilityStatus('unconfigured');
      setAvailabilityError(null);
      return;
    }

    setAvailabilityStatus('loading');
    setAvailabilityError(null);

    const res = await fetchAvailability(signal);
    if (signal?.aborted) return;

    if (!res.success) {
      setAvailabilityStatus('error');
      setAvailabilityError(
        res.message || 'Unable to load live interview slot availability right now.'
      );
      return;
    }

    const nextMap: Record<string, Record<string, AvailabilitySlotState>> = {};
    for (const day of res.dates || []) {
      nextMap[day.date] = {};
      for (const slot of day.slots || []) {
        nextMap[day.date][slot.startTime] = slot;
      }
    }

    setAvailabilityMap(nextMap);
    setAvailabilityStatus('live');
    setLastSyncedAt(
      new Date().toLocaleTimeString('en-IN', {
        timeZone: INTERVIEW_TIMEZONE,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadAvailability(controller.signal);
    return () => controller.abort();
  }, [loadAvailability]);

  // If the currently selected slot becomes unavailable after a refresh, clear it gracefully.
  useEffect(() => {
    if (!selectedSlot || availabilityStatus !== 'live') return;
    const state = availabilityMap[selectedSlot.date]?.[selectedSlot.startTime];
    if (state && !state.available) {
      setSelectedSlot(null);
      setSlotError('The time slot you selected is no longer available. Please choose another slot.');
    }
  }, [availabilityMap, availabilityStatus, selectedSlot]);

  const slotsForSelectedDate = useMemo(() => generateSlotsForDate(selectedDate), [selectedDate]);
  const groupedSlots = useMemo(
    () => groupSlotsByPeriod(slotsForSelectedDate),
    [slotsForSelectedDate]
  );

  const getSlotState = useCallback(
    (slot: TimeSlot): { available: boolean; label: string; reason: string } => {
      if (isSlotInPast(slot.date, slot.startTime)) {
        return { available: false, label: 'Past', reason: 'past' };
      }

      if (availabilityStatus === 'live') {
        const remote = availabilityMap[slot.date]?.[slot.startTime];
        if (!remote) {
          return { available: false, label: 'Unavailable', reason: 'unavailable' };
        }
        if (!remote.available) {
          return {
            available: false,
            label: remote.reason === 'calendar_busy' ? 'Busy' : 'Booked',
            reason: remote.reason || 'booked',
          };
        }
        return { available: true, label: 'Available', reason: 'available' };
      }

      if (availabilityStatus === 'unconfigured') {
        return { available: false, label: 'Preview', reason: 'unconfigured' };
      }

      return { available: false, label: 'Checking', reason: availabilityStatus };
    },
    [availabilityMap, availabilityStatus]
  );

  const availableCountByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const dateObj of INTERVIEW_DATES) {
      const slots = generateSlotsForDate(dateObj.date);
      counts[dateObj.date] = slots.filter((slot) => getSlotState(slot).available).length;
    }
    return counts;
  }, [getSlotState]);

  const updateField = <K extends keyof CandidateFormData>(key: K, value: CandidateFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setSubmitError(null);
    if (key === 'positionId') {
      onPositionChange(value as InternshipId | '');
    }
  };

  const handleContinueToSlots = (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validateCandidateForm(form);
    setFieldErrors(errors);

    if (hasErrors(errors)) {
      setDetailsConfirmed(false);
      return;
    }

    setDetailsConfirmed(true);
    setSubmitError(null);
    idempotencyKeyRef.current = createRequestId();

    window.setTimeout(() => {
      stepTwoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectSlot = (slot: TimeSlot) => {
    if (!detailsConfirmed) {
      const errors = validateCandidateForm(form);
      setFieldErrors(errors);
      setSlotError('Please complete your candidate details in Step 1 before selecting a slot.');
      return;
    }

    const state = getSlotState(slot);
    if (!state.available) return;

    setSelectedSlot(slot);
    setSlotError(null);
    setSubmitError(null);
    idempotencyKeyRef.current = createRequestId();
  };

  const handleConfirmBooking = async () => {
    const errors = validateCandidateForm(form);
    setFieldErrors(errors);
    if (hasErrors(errors)) {
      setDetailsConfirmed(false);
      return;
    }

    if (!selectedSlot) {
      setSlotError('Please select an available date and 30-minute interview slot.');
      return;
    }

    if (!SITE_CONFIG.isBookingConfigured) {
      setSubmitError({
        code: 'NOT_CONFIGURED',
        message:
          'Live calendar booking is not yet connected. Configure VITE_BOOKING_API_URL to enable real Google Calendar & Google Meet booking.',
      });
      return;
    }

    const position = INTERNSHIP_BY_ID.get(form.positionId as InternshipId);
    if (!position) return;

    setSubmitting(true);
    setSubmitError(null);
    setSlotError(null);

    const response = await submitBooking({
      requestId: idempotencyKeyRef.current,
      fullName: sanitizeSingleLine(form.fullName, 120),
      email: sanitizeSingleLine(form.email, 160).toLowerCase(),
      phone: sanitizeSingleLine(form.phone, 24),
      positionId: position.id,
      positionTitle: position.title,
      date: selectedSlot.date,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      timezone: INTERVIEW_TIMEZONE,
      message: sanitizeMultiLine(form.message, 1000),
    });

    setSubmitting(false);

    if (response.success && response.data) {
      setConfirmation(response.data);
      // Immediately re-sync availability so this slot turns unavailable across the UI.
      void loadAvailability();
      return;
    }

    if (response.fieldErrors) {
      const mapped: CandidateFieldErrors = {};
      if (response.fieldErrors.fullName) mapped.fullName = response.fieldErrors.fullName;
      if (response.fieldErrors.email) mapped.email = response.fieldErrors.email;
      if (response.fieldErrors.phone) mapped.phone = response.fieldErrors.phone;
      if (response.fieldErrors.positionId) mapped.positionId = response.fieldErrors.positionId;
      if (response.fieldErrors.message) mapped.message = response.fieldErrors.message;
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
        setDetailsConfirmed(false);
      }
      if (response.fieldErrors.slot) {
        setSlotError(response.fieldErrors.slot);
      }
    }

    if (response.code === 'SLOT_UNAVAILABLE' || response.code === 'PAST_SLOT') {
      setSelectedSlot(null);
      setSlotError(
        response.message || 'That slot was just booked. Please select another available slot.'
      );
      idempotencyKeyRef.current = createRequestId();
      void loadAvailability();
      return;
    }

    setSubmitError({
      code: response.code,
      message: response.message || 'Unable to confirm your booking. Please try again.',
    });
  };

  const handleCopyMeetLink = async () => {
    if (!confirmation?.meetLink) return;
    try {
      await navigator.clipboard.writeText(confirmation.meetLink);
      setCopiedMeet(true);
      window.setTimeout(() => setCopiedMeet(false), 2000);
    } catch {
      // Clipboard may be blocked in restricted contexts.
    }
  };

  const handleStartAnotherBooking = () => {
    setConfirmation(null);
    setSelectedSlot(null);
    setSlotError(null);
    setSubmitError(null);
    idempotencyKeyRef.current = createRequestId();
    void loadAvailability();
  };

  const selectedDateInfo = INTERVIEW_DATE_MAP.get(selectedDate);
  const selectedPosition = form.positionId
    ? INTERNSHIP_BY_ID.get(form.positionId as InternshipId)
    : undefined;

  return (
    <section
      id="booking"
      aria-labelledby="booking-heading"
      className="relative bg-[#F6F3EC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#1A7A3C]">
            <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            Integrated Interview Booking
          </span>
          <h2
            id="booking-heading"
            className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.025em] text-[#071512]"
          >
            Schedule Your{' '}
            <span className="text-[#1A7A3C]">30-Minute Interview.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#4B5563]">
            Complete your details first, then choose an available slot between{' '}
            <strong className="text-[#071512]">10:30 AM and 8:00 PM IST</strong> on 28–30 December
            2026. Confirmed interviews automatically generate a Google Calendar invite and Google
            Meet link.
          </p>
        </div>

        {/* Backend Status Banner (Honest, Zero Fake Bookings) */}
        {availabilityStatus === 'unconfigured' && !confirmation && (
          <div
            role="status"
            className="mt-8 flex flex-col sm:flex-row items-start gap-3.5 rounded-2xl border border-amber-700/25 bg-amber-50 p-5 text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="text-sm leading-relaxed">
              <p className="font-extrabold">Live booking backend not connected yet</p>
              <p className="mt-1 text-amber-900/90">
                To prevent fake confirmations or double bookings, online slot reservation is
                disabled until the Google Apps Script Web App URL is configured via{' '}
                <code className="rounded bg-amber-200/60 px-1.5 py-0.5 font-mono text-xs font-semibold">
                  VITE_BOOKING_API_URL
                </code>
                . You can preview the interview schedule below and validate your application
                details.
                {SITE_CONFIG.isRecruitmentEmailConfigured && (
                  <>
                    {' '}
                    Need help? Email{' '}
                    <a
                      href={`mailto:${SITE_CONFIG.recruitmentEmail}`}
                      className="font-bold underline hover:text-amber-950"
                    >
                      {SITE_CONFIG.recruitmentEmail}
                    </a>
                    .
                  </>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Confirmation Screen (Only shown after genuine server confirmation) */}
        {confirmation ? (
          <div className="mt-10 mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#1A7A3C]/30 bg-white shadow-xl shadow-[#1A7A3C]/8 animate-fade-up">
            <div className="bg-gradient-to-r from-[#0B3A1E] via-[#146330] to-[#1A7A3C] px-6 sm:px-10 py-8 text-white">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                <CheckCircle2 className="h-8 w-8 text-[#9BF0B8]" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl sm:text-3xl font-black tracking-tight">
                Interview Scheduled!
              </h3>
              <p className="mt-2 text-sm sm:text-base text-white/85">
                Your 30-minute interview slot has been confirmed on Google Calendar. Please save the
                details below.
              </p>
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-black/25 px-3.5 py-1 font-mono text-xs text-[#9BF0B8]">
                Booking Ref: {confirmation.bookingId}
              </p>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F6F3EC] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Candidate
                  </dt>
                  <dd className="mt-1 text-base font-extrabold text-[#071512]">
                    {confirmation.candidateName}
                  </dd>
                  <dd className="text-xs text-[#4B5563]">{confirmation.candidateEmail}</dd>
                </div>

                <div className="rounded-2xl bg-[#F6F3EC] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Internship Position
                  </dt>
                  <dd className="mt-1 text-base font-extrabold text-[#071512]">
                    {confirmation.positionTitle}
                  </dd>
                </div>

                <div className="rounded-2xl bg-[#F6F3EC] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Interview Date
                  </dt>
                  <dd className="mt-1 text-base font-extrabold text-[#071512]">
                    {confirmation.dateLabel}
                  </dd>
                </div>

                <div className="rounded-2xl bg-[#F6F3EC] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Time &amp; Timezone
                  </dt>
                  <dd className="mt-1 text-base font-extrabold text-[#071512]">
                    {confirmation.timeRangeLabel}
                  </dd>
                  <dd className="text-xs text-[#4B5563]">{confirmation.timezone}</dd>
                </div>
              </dl>

              {/* Google Meet & Calendar Links */}
              <div className="rounded-2xl border border-[#1A7A3C]/20 bg-[#1A7A3C]/[0.04] p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#1A7A3C]">
                  <Video className="h-4.5 w-4.5" aria-hidden="true" />
                  Google Meet Link
                </div>
                {confirmation.meetLink ? (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <a
                      href={confirmation.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 truncate rounded-xl border border-[#071512]/10 bg-white px-4 py-2.5 text-sm font-semibold text-[#1A7A3C] hover:underline"
                    >
                      {confirmation.meetLink}
                    </a>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyMeetLink}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#071512]/15 bg-white px-3.5 py-2.5 text-xs font-bold text-[#071512] hover:border-[#1A7A3C]/40 cursor-pointer"
                      >
                        {copiedMeet ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1A7A3C]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                      <a
                        href={confirmation.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A7A3C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#146330]"
                      >
                        Join Meet
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#374151]">
                    Your Google Meet link is included inside your Google Calendar invitation email.
                  </p>
                )}

                {confirmation.calendarEventUrl && (
                  <a
                    href={confirmation.calendarEventUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A7A3C] hover:underline pt-1"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Open event in Google Calendar
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* Notification Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium">
                <div
                  className={`flex items-center gap-2 rounded-xl px-4 py-3 ${
                    confirmation.emailSent
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {confirmation.emailSent
                      ? 'Confirmation email sent to your inbox.'
                      : 'Calendar invite sent; email notification pending delivery.'}
                  </span>
                </div>
                <div
                  className={`flex items-center gap-2 rounded-xl px-4 py-3 ${
                    confirmation.organizerNotified
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {confirmation.organizerNotified
                      ? 'BuizRocket recruitment team notified.'
                      : 'Event saved on organiser calendar.'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#071512]/10 pt-5">
                <p className="text-xs text-[#6B7280]">
                  Please join the Google Meet 2–3 minutes early with a stable internet connection.
                </p>
                <button
                  type="button"
                  onClick={handleStartAnotherBooking}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#071512]/15 bg-[#F6F3EC] px-4 py-2.5 text-xs font-bold text-[#071512] hover:border-[#1A7A3C]/40 cursor-pointer shrink-0"
                >
                  Book Another Slot
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Step 1: Candidate Information */}
            <div className="lg:col-span-5 rounded-3xl border border-[#071512]/10 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#071512]/8">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                      detailsConfirmed
                        ? 'bg-[#1A7A3C] text-white'
                        : 'bg-[#1A7A3C]/12 text-[#1A7A3C]'
                    }`}
                  >
                    {detailsConfirmed ? <Check className="h-4.5 w-4.5" /> : '1'}
                  </span>
                  <div>
                    <h3 className="text-lg font-black text-[#071512]">Candidate Details</h3>
                    <p className="text-xs text-[#6B7280]">Required before selecting a time slot</p>
                  </div>
                </div>
                {detailsConfirmed && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#1A7A3C] ring-1 ring-emerald-200">
                    Ready
                  </span>
                )}
              </div>

              <form onSubmit={handleContinueToSlots} noValidate className="mt-6 space-y-4">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="candidate-name"
                    className="block text-sm font-bold text-[#071512]"
                  >
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="candidate-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={fieldErrors.fullName ? 'name-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FCFBF8] px-4 py-3 text-sm text-[#071512] placeholder:text-[#9CA3AF] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.fullName
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#071512]/15 focus:border-[#1A7A3C] focus:ring-[#1A7A3C]/20'
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p id="name-error" className="mt-1.5 text-xs font-semibold text-red-600">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                {/* Email Address */}
                <div>
                  <label
                    htmlFor="candidate-email"
                    className="block text-sm font-bold text-[#071512]"
                  >
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="candidate-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={160}
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FCFBF8] px-4 py-3 text-sm text-[#071512] placeholder:text-[#9CA3AF] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.email
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#071512]/15 focus:border-[#1A7A3C] focus:ring-[#1A7A3C]/20'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p id="email-error" className="mt-1.5 text-xs font-semibold text-red-600">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Mobile Number (Optional) */}
                <div>
                  <label
                    htmlFor="candidate-phone"
                    className="block text-sm font-bold text-[#071512]"
                  >
                    Mobile Number{' '}
                    <span className="text-xs font-medium text-[#6B7280]">(optional)</span>
                  </label>
                  <input
                    id="candidate-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={24}
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FCFBF8] px-4 py-3 text-sm text-[#071512] placeholder:text-[#9CA3AF] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.phone
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#071512]/15 focus:border-[#1A7A3C] focus:ring-[#1A7A3C]/20'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p id="phone-error" className="mt-1.5 text-xs font-semibold text-red-600">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                {/* Preferred Position */}
                <div>
                  <label
                    htmlFor="candidate-position"
                    className="block text-sm font-bold text-[#071512]"
                  >
                    Preferred Internship Position <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="candidate-position"
                    name="positionId"
                    required
                    value={form.positionId}
                    onChange={(e) => updateField('positionId', e.target.value as InternshipId | '')}
                    aria-invalid={Boolean(fieldErrors.positionId)}
                    aria-describedby={fieldErrors.positionId ? 'position-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FCFBF8] px-4 py-3 text-sm text-[#071512] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      fieldErrors.positionId
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#071512]/15 focus:border-[#1A7A3C] focus:ring-[#1A7A3C]/20'
                    }`}
                  >
                    <option value="">Select an internship position...</option>
                    {INTERNSHIP_POSITIONS.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.title}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.positionId && (
                    <p id="position-error" className="mt-1.5 text-xs font-semibold text-red-600">
                      {fieldErrors.positionId}
                    </p>
                  )}
                </div>

                {/* Additional Message */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="candidate-message"
                      className="block text-sm font-bold text-[#071512]"
                    >
                      Additional Message{' '}
                      <span className="text-xs font-medium text-[#6B7280]">(optional)</span>
                    </label>
                    <span className="text-[11px] text-[#6B7280]">
                      {form.message.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="candidate-message"
                    name="message"
                    rows={3}
                    maxLength={1000}
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder="Share a link to your portfolio, GitHub, LinkedIn, or anything relevant..."
                    aria-invalid={Boolean(fieldErrors.message)}
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#071512]/15 bg-[#FCFBF8] px-4 py-3 text-sm text-[#071512] placeholder:text-[#9CA3AF] transition-colors focus:border-[#1A7A3C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A7A3C]/20"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1.5 text-xs font-semibold text-red-600">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A7A3C] px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#1A7A3C]/25 transition-all hover:bg-[#146330] cursor-pointer"
                >
                  {detailsConfirmed ? 'Update Details & Continue to Slots' : 'Continue to Select Time Slot'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <p className="text-[11.5px] leading-relaxed text-[#6B7280]">
                  By scheduling an interview, your submitted details are used solely to coordinate
                  your interview and recruitment communication. Read our{' '}
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="font-bold text-[#1A7A3C] underline hover:text-[#0F4D26] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              </form>
            </div>

            {/* Step 2: Date & Time Slot Selector */}
            <div
              ref={stepTwoRef}
              className="lg:col-span-7 scroll-mt-24 rounded-3xl border border-[#071512]/10 bg-white p-6 sm:p-8 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#071512]/8">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                      selectedSlot
                        ? 'bg-[#1A7A3C] text-white'
                        : detailsConfirmed
                          ? 'bg-[#1A7A3C]/12 text-[#1A7A3C]'
                          : 'bg-[#071512]/8 text-[#071512]/50'
                    }`}
                  >
                    {selectedSlot ? <Check className="h-4.5 w-4.5" /> : '2'}
                  </span>
                  <div>
                    <h3 className="text-lg font-black text-[#071512]">Select Date &amp; Time</h3>
                    <p className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                      <Globe className="h-3.5 w-3.5 text-[#1A7A3C]" aria-hidden="true" />
                      {SITE_CONFIG.timezoneLabel} &bull; 30-minute interviews
                    </p>
                  </div>
                </div>

                {SITE_CONFIG.isBookingConfigured && (
                  <button
                    type="button"
                    onClick={() => void loadAvailability()}
                    disabled={availabilityStatus === 'loading'}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#071512]/12 bg-[#F6F3EC] px-3 py-2 text-xs font-bold text-[#071512] transition-colors hover:border-[#1A7A3C]/40 hover:text-[#1A7A3C] disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        availabilityStatus === 'loading' ? 'animate-spin' : ''
                      }`}
                    />
                    Refresh
                    {lastSyncedAt && availabilityStatus === 'live' && (
                      <span className="hidden sm:inline font-medium text-[#6B7280]">
                        ({lastSyncedAt})
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Gate Reminder if Step 1 not confirmed yet */}
              {!detailsConfirmed && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#1A7A3C]/20 bg-[#1A7A3C]/[0.05] px-4 py-3 text-xs sm:text-sm font-medium text-[#0F4D26]">
                  <User className="h-4 w-4 shrink-0 text-[#1A7A3C]" aria-hidden="true" />
                  <span>
                    Fill in your details in <strong>Step 1</strong> and click{' '}
                    <strong>Continue to Select Time Slot</strong> to unlock slot booking.
                  </span>
                </div>
              )}

              {/* 3 Interview Date Tabs */}
              <div
                className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3"
                role="tablist"
                aria-label="Select interview date"
              >
                {INTERVIEW_DATES.map((dateOpt) => {
                  const isActive = selectedDate === dateOpt.date;
                  const openCount = availableCountByDate[dateOpt.date] ?? 0;

                  return (
                    <button
                      key={dateOpt.date}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedDate(dateOpt.date);
                        setSlotError(null);
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#1A7A3C] bg-[#1A7A3C] text-white shadow-md shadow-[#1A7A3C]/20'
                          : 'border-[#071512]/12 bg-[#FCFBF8] text-[#071512] hover:border-[#1A7A3C]/40 hover:bg-white'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          isActive ? 'text-[#9BF0B8]' : 'text-[#1A7A3C]'
                        }`}
                      >
                        {dateOpt.dayName}
                      </p>
                      <p className="mt-1 text-lg font-black leading-tight">
                        {dateOpt.dayNumber} Dec 2026
                      </p>
                      <p
                        className={`mt-1.5 text-[11.5px] font-semibold ${
                          isActive ? 'text-white/85' : 'text-[#6B7280]'
                        }`}
                      >
                        {availabilityStatus === 'live'
                          ? openCount > 0
                            ? `${openCount} slot${openCount === 1 ? '' : 's'} available`
                            : 'Fully booked'
                          : availabilityStatus === 'loading'
                            ? 'Checking availability...'
                            : availabilityStatus === 'unconfigured'
                              ? '19 scheduled slots (preview)'
                              : 'Availability unavailable'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Loading / Error states for live availability */}
              {availabilityStatus === 'loading' && (
                <div className="mt-6 flex items-center justify-center gap-2.5 rounded-2xl border border-[#071512]/8 bg-[#F6F3EC] py-10 text-sm font-semibold text-[#4B5563]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#1A7A3C]" />
                  Checking live Google Calendar availability...
                </div>
              )}

              {availabilityStatus === 'error' && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div>
                      <p className="font-bold">Could not load live slot availability</p>
                      <p className="mt-1 text-red-800">{availabilityError}</p>
                      <button
                        type="button"
                        onClick={() => void loadAvailability()}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry Availability Check
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Grouped Time Slots */}
              {(availabilityStatus === 'live' || availabilityStatus === 'unconfigured') && (
                <div className="mt-6 space-y-5">
                  {groupedSlots.map((group) => (
                    <div key={group.label}>
                      <div className="flex items-center justify-between mb-2.5">
                        <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#071512]/65">
                          <Clock className="h-3.5 w-3.5 text-[#1A7A3C]" aria-hidden="true" />
                          {group.label}
                        </h4>
                        <span className="text-[11px] font-medium text-[#6B7280]">
                          {group.slots.length} slots
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                        {group.slots.map((slot) => {
                          const state = getSlotState(slot);
                          const isSelected = selectedSlot?.slotId === slot.slotId;
                          const isDisabled = !state.available;

                          return (
                            <button
                              key={slot.slotId}
                              type="button"
                              disabled={isDisabled}
                              aria-pressed={isSelected}
                              onClick={() => handleSelectSlot(slot)}
                              title={`${slot.rangeLabel} IST — ${state.label}`}
                              className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition-all ${
                                isSelected
                                  ? 'border-[#1A7A3C] bg-[#1A7A3C] text-white shadow-sm shadow-[#1A7A3C]/25 cursor-pointer'
                                  : isDisabled
                                    ? 'border-[#071512]/8 bg-[#F3F4F6] text-[#9CA3AF] cursor-not-allowed'
                                    : detailsConfirmed
                                      ? 'border-[#071512]/14 bg-[#FCFBF8] text-[#071512] hover:border-[#1A7A3C] hover:bg-[#1A7A3C]/6 cursor-pointer'
                                      : 'border-[#071512]/10 bg-[#FCFBF8] text-[#071512]/60 hover:border-[#1A7A3C]/40 cursor-pointer'
                              }`}
                            >
                              <span
                                className={`text-[13px] font-bold leading-tight ${
                                  isDisabled && state.reason !== 'unconfigured' ? 'line-through' : ''
                                }`}
                              >
                                {slot.startLabel}
                              </span>
                              <span
                                className={`mt-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  isSelected
                                    ? 'text-[#9BF0B8]'
                                    : state.available
                                      ? 'text-[#1A7A3C]'
                                      : 'text-[#9CA3AF]'
                                }`}
                              >
                                {isSelected ? 'Selected' : state.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Slot Legend */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#071512]/8 pt-4 text-xs font-medium text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1A7A3C]" />
                  Selected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-[#1A7A3C]/60 bg-[#FCFBF8]" />
                  Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D1D5DB]" />
                  Booked / Unavailable
                </span>
                <span className="ml-auto text-[11px] text-[#6B7280]">
                  Last start: 7:30 PM (ends 8:00 PM IST)
                </span>
              </div>

              {/* Validation & Conflict Alerts */}
              {slotError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-medium text-amber-950"
                >
                  <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700" />
                  <span>{slotError}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-600" />
                  <span>{submitError.message}</span>
                </div>
              )}

              {/* Step 3: Review & Confirm Action Bar */}
              <div className="mt-6 rounded-2xl border border-[#071512]/10 bg-[#F6F3EC] p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-sm">
                    <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#1A7A3C]">
                      Booking Summary
                    </p>
                    {selectedSlot && selectedDateInfo ? (
                      <>
                        <p className="font-extrabold text-[#071512]">
                          {selectedDateInfo.fullLabel} &bull; {selectedSlot.rangeLabel} IST
                        </p>
                        <p className="text-xs text-[#4B5563]">
                          {selectedPosition ? selectedPosition.title : 'Position pending'} &bull;{' '}
                          {form.fullName ? sanitizeSingleLine(form.fullName, 120) : 'Name pending'}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-[#4B5563]">
                        {availabilityStatus === 'unconfigured'
                          ? 'Connect the booking backend to enable live slot confirmation.'
                          : 'Choose an available date and 30-minute time slot above.'}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={
                      submitting ||
                      !SITE_CONFIG.isBookingConfigured ||
                      availabilityStatus !== 'live' ||
                      !detailsConfirmed ||
                      !selectedSlot
                    }
                    onClick={() => void handleConfirmBooking()}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1A7A3C] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#1A7A3C]/20 transition-all hover:bg-[#146330] disabled:cursor-not-allowed disabled:bg-[#9CA3AF] disabled:shadow-none cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Confirming Slot...
                      </>
                    ) : (
                      <>
                        Confirm Interview Booking
                        <CalendarCheck2 className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
