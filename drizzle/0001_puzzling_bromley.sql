ALTER TABLE "profiles" DROP CONSTRAINT "profiles_email_unique";--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "auth_provider" text DEFAULT 'standalone' NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "supabase_auth_user_id" uuid;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "whop_user_id" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "avatar_url" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_supabase_auth_user_id_unique" UNIQUE("supabase_auth_user_id");--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_whop_user_id_unique" UNIQUE("whop_user_id");