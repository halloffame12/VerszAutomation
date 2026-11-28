# VERSZ

Unified business automation platform for Instagram, Facebook and WhatsApp. A
multi-tenant SaaS workspace for publishing, conversations, automations, CRM and
analytics, built on the official Meta APIs.

This repository is at **Stage 1 — Foundation**: design system, marketing site,
authentication, workspaces, database schema and migrations, dashboard shell and
documentation. Platform integrations and business features are intentionally not
implemented yet; the application says so rather than simulating them.

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript 5
- Tailwind CSS 4 · hand-rolled shadcn/ui-style primitives (Radix + cva)
- TanStack Query · React Hook Form · Zod
- Better Auth (identity only)
- Neon Postgres · Drizzle ORM
- Cloudflare R2 (planned for media)
- Provider-independent AI layer (Gemini first, planned)
- Vitest for unit tests

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Start Postgres (Docker) or point DATABASE_URL at your own instance
docker compose up -d

# 3. Configure environment
cp .env.example .env.local
# edit .env.local — at minimum set DATABASE_URL, BETTER_AUTH_SECRET,
# BETTER_AUTH_URL and CREDENTIAL_ENCRYPTION_KEY

# 4. Apply the schema and seed roles
npm run db:push
npm run db:seed

# 5. Run the app
npm run dev
```

The app runs at <http://localhost:3000>.

## Environment variables

See `.env.example` for the full list. Required for a working deployment:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon/Postgres connection string |
| `BETTER_AUTH_SECRET` | Better Auth signing secret (32+ chars) |
| `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` | Public origin |
| `CREDENTIAL_ENCRYPTION_KEY` | Base64 32-byte key for AES-256-GCM token encryption |

Optional until the relevant module ships:

| Variable | Module |
| --- | --- |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | Media storage |
| `META_APP_ID`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN` | Platform integrations |
| `GEMINI_API_KEY` | AI Studio |
| `JOBS_RUNNER_SECRET` | Background job runner |

`/app/connections` and `/app/help` read these at request time and report which are
missing instead of claiming availability.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest |
| `npm run check` | typecheck + lint + test |
| `npm run db:generate` | Generate a Drizzle migration |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push schema directly (dev) |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:seed` | Seed the role catalog |

## Database

Schema lives in `src/lib/db/schema/*` and is re-exported from `src/lib/db/schema/index.ts`.
The initial migration is `drizzle/0000_initial_schema.sql`.

- Every business record carries a `workspace_id`.
- Timestamps are UTC. Identifiers are UUIDs.
- Meta access tokens are stored encrypted (AES-256-GCM) in `social_account`.
- Invitation tokens are stored as SHA-256 hashes; the raw token is returned once.
- Soft deletes use `deleted_at` and are excluded by every query.

Run `npm run db:seed` after the first migration to populate the five system roles.

## Authentication and workspaces

Better Auth handles identity only. Workspaces, memberships, invitations and roles
are custom domain tables. The active workspace is selected by the `versz.workspace`
httpOnly cookie, which only chooses among verified memberships — it is never
trusted as an authorization claim. Server code resolves the active workspace from
the session and verifies membership before any query.

Roles: `owner`, `admin`, `manager`, `agent`, `viewer`. Capabilities are defined in
code (`src/server/permissions`); the `workspace_role` table holds display
metadata only.

## What is not built yet

The following are designed (schema + navigation exist) but are not implemented:

- Meta OAuth, webhook receiver, account sync
- Publisher, Content Library
- Unified Inbox
- Automations engine
- CRM and leads
- Campaigns
- AI Studio
- Analytics
- Billing and usage enforcement

Each has a status page at its route that states the dependencies instead of
showing sample data.

## Contributing

Run `npm run check` before committing. Keep changes consistent with the design
language documented in `ARCHITECTURE.md`.
