# Skalvo Mail Standalone Product Blueprint

## Purpose

This document replaces the current Phase 1 scaffold direction with the intended standalone product experience. The current implementation proves basic records can be created, but the next version must feel like a premium email operations platform: visually intentional, interactive, stateful, and built around groups, website sources, campaigns, templates, automations, and analytics.

Whop mode is paused for now. The immediate focus is standalone.

## Global UX And UI Rules

- Remove the large explanatory intro cards at the top of dashboard tabs.
- Replace dry forms with premium panels, drawers, command-style creation flows, confirmation dialogs, toasts, inline validation, disabled states, loading states, and animated transitions.
- Every action button must clearly show hover, active, pending, success, and failure states.
- Prevent double submissions by disabling pending buttons and showing progress.
- Explain blocked actions through popups, toasts, or inline notices. Examples: no workspace, admin cannot create campaign, invited owner cannot edit sender settings.
- Use the main Skalvo blue, black-blue, grey, white, and controlled red/green/yellow states for danger, success, warning, health, and alerts.
- The interface should feel “million-dollar premium minimal,” not generic admin dashboard.

## Dashboard

The dashboard is the workspace command center. It should not explain what the app does; it should report workspace health, activity, sending status, and problems.

### Workspace Health

The first dashboard section should show current workspace health:

- Resend connected or not connected.
- Sending email available or unavailable.
- Reply-to configured or missing.
- Sending health: functioning, failing, or disabled.
- Failure reason examples: Resend credits exhausted, sender not verified, missing reply-to, provider error, no contacts.
- Clear action buttons beside each problem.

### Activity Overview

Below workspace health, show activity:

- Total active automated campaigns.
- Total manual campaigns.
- Campaigns with failures or broken sending state.
- Total sends in the current reporting window.

### Four-Week Send Chart

Show total sent messages per day in a bar chart covering four weeks:

- The chart can switch between week 1, week 2, week 3, and week 4.
- New days push older days left.
- Hovering a bar shows contextual text such as `Today, 20`, `Yesterday, 14`, or `Monday, 7`.
- Each week view shows success percentage and fail percentage.
- The chart window also shows total success and failure rates across the full four-week period.

### Error Log

Below activity, show recent send problems:

- Failed send attempts.
- Provider failures.
- Missing sender setup.
- Automation failures.
- Contact or group targeting failures.

## Contacts

Contacts are people. Groups are the targeting unit. Custom contact variables power placeholders.

### Add Contacts Section

The contact creation area has two paths:

- File import.
- Manual contact creation.

File import should support CSV and spreadsheet-like formats where practical. Imported contacts get source `file`.

Manual creation should support:

- Email.
- Name.
- Group name.
- Custom variables.
- Multiple contacts at once through a plus button.

Custom variables should:

- Be saved for reuse.
- Use placeholder format `{{element}}`.
- Have removable input rows.
- Support values like age, first name, city, product, or any user-defined variable.

### Contact List Section

The contact table default columns should be:

- Email.
- Source.
- Group.
- Status.

Contacts with custom variables can expand to show those variables as a compact sub-list.

Contact list actions:

- Search by group.
- Filter by status.
- Download all contacts.
- Download contacts by one or more groups.

## Audiences

The current `Lists & Segments` concept becomes `Audiences`: the audience/group control center for manual groups, website-connected groups, future Whop groups, variables, and analytics.

### Group Overview

Contacts are organized under groups. Each group should show:

- Group name.
- Source type: manual, file, website, future Whop.
- Total contacts.
- Variables used by that group.
- Tied campaigns.
- Total messages sent.
- Success and fail rates.
- Subscribe and unsubscribe rates.
- Join dates and source method.
- Contact-level activity such as opens, status, and send history.

Group search/filter toggles:

- Open rate below a threshold.
- Subscribed.
- Unsubscribed.
- Source type.
- Active website-connected group.

### Website Connections

Website integrations belong here, not Settings.

Creating a website connection should ask for:

- Connection type: API or SDK/embed.
- Group name.
- Variables the website will send besides email.
- Website description, so Jaby understands what the audience is for.

