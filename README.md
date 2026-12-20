# Solanki Hospital & Pre Medical Center — Neon PostgreSQL Setup Guide

This project runs as a full-stack **React + Express + Neon Serverless PostgreSQL (Drizzle ORM)** application with **Admin-only Email & Password authentication** (zero staff portal, zero Google/Gmail OAuth, zero public signup, zero automatic account creation, zero frontend database credentials).

## 1. Environment Variables (Backend Only)

Configure these secrets in your backend environment settings (never prefix database variables with `VITE_`):

```env
# Pooled Neon connection string (used by the running server)
DATABASE_URL="postgresql://USER:PASSWORD@YOUR_EP_POOLER.REGION.aws.neon.tech/neondb?sslmode=require"

# Direct (unpooled) Neon connection string (used when running migrations)
DATABASE_URL_UNPOOLED="postgresql://USER:PASSWORD@YOUR_EP.REGION.aws.neon.tech/neondb?sslmode=require"
```

## 2. Apply Database Migrations

Option A — Run the SQL migration directly in **Neon Console → SQL Editor**:
- Paste and execute `drizzle/0000_initial_neon_schema.sql`.

Option B — Push via Drizzle Kit CLI (uses `DATABASE_URL_UNPOOLED` if set, otherwise `DATABASE_URL`):
```bash
npm run db:push
```

### Core Tables Created
- `users` (`id`, `full_name`, `email` unique, `password_hash`, `role = 'admin'`, `is_active`, `created_at`, `updated_at`)
- `sessions` (SHA-256 hashed HTTP-only cookie tokens with expiry & revocation)
- `password_reset_tokens` (SHA-256 hashed single-use 30-min reset tokens)
- `appointments` (`id`, `reference_number`, `patient_name`, `phone`, `email`, `age`, `gender`, `city`, `recruitment_category`, `service`, `appointment_date`, `appointment_time`, `message`, `status`, `admin_notes`, `created_at`, `updated_at`)
- `contact_messages` (`id`, `name`, `phone`, `email`, `subject`, `message`, `status`, `created_at`)
- Plus hospital catalog tables: `services`, `recruitment_categories`, `doctors`, `medical_camps`, `camp_registrations`, `gallery`, `videos`, `instagram_posts`, `testimonials`, `faqs`, `site_settings`.

## 3. Initial Administrator Setup & Invitations

No hardcoded passwords or default accounts are seeded. After setting `DATABASE_URL` and starting the server (which automatically creates all tables via `CREATE TABLE IF NOT EXISTS`):

- **Option A — One-Time Web Setup**: Open `/admin/login` → click **Create Account** (`/admin/register`). While zero administrators exist in `users`, the page allows creating the very first administrator account (`POST /api/auth/register`). Once created, public initial setup locks permanently.
- **Option B — CLI Provisioning**:
  ```bash
  ADMIN_NAME="Hospital Admin" ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="YourStrongPassword123!" npm run admin:create
  ```
- **Adding Additional Administrators**: Sign in at `/admin/login` → open **Admin Accounts** in `/admin/dashboard` → generate a single-use, time-limited invitation link for the invitee's exact email address. Only the SHA-256 hash of the token is stored in Neon PostgreSQL (`admin_invitations`), and uninvited visitors are denied registration (`403 Forbidden`).

## 4. Admin Portal Routes

- `/admin/login` — Private Email & Password login with Show/Hide Password, Remember Me, Forgot Password, Reset Password token flow, and a **Create Account** link.
- `/admin/register` — Restricted registration supporting one-time initial administrator setup or a valid single-use administrator invitation.
- `/admin/dashboard` — Protected dashboard for managing appointments, contact enquiries, administrator accounts & invitations, medical services, recruitment categories, doctors, medical camps, gallery, YouTube videos, Instagram links, testimonials, FAQs, contact details, and website settings.

## 5. Password Reset

- `/api/auth/forgot-password` generates a cryptographically random token for active administrator emails, stores only its SHA-256 hash in `password_reset_tokens` (30-min expiry), and returns a non-enumerating confirmation message.
- To dispatch reset emails automatically in production, connect an SMTP or transactional email provider (e.g., Resend/Postmark) inside `/api/auth/forgot-password`.
- Submitting a valid token to `/api/auth/reset-password` updates the `scrypt` password hash, marks the token used, and revokes all active sessions for that administrator.

## 6. Security Highlights

- All database connections run exclusively on the Express backend via `@neondatabase/serverless`.
- Queries are strictly parameterized through Drizzle ORM.
- Passwords use salted `scrypt` hashing + `timingSafeEqual` verification; session and reset tokens are stored as SHA-256 hashes.
- Session cookies use `HttpOnly; Secure; SameSite=None; Partitioned` (HTTPS/iframe) with CSRF origin / `X-Requested-With` checks and rate limiting on login, reset, and public forms.
- Every `/api/admin/*` endpoint enforces server-side authentication and `role === 'admin' && isActive` verification.
