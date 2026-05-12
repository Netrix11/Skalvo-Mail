ALTER TABLE "workspaces" ADD COLUMN IF NOT EXISTS "operator_profile_id" uuid;
ALTER TABLE "workspaces" ADD COLUMN IF NOT EXISTS "reply_to_emails" text[];
ALTER TABLE "workspaces" ADD COLUMN IF NOT EXISTS "website_url" text;
ALTER TABLE "workspaces" ADD COLUMN IF NOT EXISTS "unsubscribe_footer" text;
ALTER TABLE "workspaces" ADD COLUMN IF NOT EXISTS "brand_defaults" jsonb;

UPDATE "workspace_memberships"
SET "role" = 'owner_creator'
WHERE "role" = 'owner';

CREATE TABLE IF NOT EXISTS "contact_segments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "description" text,
  "filter_rules" jsonb NOT NULL,
  "created_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "created_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null;
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "updated_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null;
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "category" text DEFAULT 'custom' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "updated_at" timestamp DEFAULT now() NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp;

CREATE TABLE IF NOT EXISTS "campaign_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "campaign_id" uuid NOT NULL REFERENCES "campaigns"("id") ON DELETE cascade,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "actor_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "event_type" text NOT NULL,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "send_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "campaign_id" uuid REFERENCES "campaigns"("id") ON DELETE set null,
  "provider" text DEFAULT 'mock' NOT NULL,
  "status" text DEFAULT 'queued' NOT NULL,
  "recipient_email" text NOT NULL,
  "provider_message_id" text,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "automation_run_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "flow_id" uuid NOT NULL REFERENCES "automation_flows"("id") ON DELETE cascade,
  "enrollment_id" uuid REFERENCES "automation_enrollments"("id") ON DELETE set null,
  "step_id" uuid REFERENCES "automation_steps"("id") ON DELETE set null,
  "status" text DEFAULT 'processed' NOT NULL,
  "message" text,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "website_forms" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "public_key" text NOT NULL UNIQUE,
  "source_label" text DEFAULT 'website_form' NOT NULL,
  "default_tags" text[],
  "success_message" text DEFAULT 'Thanks. You are on the list.' NOT NULL,
  "status" text DEFAULT 'active' NOT NULL,
  "created_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "website_api_keys" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "key_prefix" text NOT NULL,
  "token_hash" text NOT NULL UNIQUE,
  "status" text DEFAULT 'active' NOT NULL,
  "last_used_at" timestamp,
  "created_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "mock_provider_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "provider" text NOT NULL,
  "event_type" text NOT NULL,
  "status" text DEFAULT 'success' NOT NULL,
  "payload" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "activity_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "actor_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL
);
