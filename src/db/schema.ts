import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: ["whop", "standalone"] })
    .notNull()
    .default("standalone"),
  creatorName: text("creator_name").notNull(),
  creatorEmail: text("creator_email").notNull(), // used as reply-to
  fromName: text("from_name").notNull(),
  fromEmail: text("from_email").notNull(),
  operatorProfileId: uuid("operator_profile_id"),
  replyToEmails: text("reply_to_emails").array(),
  websiteUrl: text("website_url"),
  unsubscribeFooter: text("unsubscribe_footer"),
  brandDefaults: jsonb("brand_defaults"),
  whopCompanyId: text("whop_company_id"),
  whopAppId: text("whop_app_id"),
  whopApiKey: text("whop_api_key"), // should be encrypted in a real production app
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  authProvider: text("auth_provider", { enum: ["standalone", "whop"] })
    .notNull()
    .default("standalone"),
  supabaseAuthUserId: uuid("supabase_auth_user_id").unique(),
  whopUserId: text("whop_user_id").unique(),
  email: text("email"),
  fullName: text("full_name"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workspaceMemberships = pgTable(
  "workspace_memberships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    role: text("role", {
      enum: ["owner_creator", "owner_invited", "admin", "member", "owner"],
    })
      .notNull()
      .default("admin"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    workspaceUserIdx: uniqueIndex("workspace_membership_user_idx").on(
      table.workspaceId,
      table.userId,
    ),
  }),
);

export const workspacesRelations = relations(workspaces, ({ many }) => ({
  contacts: many(contacts),
  campaigns: many(campaigns),
  lists: many(contactLists),
  segments: many(contactSegments),
  templates: many(emailTemplates),
  automations: many(automationFlows),
  memberships: many(workspaceMemberships),
  websiteForms: many(websiteForms),
  websiteApiKeys: many(websiteApiKeys),
  activityLogs: many(activityLogs),
}));

export const profilesRelations = relations(profiles, ({ many }) => ({
  memberships: many(workspaceMemberships),
}));

export const workspaceMembershipsRelations = relations(
  workspaceMemberships,
  ({ one }) => ({
    workspace: one(workspaces, {
      fields: [workspaceMemberships.workspaceId],
      references: [workspaces.id],
    }),
    user: one(profiles, {
      fields: [workspaceMemberships.userId],
      references: [profiles.id],
    }),
  }),
);

export const contacts = pgTable(
  "contacts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    name: text("name"),
    source: text("source", {
      enum: [
        "whop_sync",
        "csv_import",
        "file",
        "form",
        "website",
        "gumroad",
        "manual",
      ],
    })
      .notNull()
      .default("manual"),
    whopUserId: text("whop_user_id"),
    whopMemberId: text("whop_member_id"),
    status: text("status", {
      enum: ["subscribed", "unsubscribed", "bounced", "complained"],
    })
      .notNull()
      .default("subscribed"),
    groupName: text("group_name"),
    tags: text("tags").array(),
    customFields: jsonb("custom_fields"),
    variables: jsonb("variables"),
    lastActivityAt: timestamp("last_activity_at"),
    subscribedAt: timestamp("subscribed_at").defaultNow().notNull(),
    unsubscribedAt: timestamp("unsubscribed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    workspaceEmailIdx: uniqueIndex("workspace_email_idx").on(
      table.workspaceId,
      table.email,
    ),
  }),
);