After creation:

- Show setup instructions for website code.
- Show variable mapping instructions.
- Save the website connection under groups as website-based.
- Log all sourced contacts into Contacts under that group.
- Allow editing connection details later.

## Campaigns

Campaigns are the main sending objects. The current inline form should be replaced by a create/manage workflow.

### Campaign List

The Campaigns tab should show:

- A top `Create Campaign` button.
- Campaign cards/table below.
- Each campaign has a `Manage` button.
- Campaigns show type, target groups, status, send mode, and basic metrics.

### Create Campaign Flow

Clicking `Create Campaign` opens a premium panel/drawer.

Fields:

- Campaign name.
- Campaign type.
- Subject.
- Optional reply-to.
- Target group or groups.
- Template.
- Sending mode: manual or automation-based.

### Jaby AI In Campaigns

Jaby is the AI assistant.

Campaign AI behavior:

- User can click `Use Jaby`.
- User tells Jaby what to draft.
- Jaby uses selected group description, group variables, campaign type, and selected template instructions.
- Jaby produces a ready email with placeholders in place.
- User can also write manually, then ask Jaby to apply the template or improve the content.

### Email Editor

Campaigns need a real rich email editor, not a generic textarea.

The editor must:

- Render the message as the receiver will see it.
- Support formatting controls.
- Support HTML injection/input where appropriate.
- Support placeholders like `{{name}}`.
- Allow template shell application.

The repo already has TipTap installed, so a custom TipTap-based editor is the first candidate unless a better email-specific open-source editor is chosen.

### Manual Campaign Rules

Manual campaigns:

- Have a physical send button.
- Can only be sent once to the selected group or groups.
- Must prevent sending the same email to the same group twice.
- Need confirmation before sending.
- Log all sent messages below the editor.

### Automation-Based Campaigns

Campaign creation can attach one or more automations.

Example:

- Automation `New Leads` listens to a website-connected group.
- Campaign attaches to `New Leads`.
- When the website sends a new lead, the automation triggers the campaign.

## Manual Outreach

Campaigns should also support manual outreach:

- A manual outreach option.
- User writes a message or uses Jaby.
- User sends manually.
- Sent messages are logged in a panel below the editor.

## Templates

Templates are not full written emails. They are reusable HTML/layout shells plus writing instructions.

### Template Definition

A template contains:

- Name.
- Type, matching campaign types.
- HTML preset shell.
- Header/logo area.
- Footer area.
- Unsubscribe placeholder/footer.
- Formatting instructions for Jaby.
- Color, font, tone, and layout notes.

Templates should not contain campaign-specific body content unless the user chooses to include sample placeholder content.

### Template Workflow

The Templates tab should show:

- `Create Template` button.
- Template list/cards below.
- Each template has `Manage`.
- Inside Manage, user can edit, use Jaby, preview, and delete.

Jaby can help create templates from a description.

The template editor should use the same rich email editor as campaigns.

## Automations

Automations should be focused and simple for now.

### Automation List

The Automations tab should show:

- `Create Automation` button.
- Automation cards/list below.
- Each automation has `Manage`.

### Create Automation Flow

For now, the only automation type is external website-based.

Creating an automation asks for:

- Automation type: external website integration.
- Website connection/group from Audiences.
- Time delay after lead comes in.
- Campaign or campaigns to trigger.

Automations listen for leads passed by website connections. There should be no visible `Run due automation batch` button in the user-facing UI.

## Analytics

Analytics should present tracking and explain performance.

### Main Analytics Page

Top cards:

- Contacts card.
- Campaigns card.

Contacts card:

- Highlight total contacts.
- Text: `Divided under [number] groups`.
- Button: `Contact Analytics`.

Campaigns card:

- Highlight total campaigns.
- Button: `Campaign Analytics`.

Main charts:

- Four-week sent bar chart.
- Four-week delivered bar chart.
- Four-week failed bar chart.

Each bar can be clicked to open a detail panel showing exact contacts for that day, including group and campaign.

### Contact Analytics Window

Contact analytics opens a detailed window:

