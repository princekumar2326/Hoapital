CREATE TABLE "admin_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" text NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"invited_by" uuid,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"reference_number" text NOT NULL UNIQUE,
	"patient_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"age" integer DEFAULT 0 NOT NULL,
	"gender" text DEFAULT 'Prefer not to say' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"recruitment_category" text DEFAULT 'Other' NOT NULL,
	"service" text NOT NULL,
	"appointment_date" date NOT NULL,
	"appointment_time" text NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'Pending' NOT NULL,
	"admin_notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_appointments_status" CHECK ("status" in ('Pending', 'Confirmed', 'Completed', 'Cancelled'))
);
--> statement-breakpoint
CREATE TABLE "camp_registrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"camp_id" uuid NOT NULL,
	"camp_title" text DEFAULT '' NOT NULL,
	"full_name" text NOT NULL,
	"mobile_number" text NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"recruitment_interest" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'New' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_contact_status" CHECK ("status" in ('New', 'Reviewed', 'Resolved'))
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"qualification" text NOT NULL,
	"specialization" text NOT NULL,
	"designation" text NOT NULL,
	"registration_note" text DEFAULT '' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"photo_url" text DEFAULT '' NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"title" text NOT NULL,
	"category" text NOT NULL,
	"image_url" text NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"is_representative" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "instagram_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"caption" text DEFAULT '' NOT NULL,
	"image_url" text NOT NULL,
	"post_url" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Awareness' NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "medical_camps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"title" text NOT NULL,
	"location" text NOT NULL,
	"camp_date" date NOT NULL,
	"time_range" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"registration_info" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"video_url" text DEFAULT '' NOT NULL,
	"is_upcoming" boolean DEFAULT true NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "password_reset_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recruitment_categories" (
	"slug" text PRIMARY KEY,
	"name" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"checkup_notes" text DEFAULT '' NOT NULL,
	"official_notification_url" text DEFAULT '' NOT NULL,
	"last_verified_date" text DEFAULT '' NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" text PRIMARY KEY,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"description" text NOT NULL,
	"icon_name" text DEFAULT 'Stethoscope' NOT NULL,
	"availability_note" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"remember_me" boolean DEFAULT false NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" text PRIMARY KEY,
	"hospital_name" text DEFAULT 'Solanki Hospital & Pre Medical Center' NOT NULL,
	"tagline" text DEFAULT 'Your Dream, Our Responsibility' NOT NULL,
	"phone" text DEFAULT '8104080258' NOT NULL,
	"whatsapp" text DEFAULT '918104080258' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"address" text DEFAULT 'Kakua, Gwalior Road, Rohta, Agra, Uttar Pradesh, India' NOT NULL,
	"opening_hours" text DEFAULT 'Confirm clinic hours with reception by calling 8104080258' NOT NULL,
	"instagram_url" text DEFAULT 'https://www.instagram.com/solanki_pre_medical_hospital/' NOT NULL,
	"youtube_url" text DEFAULT 'https://www.youtube.com/@MahipalSingh-mk4br' NOT NULL,
	"instagram_followers_text" text DEFAULT '4,137+' NOT NULL,
	"youtube_subscribers_text" text DEFAULT '15.9K+' NOT NULL,
	"youtube_videos_text" text DEFAULT '866+' NOT NULL,
	"google_maps_embed_url" text DEFAULT '' NOT NULL,
	"google_maps_directions_url" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"author_name" text NOT NULL,
	"category" text DEFAULT '' NOT NULL,
	"quote" text NOT NULL,
	"photo_url" text DEFAULT '' NOT NULL,
	"rating" integer DEFAULT 5 NOT NULL,
	"consent_obtained" boolean DEFAULT false NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"full_name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'admin' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_users_role" CHECK ("role" = 'admin')
);
--> statement-breakpoint
CREATE TABLE "videos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"title" text NOT NULL,
	"youtube_url" text NOT NULL,
	"youtube_id" text NOT NULL,
	"category" text DEFAULT 'Guidance' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_admin_invites_email" ON "admin_invitations" ("email");--> statement-breakpoint
CREATE INDEX "idx_admin_invites_expires" ON "admin_invitations" ("expires_at");--> statement-breakpoint
CREATE INDEX "idx_appointments_status" ON "appointments" ("status");--> statement-breakpoint
CREATE INDEX "idx_appointments_date" ON "appointments" ("appointment_date");--> statement-breakpoint
CREATE INDEX "idx_appointments_created" ON "appointments" ("created_at");--> statement-breakpoint
CREATE INDEX "idx_camp_registrations_camp_id" ON "camp_registrations" ("camp_id");--> statement-breakpoint
CREATE INDEX "idx_contact_messages_created" ON "contact_messages" ("created_at");--> statement-breakpoint
CREATE INDEX "idx_pwd_reset_user_id" ON "password_reset_tokens" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_sessions_user_id" ON "sessions" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_sessions_expires_at" ON "sessions" ("expires_at");--> statement-breakpoint
CREATE INDEX "idx_users_role" ON "users" ("role");--> statement-breakpoint
CREATE INDEX "idx_users_is_active" ON "users" ("is_active");--> statement-breakpoint
ALTER TABLE "admin_invitations" ADD CONSTRAINT "admin_invitations_invited_by_users_id_fkey" FOREIGN KEY ("invited_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "camp_registrations" ADD CONSTRAINT "camp_registrations_camp_id_medical_camps_id_fkey" FOREIGN KEY ("camp_id") REFERENCES "medical_camps"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;