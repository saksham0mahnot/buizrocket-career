import type { CandidateFormData } from '@/types';
import { INTERNSHIP_BY_ID } from '@/data/internships';

export type CandidateFieldErrors = Partial<Record<keyof CandidateFormData, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_PATTERN = /^[+\d][\d\s\-()]{6,19}$/;

export function sanitizeSingleLine(value: string, maxLength: number): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultiLine(value: string, maxLength: number): string {
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

export function validateCandidateForm(form: CandidateFormData): CandidateFieldErrors {
  const errors: CandidateFieldErrors = {};

  const fullName = sanitizeSingleLine(form.fullName, 120);
  if (!fullName) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const email = sanitizeSingleLine(form.email, 160).toLowerCase();
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phone = sanitizeSingleLine(form.phone, 24);
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!PHONE_ALLOWED_PATTERN.test(phone) || digits.length < 7 || digits.length > 15) {
      errors.phone = 'Please enter a valid mobile number (7–15 digits) or leave it blank.';
    }
  }

  if (!form.positionId || !INTERNSHIP_BY_ID.has(form.positionId)) {
    errors.positionId = 'Please select your preferred internship position.';
  }

  if (form.message.length > 1000) {
    errors.message = 'Additional message must be 1,000 characters or fewer.';
  }

  return errors;
}

export function hasErrors(errors: CandidateFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
