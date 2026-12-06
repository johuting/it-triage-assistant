# TechTriage AI

[![CI](https://github.com/johuting/it-triage-assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/johuting/it-triage-assistant/actions/workflows/ci.yml)

Intelligent IT support ticket triage powered by Claude.

Describe any IT issue in plain English — TechTriage AI instantly classifies it by priority, category, and resolution steps. Built for IT helpdesks, MSPs, and IT Analysts who are tired of manual triage.

## Features

- AI-powered priority classification (P1–P4) using ITIL standards
- Automatic categorisation across 10 IT domains
- Actionable resolution steps tailored to the specific issue
- One-click paste-ready ticket export for ServiceNow, Jira, or Zendesk workflows
- Optional ticket history via Supabase — fully optional: without it the app runs stateless and degrades gracefully

## Tech Stack

Next.js · TypeScript · Tailwind CSS · Claude API (claude-sonnet-4-6) · Supabase (optional)

## Setup

1. Clone the repo
2. `npm install`
3. Copy `.env.local.example` to `.env.local` and add your Anthropic API key (the only required variable)
4. `npm run dev`
5. Open http://localhost:3000

`npm test` runs the Vitest suite — all external calls (Claude API, Supabase) are mocked, so no keys are needed.

## Deploy

Push to GitHub → import to Vercel → add environment variables → deploy.

## Enabling ticket history (optional)

Create a free Supabase project, run [`supabase/schema.sql`](./supabase/schema.sql)
in its SQL editor, and add the two Supabase variables to `.env.local`.

## License

MIT. Built by Marvellous Ojo · ToksCore Labs.
