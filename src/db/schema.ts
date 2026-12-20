import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// 1. USERS (Core auth accounts; password_hash uses scrypt$<salt>$<hash>)
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull().default('admin'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_users_role').on(table.role),
    index('idx_users_is_active').on(table.isActive),
    check('chk_users_role', sql`${table.role} = 'admin'`),
  ]
);

// 2. SESSIONS (Stores SHA-256 hash of opaque HTTP-only cookie tokens)
export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    rememberMe: boolean('remember_me').notNull().default(false),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_sessions_user_id').on(table.userId),
    index('idx_sessions_expires_at').on(table.expiresAt),
  ]
);

// 3. PASSWORD RESET TOKENS (SHA-256 hashed, single-use, 30-min TTL)
export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_pwd_reset_user_id').on(table.userId)]
);

// 3B. ADMIN INVITATIONS (SHA-256 hashed single-use invite tokens issued by authenticated admins)
export const adminInvitations = pgTable(
  'admin_invitations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    invitedBy: uuid('invited_by').references(() => users.id, { onDelete: 'set null' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_admin_invites_email').on(table.email),
    index('idx_admin_invites_expires').on(table.expiresAt),
  ]
);

// 4. APPOINTMENTS
export const appointments = pgTable(
  'appointments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    patientName: text('patient_name').notNull(),
    phone: text('phone').notNull(),
    email: text('email').notNull().default(''),
    age: integer('age').notNull().default(0),
    gender: text('gender').notNull().default('Prefer not to say'),
    city: text('city').notNull().default(''),
    recruitmentCategory: text('recruitment_category').notNull().default('Other'),
    service: text('service').notNull(),
    appointmentDate: date('appointment_date').notNull(),
    appointmentTime: text('appointment_time').notNull(),
    message: text('message').notNull().default(''),
    status: text('status').notNull().default('Pending'),
    adminNotes: text('admin_notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_appointments_status').on(table.status),
    index('idx_appointments_date').on(table.appointmentDate),
    index('idx_appointments_created').on(table.createdAt),
    check(
      'chk_appointments_status',
      sql`${table.status} in ('Pending', 'Confirmed', 'Completed', 'Cancelled')`
    ),
  ]
);

// 5. CONTACT MESSAGES
export const contactMessages = pgTable(
  'contact_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    email: text('email').notNull().default(''),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    status: text('status').notNull().default('New'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_contact_messages_created').on(table.createdAt),
    check('chk_contact_status', sql`${table.status} in ('New', 'Reviewed', 'Resolved')`),
  ]
);

// 6. CMS & PUBLIC CATALOG TABLES (preserving all existing Solanki Hospital website modules)
export const services = pgTable('services', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  iconName: text('icon_name').notNull().default('Stethoscope'),
  availabilityNote: text('availability_note').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const recruitmentCategories = pgTable('recruitment_categories', {
  slug: text('slug').primaryKey(),
  name: text('name').notNull(),
  summary: text('summary').notNull().default(''),
  checkupNotes: text('checkup_notes').notNull().default(''),
  officialNotificationUrl: text('official_notification_url').notNull().default(''),
  lastVerifiedDate: text('last_verified_date').notNull().default(''),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const doctors = pgTable('doctors', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  qualification: text('qualification').notNull(),
  specialization: text('specialization').notNull(),
  designation: text('designation').notNull(),
  registrationNote: text('registration_note').notNull().default(''),
  bio: text('bio').notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  verified: boolean('verified').notNull().default(false),
  published: boolean('published').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const medicalCamps = pgTable('medical_camps', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  location: text('location').notNull(),
  campDate: date('camp_date').notNull(),
  timeRange: text('time_range').notNull().default(''),
  description: text('description').notNull().default(''),
  registrationInfo: text('registration_info').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  videoUrl: text('video_url').notNull().default(''),
  isUpcoming: boolean('is_upcoming').notNull().default(true),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const campRegistrations = pgTable(
  'camp_registrations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    campId: uuid('camp_id')
      .notNull()
      .references(() => medicalCamps.id, { onDelete: 'cascade' }),
    campTitle: text('camp_title').notNull().default(''),
    fullName: text('full_name').notNull(),
    mobileNumber: text('mobile_number').notNull(),
    city: text('city').notNull().default(''),
    recruitmentInterest: text('recruitment_interest').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_camp_registrations_camp_id').on(table.campId)]
);

export const gallery = pgTable('gallery', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  imageUrl: text('image_url').notNull(),
  caption: text('caption').notNull().default(''),
  isRepresentative: boolean('is_representative').notNull().default(false),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const videos = pgTable('videos', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  youtubeUrl: text('youtube_url').notNull(),
  youtubeId: text('youtube_id').notNull(),
  category: text('category').notNull().default('Guidance'),
  description: text('description').notNull().default(''),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const instagramPosts = pgTable('instagram_posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  caption: text('caption').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  postUrl: text('post_url').notNull().default(''),
  category: text('category').notNull().default('Awareness'),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const testimonials = pgTable('testimonials', {
  id: uuid('id').defaultRandom().primaryKey(),
  authorName: text('author_name').notNull(),
  category: text('category').notNull().default(''),
  quote: text('quote').notNull(),
  photoUrl: text('photo_url').notNull().default(''),
  rating: integer('rating').notNull().default(5),
  consentObtained: boolean('consent_obtained').notNull().default(false),
  verified: boolean('verified').notNull().default(false),
  isSample: boolean('is_sample').notNull().default(false),
  published: boolean('published').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const faqs = pgTable('faqs', {
  id: uuid('id').defaultRandom().primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey(),
  hospitalName: text('hospital_name').notNull().default('Solanki Hospital & Pre Medical Center'),
  tagline: text('tagline').notNull().default('Your Dream, Our Responsibility'),
  phone: text('phone').notNull().default('8104080258'),
  whatsapp: text('whatsapp').notNull().default('918104080258'),
  email: text('email').notNull().default(''),
  address: text('address').notNull().default('Kakua, Gwalior Road, Rohta, Agra, Uttar Pradesh, India'),
  openingHours: text('opening_hours')
    .notNull()
    .default('Confirm clinic hours with reception by calling 8104080258'),
  instagramUrl: text('instagram_url')
    .notNull()
    .default('https://www.instagram.com/solanki_pre_medical_hospital/'),
  youtubeUrl: text('youtube_url')
    .notNull()
    .default('https://www.youtube.com/@MahipalSingh-mk4br'),
  instagramFollowersText: text('instagram_followers_text').notNull().default('4,137+'),
  youtubeSubscribersText: text('youtube_subscribers_text').notNull().default('15.9K+'),
  youtubeVideosText: text('youtube_videos_text').notNull().default('866+'),
  googleMapsEmbedUrl: text('google_maps_embed_url').notNull().default(''),
  googleMapsDirectionsUrl: text('google_maps_directions_url').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