export const contactLists = pgTable("contact_lists", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  isDynamic: boolean("is_dynamic").default(false).notNull(),
  filterRules: jsonb("filter_rules"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactSegments = pgTable("contact_segments", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  filterRules: jsonb("filter_rules").notNull(),
  createdByProfileId: uuid("created_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const audienceGroups = pgTable("audience_groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sourceType: text("source_type", {
    enum: ["manual", "file", "website", "whop"],
  })
    .default("manual")
    .notNull(),
  description: text("description"),
  variableSchema: jsonb("variable_schema"),
  status: text("status", { enum: ["active", "paused", "archived"] })
    .default("active")
    .notNull(),
  createdByProfileId: uuid("created_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contactVariables = pgTable("contact_variables", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  groupId: uuid("group_id").references(() => audienceGroups.id, {
    onDelete: "cascade",
  }),
  name: text("name").notNull(),
  placeholderKey: text("placeholder_key").notNull(),
  dataType: text("data_type", {
    enum: ["text", "number", "date", "boolean"],
  })
    .default("text")
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const websiteConnections = pgTable("website_connections", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  groupId: uuid("group_id").references(() => audienceGroups.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  connectionType: text("connection_type", { enum: ["api", "sdk"] })
    .default("api")
    .notNull(),
  publicKey: text("public_key").notNull().unique(),
  tokenHash: text("token_hash"),
  variableSchema: jsonb("variable_schema"),
  websiteDescription: text("website_description"),
  setupInstructions: text("setup_instructions"),
  status: text("status", { enum: ["active", "paused"] })
    .default("active")
    .notNull(),
  createdByProfileId: uuid("created_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workspaceInvites = pgTable("workspace_invites", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: text("role", { enum: ["owner_invited", "admin"] })
    .default("admin")
    .notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  status: text("status", {
    enum: ["pending", "accepted", "declined", "revoked"],
  })
    .default("pending")
    .notNull(),
  invitedByProfileId: uuid("invited_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  acceptedByProfileId: uuid("accepted_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
  respondedAt: timestamp("responded_at"),
});

export const workspaceNotifications = pgTable("workspace_notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  recipientProfileId: uuid("recipient_profile_id").references(
    () => profiles.id,
    { onDelete: "cascade" },
  ),
  actorProfileId: uuid("actor_profile_id").references(() => profiles.id, {
    onDelete: "set null",
  }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  body: text("body"),
  status: text("status", { enum: ["unread", "read", "dismissed"] })
    .default("unread")
    .notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  readAt: timestamp("read_at"),
});

export const resendConfigs = pgTable("resend_configs", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" })
    .unique(),
  apiKeyEncrypted: text("api_key_encrypted"),
  keyPreview: text("key_preview"),
  domain: text("domain"),
  fromEmail: text("from_email"),
  status: text("status", {
    enum: ["not_connected", "pending", "connected", "failing"],
  })
    .default("not_connected")
    .notNull(),
  healthMessage: text("health_message"),
  lastCheckedAt: timestamp("last_checked_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contactListMembers = pgTable(
  "contact_list_members",
  {
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    listId: uuid("list_id")
      .notNull()
      .references(() => contactLists.id, { onDelete: "cascade" }),
    addedAt: timestamp("added_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: uniqueIndex("contact_list_pk").on(table.contactId, table.listId),
  }),
);

export const emailTemplates = pgTable("email_templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  htmlBody: text("html_body").notNull(),
  layoutHtml: text("layout_html").default("").notNull(),
  writingInstructions: text("writing_instructions"),
  brandNotes: text("brand_notes"),
  editorJson: jsonb("editor_json").notNull(),
  category: text("category", {
    enum: ["welcome", "newsletter", "re-engagement", "custom"],
  })
    .default("custom")
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  createdByProfileId: uuid("created_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  updatedByProfileId: uuid("updated_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  name: text("name").notNull(),
  category: text("category", {
    enum: [
      "intro",
      "follow_up",
      "outro",
      "promotion",
      "announcement",
      "welcome",
      "newsletter",
      "custom",
    ],
  })
    .default("custom")
    .notNull(),
  subject: text("subject").notNull(),
  replyTo: text("reply_to"),
  htmlBody: text("html_body").notNull(),
  templateId: uuid("template_id").references(() => emailTemplates.id, {
    onDelete: "set null",
  }),
  sendMode: text("send_mode", {
    enum: ["manual", "automation", "manual_outreach"],
  })
    .default("manual")
    .notNull(),
  targetAudienceGroupIds: uuid("target_audience_group_ids").array(),
  targetGroupNames: text("target_group_names").array(),
  automationFlowIds: uuid("automation_flow_ids").array(),
  manualSendLocked: boolean("manual_send_locked").default(false).notNull(),
  jabyDraftMeta: jsonb("jaby_draft_meta"),
  status: text("status", {
    enum: ["draft", "scheduled", "sending", "sent", "paused", "failed"],
  })
    .default("draft")
    .notNull(),
  targetType: text("target_type", {
    enum: ["all", "list", "segment", "manual"],
  })
    .default("all")
    .notNull(),
  targetListId: uuid("target_list_id").references(() => contactLists.id, {
    onDelete: "set null",
  }),
  targetContactIds: uuid("target_contact_ids").array(),
  totalRecipients: integer("total_recipients").default(0).notNull(),
  totalSent: integer("total_sent").default(0).notNull(),
  totalDelivered: integer("total_delivered").default(0).notNull(),
  totalClicked: integer("total_clicked").default(0).notNull(),
  totalBounced: integer("total_bounced").default(0).notNull(),
  totalFailed: integer("total_failed").default(0).notNull(),
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const manualOutreachMessages = pgTable("manual_outreach_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  campaignId: uuid("campaign_id").references(() => campaigns.id, {
    onDelete: "set null",
  }),
  contactId: uuid("contact_id").references(() => contacts.id, {
    onDelete: "set null",
  }),
  recipientEmail: text("recipient_email").notNull(),
  subject: text("subject").notNull(),
  htmlBody: text("html_body").notNull(),
  status: text("status", { enum: ["draft", "sent", "failed"] })
    .default("draft")
    .notNull(),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const campaignEvents = pgTable("campaign_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  actorProfileId: uuid("actor_profile_id").references(() => profiles.id, {
    onDelete: "set null",
  }),
  eventType: text("event_type").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sendLogs = pgTable("send_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  campaignId: uuid("campaign_id").references(() => campaigns.id, {
    onDelete: "set null",
  }),
  provider: text("provider", { enum: ["mock", "resend"] })
    .default("mock")
    .notNull(),
  status: text("status", {
    enum: ["queued", "sent", "delivered", "clicked", "failed"],
  })
    .default("queued")
    .notNull(),
  recipientEmail: text("recipient_email").notNull(),
  providerMessageId: text("provider_message_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const campaignRecipients = pgTable("campaign_recipients", {
  id: uuid("id").defaultRandom().primaryKey(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id")
    .notNull()
    .references(() => contacts.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  status: text("status", {
    enum: [
      "pending",
      "sent",
      "delivered",
      "clicked",
      "bounced",
      "complained",
      "failed",
    ],
  })
    .default("pending")
    .notNull(),
  resendEmailId: text("resend_email_id"),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  clickedAt: timestamp("clicked_at"),
  bouncedAt: timestamp("bounced_at"),
  clickCount: integer("click_count").default(0).notNull(),
  errorMessage: text("error_message"),
});

export const campaignLinks = pgTable("campaign_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  originalUrl: text("original_url").notNull(),
  trackingId: text("tracking_id").notNull().unique(),
  totalClicks: integer("total_clicks").default(0).notNull(),
  uniqueClicks: integer("unique_clicks").default(0).notNull(),
});

export const linkClicks = pgTable("link_clicks", {
  id: uuid("id").defaultRandom().primaryKey(),
  campaignLinkId: uuid("campaign_link_id")
    .notNull()
    .references(() => campaignLinks.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id")
    .notNull()
    .references(() => contacts.id, { onDelete: "cascade" }),
  clickedAt: timestamp("clicked_at").defaultNow().notNull(),
  userAgent: text("user_agent"),
  ipCountry: text("ip_country"),
});

export const automationFlows = pgTable("automation_flows", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  triggerType: text("trigger_type", {
    enum: ["welcome", "inactivity", "tag_added", "webhook"],
  }).notNull(),
  triggerConfig: jsonb("trigger_config"),
  enabled: boolean("enabled").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const automationSteps = pgTable("automation_steps", {
  id: uuid("id").defaultRandom().primaryKey(),
  flowId: uuid("flow_id")
    .notNull()
    .references(() => automationFlows.id, { onDelete: "cascade" }),
  stepOrder: integer("step_order").notNull(),
  actionType: text("action_type", {
    enum: ["send_email", "wait", "add_tag", "remove_tag"],
  }).notNull(),
  actionConfig: jsonb("action_config").notNull(),
});

export const automationEnrollments = pgTable("automation_enrollments", {
  id: uuid("id").defaultRandom().primaryKey(),
  flowId: uuid("flow_id")
    .notNull()
    .references(() => automationFlows.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id")
    .notNull()
    .references(() => contacts.id, { onDelete: "cascade" }),
  currentStep: integer("current_step").default(0).notNull(),
  status: text("status", {
    enum: ["active", "completed", "cancelled"],
  })
    .default("active")
    .notNull(),
  nextActionAt: timestamp("next_action_at"),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const automationRunLogs = pgTable("automation_run_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  flowId: uuid("flow_id")
    .notNull()
    .references(() => automationFlows.id, { onDelete: "cascade" }),
  enrollmentId: uuid("enrollment_id").references(
    () => automationEnrollments.id,
    {
      onDelete: "set null",
    },
  ),
  stepId: uuid("step_id").references(() => automationSteps.id, {
    onDelete: "set null",
  }),
  status: text("status", { enum: ["processed", "skipped", "failed"] })
    .default("processed")
    .notNull(),
  message: text("message"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const websiteForms = pgTable("website_forms", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  publicKey: text("public_key").notNull().unique(),
  sourceLabel: text("source_label").default("website_form").notNull(),
  defaultTags: text("default_tags").array(),
  successMessage: text("success_message")
    .default("Thanks. You are on the list.")
    .notNull(),
  status: text("status", { enum: ["active", "paused"] })
    .default("active")
    .notNull(),
  createdByProfileId: uuid("created_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const websiteApiKeys = pgTable("website_api_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  keyPrefix: text("key_prefix").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  status: text("status", { enum: ["active", "revoked"] })
    .default("active")
    .notNull(),
  lastUsedAt: timestamp("last_used_at"),
  createdByProfileId: uuid("created_by_profile_id").references(
    () => profiles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mockProviderEvents = pgTable("mock_provider_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  provider: text("provider", { enum: ["email", "ai", "whop"] }).notNull(),
  eventType: text("event_type").notNull(),
  status: text("status", { enum: ["success", "failed"] })
    .default("success")
    .notNull(),
  payload: jsonb("payload"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activityLogs = pgTable("activity_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  actorProfileId: uuid("actor_profile_id").references(() => profiles.id, {
    onDelete: "set null",
  }),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const unsubscribeEvents = pgTable("unsubscribe_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id")
    .notNull()
    .references(() => contacts.id, { onDelete: "cascade" }),
  campaignId: uuid("campaign_id").references(() => campaigns.id, {
    onDelete: "set null",
  }),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const webhookEvents = pgTable("webhook_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull() // Using this to map resend/gumroad events back; or nullable if global
    .references(() => workspaces.id, { onDelete: "cascade" }),
  source: text("source", {
    enum: ["resend", "whop", "gumroad"],
  }).notNull(),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  processed: boolean("processed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
