ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "group_name" text;
ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "variables" jsonb;

ALTER TABLE "email_templates" ADD COLUMN IF NOT EXISTS "layout_html" text DEFAULT '' NOT NULL;
ALTER TABLE "email_templates" ADD COLUMN IF NOT EXISTS "writing_instructions" text;
ALTER TABLE "email_templates" ADD COLUMN IF NOT EXISTS "brand_notes" text;

ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "send_mode" text DEFAULT 'manual' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "target_audience_group_ids" uuid[];
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "target_group_names" text[];
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "automation_flow_ids" uuid[];
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "manual_send_locked" boolean DEFAULT false NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "jaby_draft_meta" jsonb;

CREATE TABLE IF NOT EXISTS "audience_groups" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "source_type" text DEFAULT 'manual' NOT NULL,
  "description" text,
  "variable_schema" jsonb,
  "status" text DEFAULT 'active' NOT NULL,
  "created_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "contact_variables" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "group_id" uuid REFERENCES "audience_groups"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "placeholder_key" text NOT NULL,
  "data_type" text DEFAULT 'text' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "website_connections" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "group_id" uuid REFERENCES "audience_groups"("id") ON DELETE set null,
  "name" text NOT NULL,
  "connection_type" text DEFAULT 'api' NOT NULL,
  "public_key" text NOT NULL,
  "token_hash" text,
  "variable_schema" jsonb,
  "website_description" text,
  "setup_instructions" text,
  "status" text DEFAULT 'active' NOT NULL,
  "created_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "workspace_invites" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "email" text NOT NULL,
  "role" text DEFAULT 'admin' NOT NULL,
  "token_hash" text NOT NULL,
  "status" text DEFAULT 'pending' NOT NULL,
  "invited_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "accepted_by_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  "expires_at" timestamp,
  "responded_at" timestamp
);

CREATE TABLE IF NOT EXISTS "workspace_notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "recipient_profile_id" uuid REFERENCES "profiles"("id") ON DELETE cascade,
  "actor_profile_id" uuid REFERENCES "profiles"("id") ON DELETE set null,
  "type" text NOT NULL,
  "title" text NOT NULL,
  "body" text,
  "status" text DEFAULT 'unread' NOT NULL,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "read_at" timestamp
);

CREATE TABLE IF NOT EXISTS "resend_configs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "api_key_encrypted" text,
  "key_preview" text,
  "domain" text,
  "from_email" text,
  "status" text DEFAULT 'not_connected' NOT NULL,
  "health_message" text,
  "last_checked_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "manual_outreach_messages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "campaign_id" uuid REFERENCES "campaigns"("id") ON DELETE set null,
  "contact_id" uuid REFERENCES "contacts"("id") ON DELETE set null,
  "recipient_email" text NOT NULL,
  "subject" text NOT NULL,
  "html_body" text NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "sent_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "audience_groups_workspace_idx" ON "audience_groups" ("workspace_id");
CREATE INDEX IF NOT EXISTS "contact_variables_workspace_idx" ON "contact_variables" ("workspace_id");
CREATE INDEX IF NOT EXISTS "website_connections_workspace_idx" ON "website_connections" ("workspace_id");
CREATE UNIQUE INDEX IF NOT EXISTS "website_connections_public_key_idx" ON "website_connections" ("public_key");
CREATE INDEX IF NOT EXISTS "workspace_invites_workspace_idx" ON "workspace_invites" ("workspace_id");
CREATE UNIQUE INDEX IF NOT EXISTS "workspace_invites_token_hash_idx" ON "workspace_invites" ("token_hash");
CREATE INDEX IF NOT EXISTS "workspace_notifications_workspace_idx" ON "workspace_notifications" ("workspace_id");
CREATE UNIQUE INDEX IF NOT EXISTS "resend_configs_workspace_idx" ON "resend_configs" ("workspace_id");
CREATE INDEX IF NOT EXISTS "manual_outreach_messages_workspace_idx" ON "manual_outreach_messages" ("workspace_id");