- Pie chart of subscribed vs unsubscribed.
- Clicking a pie segment filters the contact list.
- Clicking outside the focused state clears the filter.
- Group cards between chart and list.
- Clicking a group card filters the list to that group.
- Full contact list below, without download controls.

### Campaign Analytics Window

Campaign analytics opens a campaign-focused window:

- Overall campaign open-rate pie chart.
- Filter cards for active website-based campaigns and manual campaigns.
- Clicking a filter card updates the charts and list.
- Campaign blocks/cards below.

Inside each campaign analytics view:

- Total contacts.
- Groups used.
- Subscribe and unsubscribe rate.
- Open rate.
- Panel of contacts who opened.
- Three smaller bar charts similar to dashboard behavior.

## Settings

Settings should have three main sections:

- Resend setup.
- Workspaces.
- Team and invites.

### Resend Setup

Resend is connected per workspace.

This section should include everything needed for sending:

- API key connection.
- Sender domain/status.
- From email.
- Sender verification status.
- Reply-to defaults.
- Provider health.
- Credit or sending failure status where available.

Visibility:

- Only owner creator can see and manage Resend setup.
- Invited owners cannot see Resend setup.
- Admins cannot see Resend setup.

### Workspaces

List all workspaces available to the user:

- Owned workspaces.
- Invited workspaces.

Owned workspace controls:

- View and edit all workspace metrics.
- Proper labels on every input.
- Create workspace button.
- Danger zone for deleting workspace.

Invited owner controls:

- Can only change workspace name.
- Can quit workspace.

Admin controls:

- Spectator only.
- Can quit workspace.

### Team And Invites

Team section has three parts:

- Invite person.
- Team member list with actions.
- Invite/notification log.

Invite person:

- Enter email.
- Select role.
- Send invite.
- Invited user must accept before being added.

Users without a workspace:

- Can still access Settings.
- Only see create workspace and invites.
- When they accept an invite, their available settings change.

Owner creator team actions:

- Promote admin to owner invited.
- Demote owner invited to admin.
- Kick member.
- Optional kick reason.
- Confirmation checks for promote, demote, and kick.

Notifications:

- Invites section shows promotions, demotions, kicks, and invite status.
- If kicked while inside the workspace, show a full-screen cover.
- If kicked while in another workspace, show a persistent popup until dismissed.

## Data Model Direction

The current schema needs to evolve:

- `tags` should become or be complemented by `group`.
- Contact variables should be first-class reusable definitions, not only JSON fields.
- Website connections should belong to audience/group records.
- Campaigns need send mode, target groups, template relation, Jaby draft metadata, manual-send lock, and management state.
- Templates need layout HTML and Jaby instruction fields.
- Automations need website connection, delay, trigger campaign relations, and event logs.
- Analytics needs daily aggregate-friendly send/open/deliver/fail data.
- Team invites need pending invite records, acceptance flow, notifications, and audit events.
- Resend setup needs workspace-scoped provider configuration.

## Implementation Recommendation

Do not attempt this as one unbroken implementation run. The right path is a staged rebuild:

1. Product foundation and design system: premium layout components, action states, toasts, modals, drawers, confirmations, loading states, and chart primitives.
2. Schema migration: groups, variables, website connections, campaign/template/automation changes, team invites, notifications, resend config.
3. Contacts and Audiences: groups, custom variables, multi-contact manual add, file import shell, website connection setup.
4. Campaigns and Templates: rich editor, Jaby flow, template shell model, campaign create/manage, manual outreach.
5. Automations: website-based automation builder, delay logic, campaign trigger attachment.
6. Dashboard and Analytics: health cards, activity summaries, charts, detail panels, error logs.
7. Settings and team: Resend setup, workspace management, invite acceptance, member actions, kicked-user handling.
8. Live API phase: Resend, Gemini/Jaby, tracking, and production automation runner.

Recommended execution mode: tab-by-tab with checkpoints after each stage. This gives space for design review and prevents a second dry implementation.

## Naming Decision

The app nav label is `Audiences`. It can hold manual groups, website sources, future Whop groups, variables, and analytics without sounding too technical.
