# Architecture

## Design language

**Refined Editorial Brutalism** — Bauhaus / Swiss editorial. Canvas-first, sharp
corners, borders instead of shadows, monospace labels, generous whitespace,
vermillion accent used sparingly.

- Palette: `#F5F4F0` canvas, `#ECEBE6` deep, `#FFFFFF` surface, `#171717` ink,
  `#686868` soft, `#D8D7D1` line, `#D94A32` accent, `#357A59` success,
  `#B98232` warning, `#C44141` danger.
- Typography: Geist (display), Inter (body), Geist Mono (labels).
- Tokens live in `src/app/globals.css` under `@theme`. Reuse `label-mono`,
  `bg-grid`, `panel`, `empty-state` utilities rather than inventing new styles.
- Prohibited: gradients, neon, glow, glassmorphism, excessive rounded cards,
  blobs, generic AI illustrations, emojis, fake analytics, non-functional
  buttons, TODO stubs.

## Layout of the codebase

```
src/
  app/                  Next.js routes (marketing, auth, onboarding, dashboard)
  components/
    ui/                 primitives (button, input, panel, table, dialog, …)
    marketing/          marketing-site primitives and previews
    auth/               auth forms and shell
    layout/             dashboard shell, sidebar, topbar, command palette
    onboarding/         onboarding form
    integrations/       connection client components
    settings/           settings client components
    team/               team management client components
  config/               env, site content
  lib/
    auth/               Better Auth config + client
    db/                 Drizzle client and schema
    security/           encryption, rate limiting
    validation/         shared ActionResult / field-error helpers
    utils.ts
  modules/              domain modules (workspaces, dashboard, notifications, …)
  server/
    auth/               session resolution
    permissions/        capability + role definitions
    workspaces/         context, guard, tenant resolution
    actions/            shared action error handling
```

## Multi-tenancy

- Every business record has a `workspace_id`.
- `getWorkspaceContext` resolves the session, lists the user's memberships, and
  selects the active workspace from the `versz.workspace` cookie — but only if
  that id is in the membership list.
- `requireWorkspace` / `authorize(capability)` are the only entry points for
  server components and actions that touch workspace data. They verify membership
  and capability before returning.
- A workspace id coming from the browser is treated as a preference, never as
  an authorization claim. Mutations re-check ownership inside the query
  (`WHERE workspace_id = ?`).
- Automated tests cover capability grants and role ordering; cross-tenant query
  scoping is enforced by the `workspace_id` predicate in every module query.

## Identity vs. domain

Better Auth owns users, sessions and passwords. Workspaces, memberships,
invitations, roles, audit logs and all business data are custom tables so the
domain model stays independent of the auth provider.

## Secrets and credentials

- Meta tokens are sealed with AES-256-GCM, random 96-bit IV, authentication tag,
  versioned payload (`v1.<iv>.<tag>.<ciphertext>`). Keys are base64 32-byte
  values from the environment; a previous key may decrypt legacy payloads during
  rotation.
- Credentials are never selected into client-facing queries or written to logs.
- Invitation tokens are random, single-use and stored only as SHA-256 hashes.

## Honesty about data

- No synthetic analytics. Metrics come from connected platform APIs or internal
  event history; unsupported values render as "unavailable".
- No non-functional buttons. Modules that are not implemented have a status page
  listing dependencies instead of disabled controls.
- Integration readiness is checked at request time from the environment and
  surfaced on Connections and Help.

## Caching

`cacheComponents` is disabled. The app is auth-scoped and per-request; caching
pages would risk leaking tenant data. Route handlers that need dynamic data
export `dynamic = "force-dynamic"`.

## Testing

- Vitest (`src/**/*.test.ts`), node environment.
- `server-only` is aliased to an empty module so server modules can be imported
  directly.
- Tests cover permissions, encryption round-trip and tampering, slug/validation
  and authorization invariants.

## Next.js 16 notes

- `cookies()`, `headers()`, `params`, `searchParams` are async.
- Typed helpers `PageProps<'/path'>` / `LayoutProps<'/path'>` are global.
- Middleware is `proxy.ts`.
- Turbopack is the default dev bundler.
- `revalidateTag` requires a second cache-life argument.
