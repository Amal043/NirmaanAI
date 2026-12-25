const UNSAFE_PATTERN = /<|>|javascript:|data:text\/html|on\w+\s*=|<\s*\/?\s*script/i;
const NAME_PATTERN = /^[a-zA-Z\s.'-]{2,80}$/;
const EMAIL_PATTERN = /^[^\s@<>]{1,64}@[^\s@<>]{1,255}\.[^\s@<>]{2,24}$/;
const PHONE_PATTERN = /^\+?[0-9\s-]{10,16}$/;

export const ALLOWED_ROLES = [
  'Homeowner / NRI',
  'Architect / Engineer',
  'Contractor / Builder',
] as const;

export type DemoRole = (typeof ALLOWED_ROLES)[number];

export function containsUnsafeMarkup(value: string): boolean {
  return UNSAFE_PATTERN.test(value);
}

export function validateName(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return 'Full name is required.';
  }
  if (value.length < 2 || value.length > 80) {
    return 'Name must be between 2 and 80 characters.';
  }
  if (containsUnsafeMarkup(value)) {
    return 'Invalid characters detected in name.';
  }
  if (!NAME_PATTERN.test(value)) {
    return 'Please use letters, spaces, dots, or hyphens only.';
  }
  return null;
}

export function validateContact(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return 'Phone number or email is required.';
  }
  if (value.length > 120) {
    return 'Contact must be 120 characters or fewer.';
  }
  if (containsUnsafeMarkup(value)) {
    return 'Invalid characters detected in contact.';
  }
  const digitsOnly = value.replace(/[\s-]/g, '');
  const isPhone = PHONE_PATTERN.test(value) && digitsOnly.replace(/^\+/, '').length >= 10;
  const isEmail = EMAIL_PATTERN.test(value);

  if (!isPhone && !isEmail) {
    return 'Enter a valid 10-digit phone number or email address.';
  }
  return null;
}

export function validateRole(raw: string): string | null {
  const value = raw.trim();
  if (!ALLOWED_ROLES.includes(value as DemoRole)) {
    return 'Please select a valid role.';
  }
  return null;
}

export function validateLoginIdentifier(raw: string): string | null {
  return validateContact(raw);
}

export function validatePassword(raw: string): string | null {
  if (!raw) {
    return 'Password is required.';
  }
  if (raw.length < 8 || raw.length > 72) {
    return 'Password must be between 8 and 72 characters.';
  }
  if (containsUnsafeMarkup(raw)) {
    return 'Password contains disallowed characters.';
  }
  return null;
}

const ZONE_NAME_PATTERN = /^[a-zA-Z0-9\s.&/()-]{2,40}$/;
const ALLOWED_BLUEPRINT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const MAX_BLUEPRINT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateZoneName(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return 'Room or zone name is required.';
  }
  if (value.length < 2 || value.length > 40) {
    return 'Zone name must be between 2 and 40 characters.';
  }
  if (containsUnsafeMarkup(value)) {
    return 'Invalid characters detected in zone name.';
  }
  if (!ZONE_NAME_PATTERN.test(value)) {
    return 'Use letters, numbers, spaces, or basic punctuation (&, -, /, .).';
  }
  return null;
}

export function validateBlueprintFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.svg') || file.type === 'image/svg+xml') {
    return 'SVG files are not permitted for security reasons. Please upload JPG, PNG, or WEBP.';
  }
  if (!ALLOWED_BLUEPRINT_MIME_TYPES.has(file.type)) {
    return 'Unsupported file format. Please upload a JPG, PNG, or WEBP floor plan.';
  }
  if (file.size <= 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_BLUEPRINT_FILE_BYTES) {
    return 'File size exceeds 5 MB limit. Please upload a smaller image.';
  }
  return null;
}

export function sanitizeAiText(raw: unknown, maxLen = 280): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLen);
}

export function validateSafeLabel(
  raw: string,
  fieldLabel: string,
  maxLen = 60,
): string | null {
  const value = raw.trim();
  if (!value) {
    return `${fieldLabel} is required.`;
  }
  if (value.length < 2 || value.length > maxLen) {
    return `${fieldLabel} must be between 2 and ${maxLen} characters.`;
  }
  if (containsUnsafeMarkup(value)) {
    return `Invalid characters detected in ${fieldLabel.toLowerCase()}.`;
  }
  return null;
}

export function validatePositiveNumber(
  raw: number,
  fieldLabel: string,
  min = 1,
  max = 1000000,
): string | null {
  if (typeof raw !== 'number' || Number.isNaN(raw) || !Number.isFinite(raw)) {
    return `Enter a valid number for ${fieldLabel.toLowerCase()}.`;
  }
  if (raw < min) {
    return `${fieldLabel} must be at least ${min}.`;
  }
  if (raw > max) {
    return `${fieldLabel} cannot exceed ${max.toLocaleString('en-IN')}.`;
  }
  return null;
}

export function validateVoiceTranscript(raw: string): {
  sanitized: string;
  error: string | null;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      sanitized: '',
      error: 'Please record a voice note or load the sample Hinglish note first.',
    };
  }
  if (trimmed.length < 5) {
    return {
      sanitized: trimmed,
      error: 'Voice note transcript must be at least 5 characters.',
    };
  }
  if (trimmed.length > 600) {
    return {
      sanitized: trimmed.slice(0, 600),
      error: 'Transcript cannot exceed 600 characters.',
    };
  }
  if (containsUnsafeMarkup(trimmed)) {
    return {
      sanitized: '',
      error: 'Invalid characters or script tags detected in transcript.',
    };
  }
  return { sanitized: trimmed, error: null };
}

export function validateAddress(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return 'Site delivery address is required.';
  }
  if (value.length < 6 || value.length > 140) {
    return 'Delivery address must be between 6 and 140 characters.';
  }
  if (containsUnsafeMarkup(value)) {
    return 'Invalid characters detected in delivery address.';
  }
  return null;
}
