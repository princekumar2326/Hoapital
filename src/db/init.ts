import { sqlClient } from './index.ts';

const SCHEMA_STATEMENTS: readonly string[] = [
  // 1. USERS (server-side scrypt password hashes only; admin-only)
  `create table if not exists public.users (
    id uuid primary key default gen_random_uuid(),
    full_name text not null check (char_length(full_name) between 2 and 120),
    email text not null unique check (char_length(email) between 5 and 200),
    password_hash text not null,
    role text not null default 'admin' check (role = 'admin'),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  `create index if not exists idx_users_role on public.users (role)`,
  `create index if not exists idx_users_is_active on public.users (is_active)`,

  // 2. SESSIONS (SHA-256 hash of opaque HTTP-only cookie tokens)
  `create table if not exists public.sessions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users (id) on delete cascade,
    token_hash text not null unique,
    remember_me boolean not null default false,
    expires_at timestamptz not null,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists idx_sessions_user_id on public.sessions (user_id)`,
  `create index if not exists idx_sessions_expires_at on public.sessions (expires_at)`,

  // 3. PASSWORD RESET TOKENS (SHA-256 hashed, single-use, 30-min TTL)
  `create table if not exists public.password_reset_tokens (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users (id) on delete cascade,
    token_hash text not null unique,
    expires_at timestamptz not null,
    used_at timestamptz,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists idx_pwd_reset_user_id on public.password_reset_tokens (user_id)`,

  // 3B. ADMIN INVITATIONS (SHA-256 hashed, single-use, issued by authenticated admins)
  `create table if not exists public.admin_invitations (
    id uuid primary key default gen_random_uuid(),
    email text not null check (char_length(email) between 5 and 200),
    token_hash text not null unique,
    invited_by uuid references public.users (id) on delete set null,
    expires_at timestamptz not null,
    used_at timestamptz,
    revoked_at timestamptz,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists idx_admin_invites_email on public.admin_invitations (email)`,
  `create index if not exists idx_admin_invites_expires on public.admin_invitations (expires_at)`,

  // 4. APPOINTMENTS
  `create table if not exists public.appointments (
    id uuid primary key default gen_random_uuid(),
    reference_number text not null unique check (reference_number ~ '^SH-[A-Z0-9\\-]+$'),
    patient_name text not null check (char_length(patient_name) between 2 and 120),
    phone text not null check (phone ~ '^[0-9+\\-\\s]{10,15}$'),
    email text not null default '' check (char_length(email) <= 160),
    age integer not null default 0 check (age between 0 and 110),
    gender text not null default 'Prefer not to say',
    city text not null default '',
    recruitment_category text not null default 'Other',
    service text not null check (char_length(service) between 2 and 120),
    appointment_date date not null,
    appointment_time text not null check (char_length(appointment_time) between 3 and 30),
    message text not null default '' check (char_length(message) <= 1000),
    status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
    admin_notes text not null default '' check (char_length(admin_notes) <= 500),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  `create index if not exists idx_appointments_status on public.appointments (status)`,
  `create index if not exists idx_appointments_date on public.appointments (appointment_date)`,
  `create index if not exists idx_appointments_created on public.appointments (created_at desc)`,

  // 5. CONTACT MESSAGES
  `create table if not exists public.contact_messages (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) between 2 and 120),
    phone text not null check (phone ~ '^[0-9+\\-\\s]{10,15}$'),
    email text not null default '' check (char_length(email) <= 160),
    subject text not null check (char_length(subject) between 2 and 140),
    message text not null check (char_length(message) between 5 and 1200),
    status text not null default 'New' check (status in ('New', 'Reviewed', 'Resolved')),
    created_at timestamptz not null default now()
  )`,
  `create index if not exists idx_contact_messages_created on public.contact_messages (created_at desc)`,

  // 6. HOSPITAL CMS & PUBLIC CATALOG TABLES
  `create table if not exists public.services (
    id text primary key,
    title text not null,
    category text not null check (category in ('pre-medical', 'examination', 'treatment')),
    description text not null,
    icon_name text not null default 'Stethoscope',
    availability_note text not null default '',
    sort_order integer not null default 0,
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.recruitment_categories (
    slug text primary key check (slug ~ '^[a-z0-9\\-]+$'),
    name text not null,
    summary text not null default '',
    checkup_notes text not null default '',
    official_notification_url text not null default '',
    last_verified_date text not null default '',
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.doctors (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    qualification text not null,
    specialization text not null,
    designation text not null,
    registration_note text not null default '',
    bio text not null default '',
    photo_url text not null default '',
    verified boolean not null default false,
    published boolean not null default false,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.medical_camps (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    location text not null,
    camp_date date not null,
    time_range text not null default '',
    description text not null default '',
    registration_info text not null default '',
    image_url text not null default '',
    video_url text not null default '',
    is_upcoming boolean not null default true,
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.camp_registrations (
    id uuid primary key default gen_random_uuid(),
    camp_id uuid not null references public.medical_camps (id) on delete cascade,
    camp_title text not null default '',
    full_name text not null,
    mobile_number text not null check (mobile_number ~ '^[0-9+\\-\\s]{10,15}$'),
    city text not null default '',
    recruitment_interest text not null default '',
    created_at timestamptz not null default now()
  )`,
  `create index if not exists idx_camp_registrations_camp_id on public.camp_registrations (camp_id)`,
  `create table if not exists public.gallery (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    category text not null,
    image_url text not null,
    caption text not null default '',
    is_representative boolean not null default false,
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.videos (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    youtube_url text not null,
    youtube_id text not null,
    category text not null default 'Guidance',
    description text not null default '',
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.instagram_posts (
    id uuid primary key default gen_random_uuid(),
    caption text not null default '',
    image_url text not null,
    post_url text not null default '',
    category text not null default 'Awareness',
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.testimonials (
    id uuid primary key default gen_random_uuid(),
    author_name text not null,
    category text not null default '',
    quote text not null,
    photo_url text not null default '',
    rating integer not null default 5 check (rating between 1 and 5),
    consent_obtained boolean not null default false,
    verified boolean not null default false,
    is_sample boolean not null default false,
    published boolean not null default false,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.faqs (
    id uuid primary key default gen_random_uuid(),
    question text not null,
    answer text not null,
    sort_order integer not null default 0,
    published boolean not null default true,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.site_settings (
    id text primary key check (id = 'site'),
    hospital_name text not null default 'Solanki Hospital & Pre Medical Center',
    tagline text not null default 'Your Dream, Our Responsibility',
    phone text not null default '8104080258',
    whatsapp text not null default '918104080258',
    email text not null default '',
    address text not null default 'Kakua, Gwalior Road, Rohta, Agra, Uttar Pradesh, India',
    opening_hours text not null default 'Confirm clinic hours with reception by calling 8104080258',
    instagram_url text not null default 'https://www.instagram.com/solanki_pre_medical_hospital/',
    youtube_url text not null default 'https://www.youtube.com/@MahipalSingh-mk4br',
    instagram_followers_text text not null default '4,137+',
    youtube_subscribers_text text not null default '15.9K+',
    youtube_videos_text text not null default '866+',
    google_maps_embed_url text not null default '',
    google_maps_directions_url text not null default '',
    updated_at timestamptz not null default now()
  )`,
];

let initPromise: Promise<boolean> | null = null;
let schemaReady = false;

export function isSchemaReady(): boolean {
  return schemaReady;
}

export async function ensureDatabaseSchema(): Promise<boolean> {
  if (!sqlClient) return false;
  if (schemaReady) return true;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      for (const statement of SCHEMA_STATEMENTS) {
        await sqlClient.query(statement);
      }
      schemaReady = true;
      console.log('[DB] Neon PostgreSQL schema verified and ready.');
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('[DB] Failed to initialize schema:', message);
      return false;
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}
