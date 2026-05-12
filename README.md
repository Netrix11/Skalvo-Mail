# Skalvo Mail

Skalvo Mail is a premium email marketing web application for creators, agencies, and digital businesses.

It is being built with two workspace modes:

- `standalone` for forms, funnels, campaigns, and audience growth outside Whop
- `whop` for syncing Whop audiences into the same campaign and automation system

## Current State

The repo currently includes:

- Supabase auth foundation
- multi-workspace schema
- premium public landing page
- branded dashboard shell
- scaffolded app sections for contacts, lists, campaigns, templates, automations, analytics, and settings
- product, architecture, research, and internship planning documents

## Core Docs

- `../Skalvo-Mail-Research.md`
- `../Skalvo-Mail-Product-Spec.md`
- `../Skalvo-Mail-Architecture.md`
- `../school/Internship-Day1-Skalvo-Mail.md`
- `../school/Skalvo-Mail-Wireframes.md`
- `../school/L3SOD_Internship_Activities.md`

## Local Development

Create a `.env.local` file from `.env.example`, then provide:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `DATABASE_URL`
- `NEXT_PUBLIC_WHOP_APP_ID` when needed later
- `NEXT_PUBLIC_BASE_URL`

Run:

```bash
npm install
npm run dev
```

## Verification

Current verification commands:

```bash
npm run lint
npm run build
```
