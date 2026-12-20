import { z } from 'zod';

export const appointmentSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120, 'Name is too long'),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
  age: z.coerce
    .number()
    .int('Age must be a whole number')
    .min(1, 'Please enter a valid age')
    .max(110, 'Please enter a valid age'),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
  city: z.string().trim().min(2, 'Please enter your city or town').max(80),
  recruitmentCategory: z.enum([
    'SSC GD',
    'Army',
    'Airforce',
    'CAPF',
    'CRPF',
    'BSF',
    'CISF',
    'ITBP',
    'SSB',
    'Police',
    'RPF',
    'Other',
  ]),
  serviceRequired: z.string().trim().min(2, 'Please select the service required').max(120),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid date')
    .refine((val) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(val + 'T00:00:00');
      return selected >= today;
    }, 'Preferred date cannot be in the past'),
  preferredTime: z.string().trim().min(3, 'Select a preferred time slot').max(30),
  message: z.string().trim().max(1000, 'Message cannot exceed 1000 characters').optional().default(''),
});

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Enter a valid email address'),
  subject: z.string().trim().min(2, 'Please enter a subject').max(140),
  message: z.string().trim().min(5, 'Please write a short message').max(1200),
});

export const campRegistrationSchema = z.object({
  campId: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_\-]+$/),
  campTitle: z.string().max(140).optional(),
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
  city: z.string().trim().max(80).optional().default(''),
  recruitmentInterest: z.string().trim().max(60).optional().default(''),
});

export function extractYouTubeId(urlOrId: string): string | null {
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_\-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').split('/')[0];
      return /^[a-zA-Z0-9_\-]{6,24}$/.test(id) ? id : null;
    }
    const v = u.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_\-]{6,24}$/.test(v)) return v;
    const match = u.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_\-]{6,24})/);
    if (match?.[1]) return match[1];
  } catch {
    return null;
  }
  return null;
}

export function generateReferenceNumber(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SH-${y}${m}${d}-${rand}`;
}

export function sanitizeId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || `item-${Date.now()}`;
}
