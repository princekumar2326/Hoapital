import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { asc, desc, eq, and, gt, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  DatabaseUnavailableError,
  isDatabaseConfigured,
  requireDb,
  testDatabaseConnection,
} from './src/db/index.ts';
import { ensureDatabaseSchema, isSchemaReady } from './src/db/init.ts';
import {
  adminInvitations,
  appointments,
  campRegistrations,
  contactMessages,
  doctors,
  faqs,
  gallery,
  instagramPosts,
  medicalCamps,
  passwordResetTokens,
  recruitmentCategories,
  services,
  siteSettings,
  testimonials,
  users,
  videos,
} from './src/db/schema.ts';
import {
  clearSessionCookie,
  createSession,
  destroyAllUserSessions,
  destroySessionByToken,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  readSessionToken,
  requireAdmin,
  requireAuth,
  resolveSessionUser,
  setSessionCookie,
  verifyCsrfOrigin,
  verifyPassword,
} from './server/auth.ts';

const PORT = Number(process.env.PORT) || 3000;
const UUID_SCHEMA = z.string().uuid('Invalid identifier format.');
const SAFE_HTTP_URL = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || v.startsWith('https://') || v.startsWith('http://') || v.startsWith('/'),
    'URL must start with https://, http://, or /'
  );

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many password reset requests. Please try again shortly.' },
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many registration attempts. Please wait 15 minutes and try again.' },
});

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please wait a few minutes before trying again.' },
});

function handleApiError(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof DatabaseUnavailableError) {
    res.status(503).json({ error: err.message, code: 'DB_NOT_CONFIGURED' });
    return;
  }
  const pgCode = (err as { code?: string; cause?: { code?: string } })?.code ??
    (err as { cause?: { code?: string } })?.cause?.code;
  const causeMessage = (err as { cause?: { message?: string } })?.cause?.message;
  if (pgCode === '23505') {
    res.status(409).json({ error: 'A record with this unique value already exists.' });
    return;
  }
  if (pgCode === '22P02') {
    res.status(400).json({ error: 'Invalid input format provided.' });
    return;
  }
  if (pgCode === '42P01' || pgCode === '42703') {
    console.error('[API Error] Schema mismatch:', pgCode, causeMessage || (err instanceof Error ? err.message : err));
    res.status(503).json({
      error: 'Database tables are not initialized yet. Please restart the server or run the database migration.',
      code: 'DB_SCHEMA_MISSING',
    });
    return;
  }
  console.error('[API Error]', causeMessage || (err instanceof Error ? err.message : err));
  res.status(500).json({ error: 'Internal server error.' });
}

function makeSlugId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Validation Schemas
const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.').max(200),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(200),
  rememberMe: z.boolean().optional().default(false),
});

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: z.string().trim().email('Valid email address is required.').max(200),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .max(200)
      .regex(/[A-Za-z]/, 'Password must include at least one letter.')
      .regex(/[0-9]/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.').max(200),
    invitationToken: z.string().trim().max(200).optional().default(''),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password and confirm password do not match.',
    path: ['confirmPassword'],
  });

const createInviteSchema = z.object({
  email: z.string().trim().email('Valid email address is required.').max(200),
  expiresInHours: z.coerce.number().int().min(1).max(168).optional().default(48),
});

const updateAdminStatusSchema = z.object({
  isActive: z.boolean(),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Valid email is required.').max(200),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(20).max(200),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(200),
});

const appointmentCreateSchema = z.object({
  referenceNumber: z
    .string()
    .trim()
    .regex(/^SH-[A-Z0-9-]+$/, 'Invalid booking reference.'),
  fullName: z.string().trim().min(2).max(120),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid phone number.'),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
  age: z.coerce.number().int().min(0).max(110).optional().default(0),
  gender: z
    .enum(['Male', 'Female', 'Other', 'Prefer not to say'])
    .optional()
    .default('Prefer not to say'),
  city: z.string().trim().max(80).optional().default(''),
  recruitmentCategory: z.string().trim().max(40).optional().default('Other'),
  serviceRequired: z.string().trim().min(2).max(120),
  preferredDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date.'),
  preferredTime: z.string().trim().min(3).max(30),
  message: z.string().trim().max(1000).optional().default(''),
});

const contactCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid phone number.'),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(5).max(1200),
});

const campRegCreateSchema = z.object({
  campId: UUID_SCHEMA,
  campTitle: z.string().trim().max(140).optional().default(''),
  fullName: z.string().trim().min(2).max(120),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid phone number.'),
  city: z.string().trim().max(80).optional().default(''),
  recruitmentInterest: z.string().trim().max(80).optional().default(''),
});

const appointmentStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Completed', 'Cancelled']),
  adminNotes: z.string().max(500).optional(),
});

const enquiryStatusSchema = z.object({
  status: z.enum(['New', 'Reviewed', 'Resolved']),
});

const settingsSchema = z.object({
  hospitalName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(160).optional().default(''),
  phone: z.string().trim().max(30).optional().default(''),
  whatsapp: z.string().trim().max(30).optional().default(''),
  email: z.string().trim().max(160).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  openingHours: z.string().trim().max(240).optional().default(''),
  instagramUrl: SAFE_HTTP_URL.optional().default(''),
  youtubeUrl: SAFE_HTTP_URL.optional().default(''),
  instagramFollowersText: z.string().trim().max(40).optional().default(''),
  youtubeSubscribersText: z.string().trim().max(40).optional().default(''),
  youtubeVideosText: z.string().trim().max(40).optional().default(''),
  googleMapsEmbedUrl: SAFE_HTTP_URL.optional().default(''),
  googleMapsDirectionsUrl: SAFE_HTTP_URL.optional().default(''),
});

// Map DB rows to consistent frontend API shapes
function serializeAppointment(row: typeof appointments.$inferSelect) {
  return {
    id: row.id,
    referenceNumber: row.referenceNumber,
    fullName: row.patientName,
    patientName: row.patientName,
    mobileNumber: row.phone,
    phone: row.phone,
    email: row.email,
    age: row.age,
    gender: row.gender,
    city: row.city,
    recruitmentCategory: row.recruitmentCategory,
    serviceRequired: row.service,
    service: row.service,
    preferredDate: row.appointmentDate,
    appointmentDate: row.appointmentDate,
    preferredTime: row.appointmentTime,
    appointmentTime: row.appointmentTime,
    message: row.message,
    status: row.status,
    adminNotes: row.adminNotes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function serializeEnquiry(row: typeof contactMessages.$inferSelect) {
  return {
    id: row.id,
    fullName: row.name,
    name: row.name,
    mobileNumber: row.phone,
    phone: row.phone,
    email: row.email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.createdAt,
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Apply security headers without blocking iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Enforce CSRF check on all cookie-mutating API routes
  app.use('/api', verifyCsrfOrigin);

  // Lazily ensure Neon schema is initialized before DB-backed API routes run
  app.use('/api', async (req, _res, next) => {
    if (req.path === '/health' || !isDatabaseConfigured || isSchemaReady()) {
      next();
      return;
    }
    try {
      await ensureDatabaseSchema();
      next();
    } catch (err) {
      next(err);
    }
  });

  // ---------------- HEALTH ----------------
  app.get('/api/health', async (req, res) => {
    let dbConnected = false;
    let dbError: string | undefined;
    if (isDatabaseConfigured && req.query.db === '1') {
      try {
        dbConnected = await testDatabaseConnection();
      } catch {
        dbError = 'Database connection check failed.';
      }
    }
    res.json({
      ok: true,
      databaseConfigured: isDatabaseConfigured,
      ...(req.query.db === '1'
        ? {
            databaseConnected: dbConnected,
            schemaReady: isSchemaReady(),
            ...(dbError ? { dbError } : {}),
          }
        : {}),
    });
  });

  // ---------------- AUTH ROUTES (Admin Email/Password Only, Zero Google, Zero Staff) ----------------
  app.get('/api/auth/status', async (req, res, next) => {
    try {
      if (!isDatabaseConfigured) {
        res.json({
          databaseConfigured: false,
          needsInitialSetup: false,
          user: null,
        });
        return;
      }

      const db = requireDb();
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(users)
        .where(eq(users.role, 'admin'));

      const session = await resolveSessionUser(req);
      res.json({
        databaseConfigured: true,
        needsInitialSetup: Number(count) === 0,
        user: session?.user ?? null,
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/auth/me', async (req, res, next) => {
    try {
      if (!isDatabaseConfigured) {
        res.json({ databaseConfigured: false, user: null });
        return;
      }
      const session = await resolveSessionUser(req);
      res.json({ databaseConfigured: true, user: session?.user ?? null });
    } catch (err) {
      next(err);
    }
  });

  // Restricted Admin Registration:
  // 1) One-time atomic initial administrator setup when 0 admin rows exist.
  // 2) After first admin exists, requires a valid single-use invitation token matching the invited email.
  // Role is always forced server-side to 'admin'. Does NOT auto-login so user signs in at /admin/login.
  app.post('/api/auth/register', registerLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
        return;
      }

      const emailNormalized = parsed.data.email.toLowerCase();
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(users)
        .where(eq(users.role, 'admin'));

      // Branch A: One-time initial administrator setup (locks permanently once 1 admin exists)
      if (Number(count) === 0) {
        const passwordHash = await hashPassword(parsed.data.password);
        const inserted = await db.execute(sql`
          insert into public.users (full_name, email, password_hash, role, is_active)
          select ${parsed.data.fullName}, ${emailNormalized}, ${passwordHash}, 'admin', true
          where not exists (select 1 from public.users where role = 'admin')
          returning id, full_name, email, role, is_active, created_at
        `);
        const row = (inserted.rows?.[0] ?? null) as Record<string, unknown> | null;
        if (!row) {
          res.status(403).json({
            error:
              'Initial administrator setup is already completed. A valid administrator invitation is required to register.',
          });
          return;
        }
        res.status(201).json({
          mode: 'initial-setup',
          message: 'Initial administrator account created. Please sign in with your email and password.',
          user: {
            id: String(row.id),
            fullName: String(row.full_name),
            email: String(row.email),
            role: 'admin',
            isActive: Boolean(row.is_active),
            createdAt: row.created_at,
          },
        });
        return;
      }

      // Branch B: Invited administrator registration only
      const rawToken = (parsed.data.invitationToken || '').trim();
      if (rawToken.length < 20) {
        res.status(403).json({
          error:
            'Public registration is disabled. A valid invitation token from an authorized administrator is required.',
        });
        return;
      }

      const tokenHash = hashToken(rawToken);
      const claimed = await db.execute(sql`
        update public.admin_invitations
        set used_at = now()
        where token_hash = ${tokenHash}
          and lower(email) = ${emailNormalized}
          and used_at is null
          and revoked_at is null
          and expires_at > now()
        returning id, email
      `);

      const inviteRow = (claimed.rows?.[0] ?? null) as Record<string, unknown> | null;
      if (!inviteRow) {
        res.status(403).json({
          error:
            'This invitation is invalid, expired, revoked, or does not match the email address provided.',
        });
        return;
      }

      const inviteId = String(inviteRow.id);
      const passwordHash = await hashPassword(parsed.data.password);

      try {
        const [created] = await db
          .insert(users)
          .values({
            fullName: parsed.data.fullName,
            email: emailNormalized,
            passwordHash,
            role: 'admin',
            isActive: true,
          })
          .returning({
            id: users.id,
            fullName: users.fullName,
            email: users.email,
            role: users.role,
            isActive: users.isActive,
            createdAt: users.createdAt,
          });

        res.status(201).json({
          mode: 'invited',
          message: 'Administrator account created successfully. Please sign in to continue.',
          user: created,
        });
      } catch (insertErr) {
        // Compensating release if insert fails (e.g., duplicate email) since neon-http lacks multi-stmt transactions
        await db.execute(sql`
          update public.admin_invitations
          set used_at = null
          where id = ${inviteId}::uuid
        `);
        throw insertErr;
      }
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/login', loginLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials.' });
        return;
      }

      const emailNormalized = parsed.data.email.toLowerCase();
      const [found] = await db
        .select()
        .from(users)
        .where(eq(users.email, emailNormalized))
        .limit(1);

      if (!found) {
        res.status(401).json({ error: 'Invalid email address or password.' });
        return;
      }

      const ok = await verifyPassword(parsed.data.password, found.passwordHash);
      if (!ok) {
        res.status(401).json({ error: 'Invalid email address or password.' });
        return;
      }

      if (!found.isActive || found.role !== 'admin') {
        res.status(403).json({
          error: 'Access denied. Only pre-authorized active administrator accounts can sign in.',
        });
        return;
      }

      const { rawToken } = await createSession(found.id, parsed.data.rememberMe);
      setSessionCookie(req, res, rawToken, parsed.data.rememberMe);

      res.json({
        user: {
          id: found.id,
          fullName: found.fullName,
          email: found.email,
          role: 'admin',
          isActive: found.isActive,
          createdAt: found.createdAt,
          updatedAt: found.updatedAt,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/logout', async (req, res, next) => {
    try {
      const token = readSessionToken(req);
      if (isDatabaseConfigured && token) {
        await destroySessionByToken(token);
      }
      clearSessionCookie(req, res);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/forgot-password', resetLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = forgotSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Enter a valid email.' });
        return;
      }

      const emailNormalized = parsed.data.email.toLowerCase();
      const [found] = await db
        .select({ id: users.id, isActive: users.isActive, role: users.role })
        .from(users)
        .where(eq(users.email, emailNormalized))
        .limit(1);

      if (found && found.isActive && found.role === 'admin') {
        // Invalidate previous unused reset tokens for this user
        await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, found.id));

        const rawToken = generateOpaqueToken();
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        await db.insert(passwordResetTokens).values({
          userId: found.id,
          tokenHash: hashToken(rawToken),
          expiresAt,
        });

        // Do not log or return raw tokens in production responses.
        // Connect your transactional email provider (SMTP/Resend/Postmark) via server-side env vars to dispatch reset emails.
      }

      // Always return a generic non-enumerating success message
      res.json({
        ok: true,
        message:
          'If this email belongs to an active administrator account, a password reset request has been registered. If email delivery is not configured yet, contact the system owner to issue a reset.',
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/reset-password', resetLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = resetPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid reset request.' });
        return;
      }

      const tokenHash = hashToken(parsed.data.token);
      const now = new Date();
      const [tokenRow] = await db
        .select()
        .from(passwordResetTokens)
        .where(
          and(
            eq(passwordResetTokens.tokenHash, tokenHash),
            gt(passwordResetTokens.expiresAt, now),
            isNull(passwordResetTokens.usedAt)
          )
        )
        .limit(1);

      if (!tokenRow) {
        res.status(400).json({ error: 'This password reset link is invalid or has expired.' });
        return;
      }

      const newHash = await hashPassword(parsed.data.newPassword);
      await db
        .update(users)
        .set({ passwordHash: newHash, updatedAt: new Date() })
        .where(eq(users.id, tokenRow.userId));

      await db
        .update(passwordResetTokens)
        .set({ usedAt: new Date() })
        .where(eq(passwordResetTokens.id, tokenRow.id));

      // Revoke all active sessions after password change
      await destroyAllUserSessions(tokenRow.userId);
      clearSessionCookie(req, res);

      res.json({ ok: true, message: 'Password updated successfully. Please sign in again.' });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- PUBLIC READS ----------------
  app.get('/api/public/settings', async (_req, res, next) => {
    try {
      if (!isDatabaseConfigured) {
        res.json({ settings: null });
        return;
      }
      const db = requireDb();
      const [row] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.id, 'site'))
        .limit(1);
      res.json({ settings: row ?? null });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/public/catalog/:table', async (req, res, next) => {
    try {
      if (!isDatabaseConfigured) {
        res.json({ items: [] });
        return;
      }
      const db = requireDb();
      const tableKey = String(req.params.table);
      const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);

      switch (tableKey) {
        case 'services': {
          const rows = await db
            .select()
            .from(services)
            .where(eq(services.published, true))
            .orderBy(asc(services.sortOrder))
            .limit(limit);
          res.json({
            items: rows.map((r) => ({ ...r, order: r.sortOrder })),
          });
          return;
        }
        case 'recruitment_categories': {
          const rows = await db
            .select()
            .from(recruitmentCategories)
            .where(eq(recruitmentCategories.published, true))
            .limit(limit);
          res.json({
            items: rows.map((r) => ({ ...r, id: r.slug })),
          });
          return;
        }
        case 'doctors': {
          const rows = await db
            .select()
            .from(doctors)
            .where(and(eq(doctors.published, true), eq(doctors.verified, true)))
            .limit(limit);
          res.json({ items: rows });
          return;
        }
        case 'medical_camps': {
          const rows = await db
            .select()
            .from(medicalCamps)
            .where(eq(medicalCamps.published, true))
            .orderBy(desc(medicalCamps.campDate))
            .limit(limit);
          res.json({ items: rows });
          return;
        }
        case 'gallery': {
          const rows = await db
            .select()
            .from(gallery)
            .where(eq(gallery.published, true))
            .limit(limit);
          res.json({ items: rows });
          return;
        }
        case 'videos': {
          const rows = await db
            .select()
            .from(videos)
            .where(eq(videos.published, true))
            .limit(limit);
          res.json({ items: rows });
          return;
        }
        case 'instagram_posts': {
          const rows = await db
            .select()
            .from(instagramPosts)
            .where(eq(instagramPosts.published, true))
            .limit(limit);
          res.json({ items: rows });
          return;
        }
        case 'testimonials': {
          const rows = await db
            .select()
            .from(testimonials)
            .where(
              and(
                eq(testimonials.published, true),
                eq(testimonials.verified, true),
                eq(testimonials.consentObtained, true)
              )
            )
            .limit(limit);
          res.json({ items: rows });
          return;
        }
        case 'faqs': {
          const rows = await db
            .select()
            .from(faqs)
            .where(eq(faqs.published, true))
            .orderBy(asc(faqs.sortOrder))
            .limit(limit);
          res.json({
            items: rows.map((r) => ({ ...r, order: r.sortOrder })),
          });
          return;
        }
        default:
          res.status(404).json({ error: 'Unknown catalog table.' });
      }
    } catch (err) {
      next(err);
    }
  });

  // ---------------- PUBLIC SUBMISSIONS ----------------
  app.post('/api/public/appointments', publicFormLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = appointmentCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid appointment data.' });
        return;
      }

      const [inserted] = await db
        .insert(appointments)
        .values({
          referenceNumber: parsed.data.referenceNumber,
          patientName: parsed.data.fullName,
          phone: parsed.data.mobileNumber,
          email: parsed.data.email,
          age: parsed.data.age,
          gender: parsed.data.gender,
          city: parsed.data.city,
          recruitmentCategory: parsed.data.recruitmentCategory,
          service: parsed.data.serviceRequired,
          appointmentDate: parsed.data.preferredDate,
          appointmentTime: parsed.data.preferredTime,
          message: parsed.data.message,
          status: 'Pending',
          adminNotes: '',
        })
        .returning({ id: appointments.id, referenceNumber: appointments.referenceNumber });

      res.status(201).json(inserted);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/public/contact-messages', publicFormLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = contactCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid enquiry data.' });
        return;
      }

      const [inserted] = await db
        .insert(contactMessages)
        .values({
          name: parsed.data.fullName,
          phone: parsed.data.mobileNumber,
          email: parsed.data.email,
          subject: parsed.data.subject,
          message: parsed.data.message,
          status: 'New',
        })
        .returning({ id: contactMessages.id });

      res.status(201).json(inserted);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/public/camp-registrations', publicFormLimiter, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = campRegCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
        return;
      }

      const [inserted] = await db
        .insert(campRegistrations)
        .values({
          campId: parsed.data.campId,
          campTitle: parsed.data.campTitle,
          fullName: parsed.data.fullName,
          mobileNumber: parsed.data.mobileNumber,
          city: parsed.data.city,
          recruitmentInterest: parsed.data.recruitmentInterest,
        })
        .returning({ id: campRegistrations.id });

      res.status(201).json(inserted);
    } catch (err) {
      next(err);
    }
  });

  // ---------------- ADMIN-ONLY ROUTES ----------------
  app.get('/api/admin/users', requireAuth, requireAdmin, async (_req, res, next) => {
    try {
      const db = requireDb();
      const rows = await db
        .select({
          id: users.id,
          fullName: users.fullName,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt));
      res.json({ items: rows });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const idCheck = UUID_SCHEMA.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({ error: 'Invalid administrator ID.' });
        return;
      }
      const parsed = updateAdminStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status update.' });
        return;
      }
      if (idCheck.data === req.authUser!.id && !parsed.data.isActive) {
        res.status(400).json({ error: 'You cannot deactivate your own administrator account.' });
        return;
      }

      const db = requireDb();
      const [updated] = await db
        .update(users)
        .set({ isActive: parsed.data.isActive, updatedAt: new Date() })
        .where(eq(users.id, idCheck.data))
        .returning({
          id: users.id,
          fullName: users.fullName,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        });

      if (!updated) {
        res.status(404).json({ error: 'Administrator account not found.' });
        return;
      }
      if (!parsed.data.isActive) {
        await destroyAllUserSessions(updated.id);
      }
      res.json({ item: updated });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/admin/invitations', requireAuth, requireAdmin, async (_req, res, next) => {
    try {
      const db = requireDb();
      const now = Date.now();
      const rows = await db
        .select({
          id: adminInvitations.id,
          email: adminInvitations.email,
          invitedBy: adminInvitations.invitedBy,
          expiresAt: adminInvitations.expiresAt,
          usedAt: adminInvitations.usedAt,
          revokedAt: adminInvitations.revokedAt,
          createdAt: adminInvitations.createdAt,
        })
        .from(adminInvitations)
        .orderBy(desc(adminInvitations.createdAt))
        .limit(100);

      const items = rows.map((row) => {
        let status: 'Pending' | 'Used' | 'Expired' | 'Revoked' = 'Pending';
        if (row.usedAt) status = 'Used';
        else if (row.revokedAt) status = 'Revoked';
        else if (new Date(row.expiresAt).getTime() <= now) status = 'Expired';
        return { ...row, status };
      });
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/invitations', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = createInviteSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid invitation input.' });
        return;
      }

      const emailNormalized = parsed.data.email.toLowerCase();
      const [existingAdmin] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, emailNormalized))
        .limit(1);

      if (existingAdmin) {
        res.status(409).json({ error: 'An administrator account already exists for this email.' });
        return;
      }

      // Revoke any earlier pending invitation for the same email
      await db
        .update(adminInvitations)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(adminInvitations.email, emailNormalized),
            isNull(adminInvitations.usedAt),
            isNull(adminInvitations.revokedAt)
          )
        );

      const rawToken = generateOpaqueToken();
      const expiresAt = new Date(Date.now() + parsed.data.expiresInHours * 60 * 60 * 1000);

      const [created] = await db
        .insert(adminInvitations)
        .values({
          email: emailNormalized,
          tokenHash: hashToken(rawToken),
          invitedBy: req.authUser!.id,
          expiresAt,
        })
        .returning({
          id: adminInvitations.id,
          email: adminInvitations.email,
          invitedBy: adminInvitations.invitedBy,
          expiresAt: adminInvitations.expiresAt,
          usedAt: adminInvitations.usedAt,
          revokedAt: adminInvitations.revokedAt,
          createdAt: adminInvitations.createdAt,
        });

      // Return raw token & invite path ONLY once on creation so the authenticated admin can share it securely
      res.status(201).json({
        invitation: { ...created, status: 'Pending' as const },
        token: rawToken,
        invitePath: `/admin/register?invite=${encodeURIComponent(rawToken)}`,
      });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/admin/invitations/:id', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const idCheck = UUID_SCHEMA.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({ error: 'Invalid invitation ID.' });
        return;
      }
      const db = requireDb();
      const [updated] = await db
        .update(adminInvitations)
        .set({ revokedAt: new Date() })
        .where(and(eq(adminInvitations.id, idCheck.data), isNull(adminInvitations.usedAt)))
        .returning({ id: adminInvitations.id });

      if (!updated) {
        res.status(404).json({ error: 'Pending invitation not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/appointments/:id', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const idCheck = UUID_SCHEMA.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({ error: 'Invalid appointment ID.' });
        return;
      }
      const parsed = appointmentStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status.' });
        return;
      }
      const db = requireDb();
      const [updated] = await db
        .update(appointments)
        .set({
          status: parsed.data.status,
          ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes } : {}),
          updatedAt: new Date(),
        })
        .where(eq(appointments.id, idCheck.data))
        .returning();

      if (!updated) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }
      res.json({ item: serializeAppointment(updated) });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const idCheck = UUID_SCHEMA.safeParse(req.params.id);
      if (!idCheck.success) {
        res.status(400).json({ error: 'Invalid enquiry ID.' });
        return;
      }
      const parsed = enquiryStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status.' });
        return;
      }
      const db = requireDb();
      const [updated] = await db
        .update(contactMessages)
        .set({ status: parsed.data.status })
        .where(eq(contactMessages.id, idCheck.data))
        .returning();
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ item: serializeEnquiry(updated) });
    } catch (err) {
      next(err);
    }
  });

  // Admin CMS Reads
  app.get('/api/admin/collection/:table', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const tableKey = String(req.params.table);
      switch (tableKey) {
        case 'appointments': {
          const rows = await db
            .select()
            .from(appointments)
            .orderBy(desc(appointments.createdAt))
            .limit(200);
          res.json({ items: rows.map(serializeAppointment) });
          return;
        }
        case 'enquiries':
        case 'contact_messages': {
          const rows = await db
            .select()
            .from(contactMessages)
            .orderBy(desc(contactMessages.createdAt))
            .limit(200);
          res.json({ items: rows.map(serializeEnquiry) });
          return;
        }
        case 'camp_registrations':
          res.json({
            items: await db
              .select()
              .from(campRegistrations)
              .orderBy(desc(campRegistrations.createdAt))
              .limit(200),
          });
          return;
        case 'services': {
          const rows = await db.select().from(services).orderBy(asc(services.sortOrder)).limit(100);
          res.json({ items: rows.map((r) => ({ ...r, order: r.sortOrder })) });
          return;
        }
        case 'recruitment_categories': {
          const rows = await db.select().from(recruitmentCategories).limit(40);
          res.json({ items: rows.map((r) => ({ ...r, id: r.slug })) });
          return;
        }
        case 'doctors':
          res.json({ items: await db.select().from(doctors).limit(80) });
          return;
        case 'medical_camps':
          res.json({
            items: await db.select().from(medicalCamps).orderBy(desc(medicalCamps.campDate)).limit(80),
          });
          return;
        case 'gallery':
          res.json({ items: await db.select().from(gallery).limit(100) });
          return;
        case 'videos':
          res.json({ items: await db.select().from(videos).limit(80) });
          return;
        case 'instagram_posts':
          res.json({ items: await db.select().from(instagramPosts).limit(80) });
          return;
        case 'testimonials':
          res.json({ items: await db.select().from(testimonials).limit(80) });
          return;
        case 'faqs': {
          const rows = await db.select().from(faqs).orderBy(asc(faqs.sortOrder)).limit(80);
          res.json({ items: rows.map((r) => ({ ...r, order: r.sortOrder })) });
          return;
        }
        default:
          res.status(404).json({ error: 'Unknown collection.' });
      }
    } catch (err) {
      next(err);
    }
  });

  // Admin Site Settings
  app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const parsed = settingsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' });
        return;
      }
      await db
        .insert(siteSettings)
        .values({ id: 'site', ...parsed.data, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.id,
          set: { ...parsed.data, updatedAt: new Date() },
        });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  // Admin CMS Upserts & Deletes
  app.post('/api/admin/services', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          id: z.string().trim().max(80).optional(),
          title: z.string().trim().min(2).max(120),
          category: z.enum(['pre-medical', 'examination', 'treatment']),
          description: z.string().trim().min(5).max(600),
          iconName: z.string().trim().max(60).optional().default('Stethoscope'),
          availabilityNote: z.string().trim().max(240).optional().default(''),
          order: z.coerce.number().int().optional().default(0),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid service.' });
        return;
      }
      const id = body.data.id || makeSlugId('svc');
      await db
        .insert(services)
        .values({
          id,
          title: body.data.title,
          category: body.data.category,
          description: body.data.description,
          iconName: body.data.iconName,
          availabilityNote: body.data.availabilityNote,
          sortOrder: body.data.order,
          published: body.data.published,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: services.id,
          set: {
            title: body.data.title,
            category: body.data.category,
            description: body.data.description,
            iconName: body.data.iconName,
            availabilityNote: body.data.availabilityNote,
            sortOrder: body.data.order,
            published: body.data.published,
            updatedAt: new Date(),
          },
        });
      res.status(201).json({ id });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/recruitment', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          slug: z.string().trim().regex(/^[a-z0-9-]+$/),
          name: z.string().trim().min(2).max(80),
          summary: z.string().trim().max(800).optional().default(''),
          checkupNotes: z.string().trim().max(2500).optional().default(''),
          officialNotificationUrl: SAFE_HTTP_URL.optional().default(''),
          lastVerifiedDate: z.string().trim().max(40).optional().default(''),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid recruitment guide.' });
        return;
      }
      await db
        .insert(recruitmentCategories)
        .values({ ...body.data, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: recruitmentCategories.slug,
          set: { ...body.data, updatedAt: new Date() },
        });
      res.status(201).json({ id: body.data.slug });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/doctors', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          name: z.string().trim().min(2).max(120),
          qualification: z.string().trim().min(2).max(180),
          specialization: z.string().trim().min(2).max(140),
          designation: z.string().trim().min(2).max(120),
          registrationNote: z.string().trim().max(120).optional().default(''),
          bio: z.string().trim().max(1000).optional().default(''),
          photoUrl: SAFE_HTTP_URL.optional().default(''),
          verified: z.boolean().optional().default(false),
          published: z.boolean().optional().default(false),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid doctor profile.' });
        return;
      }
      const [row] = await db
        .insert(doctors)
        .values({ ...body.data, updatedAt: new Date() })
        .returning({ id: doctors.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/camps', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          title: z.string().trim().min(3).max(140),
          location: z.string().trim().min(3).max(200),
          campDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
          timeRange: z.string().trim().max(80).optional().default(''),
          description: z.string().trim().max(1200).optional().default(''),
          registrationInfo: z.string().trim().max(400).optional().default(''),
          imageUrl: SAFE_HTTP_URL.optional().default(''),
          videoUrl: SAFE_HTTP_URL.optional().default(''),
          isUpcoming: z.boolean().optional().default(true),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid camp details.' });
        return;
      }
      const [row] = await db
        .insert(medicalCamps)
        .values({ ...body.data, updatedAt: new Date() })
        .returning({ id: medicalCamps.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/gallery', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          title: z.string().trim().min(2).max(120),
          category: z.string().trim().min(2).max(60),
          imageUrl: SAFE_HTTP_URL,
          caption: z.string().trim().max(400).optional().default(''),
          isRepresentative: z.boolean().optional().default(false),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid gallery item.' });
        return;
      }
      const [row] = await db
        .insert(gallery)
        .values({ ...body.data, updatedAt: new Date() })
        .returning({ id: gallery.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/videos', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          title: z.string().trim().min(3).max(160),
          youtubeUrl: SAFE_HTTP_URL,
          youtubeId: z.string().trim().regex(/^[a-zA-Z0-9_-]{6,24}$/),
          category: z.string().trim().max(60).optional().default('Guidance'),
          description: z.string().trim().max(600).optional().default(''),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid video entry.' });
        return;
      }
      const [row] = await db
        .insert(videos)
        .values({ ...body.data, updatedAt: new Date() })
        .returning({ id: videos.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/instagram', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          caption: z.string().trim().max(600).optional().default(''),
          imageUrl: SAFE_HTTP_URL,
          postUrl: SAFE_HTTP_URL.optional().default(''),
          category: z.string().trim().max(60).optional().default('Awareness'),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid Instagram post.' });
        return;
      }
      const [row] = await db
        .insert(instagramPosts)
        .values({ ...body.data, updatedAt: new Date() })
        .returning({ id: instagramPosts.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          authorName: z.string().trim().min(2).max(100),
          category: z.string().trim().max(60).optional().default(''),
          quote: z.string().trim().min(10).max(800),
          photoUrl: SAFE_HTTP_URL.optional().default(''),
          rating: z.coerce.number().int().min(1).max(5).optional().default(5),
          consentObtained: z.boolean().optional().default(false),
          verified: z.boolean().optional().default(false),
          isSample: z.boolean().optional().default(false),
          published: z.boolean().optional().default(false),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid testimonial.' });
        return;
      }
      const [row] = await db
        .insert(testimonials)
        .values({ ...body.data, updatedAt: new Date() })
        .returning({ id: testimonials.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/faqs', requireAuth, requireAdmin, async (req, res, next) => {
    try {
      const db = requireDb();
      const body = z
        .object({
          question: z.string().trim().min(5).max(220),
          answer: z.string().trim().min(10).max(1500),
          order: z.coerce.number().int().optional().default(0),
          published: z.boolean().optional().default(true),
        })
        .safeParse(req.body);
      if (!body.success) {
        res.status(400).json({ error: body.error.issues[0]?.message || 'Invalid FAQ.' });
        return;
      }
      const [row] = await db
        .insert(faqs)
        .values({
          question: body.data.question,
          answer: body.data.answer,
          sortOrder: body.data.order,
          published: body.data.published,
          updatedAt: new Date(),
        })
        .returning({ id: faqs.id });
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  app.delete(
    '/api/admin/collection/:table/:id',
    requireAuth,
    requireAdmin,
    async (req, res, next) => {
      try {
        const db = requireDb();
        const tableKey = String(req.params.table);
        const rawId = String(req.params.id);

        switch (tableKey) {
          case 'appointments':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(appointments).where(eq(appointments.id, rawId));
            break;
          case 'enquiries':
          case 'contact_messages':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(contactMessages).where(eq(contactMessages.id, rawId));
            break;
          case 'camp_registrations':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(campRegistrations).where(eq(campRegistrations.id, rawId));
            break;
          case 'services':
            await db.delete(services).where(eq(services.id, rawId));
            break;
          case 'recruitment_categories':
            await db.delete(recruitmentCategories).where(eq(recruitmentCategories.slug, rawId));
            break;
          case 'doctors':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(doctors).where(eq(doctors.id, rawId));
            break;
          case 'medical_camps':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(medicalCamps).where(eq(medicalCamps.id, rawId));
            break;
          case 'gallery':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(gallery).where(eq(gallery.id, rawId));
            break;
          case 'videos':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(videos).where(eq(videos.id, rawId));
            break;
          case 'instagram_posts':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(instagramPosts).where(eq(instagramPosts.id, rawId));
            break;
          case 'testimonials':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(testimonials).where(eq(testimonials.id, rawId));
            break;
          case 'faqs':
            if (!UUID_SCHEMA.safeParse(rawId).success) {
              res.status(400).json({ error: 'Invalid ID.' });
              return;
            }
            await db.delete(faqs).where(eq(faqs.id, rawId));
            break;
          default:
            res.status(404).json({ error: 'Unknown collection.' });
            return;
        }
        res.json({ ok: true });
      } catch (err) {
        next(err);
      }
    }
  );

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized API error handler
  app.use('/api', handleApiError);

  // ---------------- FRONTEND (Vite Middleware in Dev, Static dist in Prod) ----------------
  const entryPath = process.argv[1] || '';
  const runningBuiltBundle =
    entryPath.endsWith('dist/server.mjs') || entryPath.endsWith('dist\\server.mjs');
  const isProd = process.env.NODE_ENV === 'production' || runningBuiltBundle;
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    console.error(`[Server] Production build directory missing at ${distDir}. Run "bun run build" first.`);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Solanki Hospital server listening on http://0.0.0.0:${PORT}`);
    if (isDatabaseConfigured) {
      void ensureDatabaseSchema();
    }
  });
}

void createApp();
