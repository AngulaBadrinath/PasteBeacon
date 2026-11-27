# Environment Variables Specification

**Version:** 0.1.0 (Foundation)  
**Rule:** Zero secrets committed to git. Store only `.env.example` with placeholder keys.

---

| Variable | Scope | Required (P0) | Format / Example | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Server only | **Yes (runtime)** | `postgresql://<db_user>:<db_password>@<neon_pooler_host>/<db>?sslmode=require` | Primary Neon PostgreSQL pooled connection string (not required during `next build`) |
| `DATABASE_URL_UNPOOLED` | Server / CI | Optional | `postgresql://<db_user>:<db_password>@<neon_direct_host>/<db>?sslmode=require` | Direct non-pooled URL for CI Drizzle CLI migrations |
| `TEST_MODE` | Server / CI | Optional (`1` in test) | `1` or unset | Enables `x-test-now-ms` header for deterministic expiry logic ONLY (`REQ-F-013`) |
| `NODE_ENV` | Server / Build | Standard | `development`, `production`, or `test` | Runtime mode enforced by Next.js / Zod env validation |
| `NEXT_PUBLIC_APP_URL` | Client/Server | Optional | `https://pastebeacon.vercel.app` | Optional explicit canonical base URL override (auto-derived from request headers if unset) |
| `MAX_PASTE_BYTES` | Server | Optional | `1048576` (default `1 MB`) | Upper bound on paste `content` UTF-8 size |
| `SESSION_SECRET` | Server only | **P2+** | 32-byte random hex | Signs session cookies (not used in P0) |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | Server only | **P4+/P6 Optional** | `https://...upstash.io` | Optional rate-limiting/cache adapter |
| `AI_ENABLED` / `AI_PROVIDER_API_KEY` | Server only | **P5 Optional** | `false` (default) | Opt-in AI assistance kill switch & provider key |

## Local vs. Production Requirements & Build Safety
- **Local Development (`.env.local`):** Copy `.env.example` to `.env.local` and provide `DATABASE_URL` (and optionally `DATABASE_URL_UNPOOLED` for direct migration CLI execution). Next.js loads `.env.local` automatically, and database/E2E CLI scripts (`db:check`, `db:migrate`, `test:db`, `test:e2e`, `test:all`) load it via Node.js `--env-file-if-exists=.env.local`.
- **CI & Shell Precedence:** Shell- or CI-injected environment variables always take precedence over `.env.local`, and `--env-file-if-exists=.env.local` succeeds cleanly in CI when `.env.local` does not exist.
- **Production (Vercel):** Set `DATABASE_URL` (server-only, Production scope). Do **not** set `TEST_MODE=1` in production, and do not share Production database credentials with untrusted Preview deployments without a separate Neon branch.
- **Build-Time Safety:** `src/config/env.ts` validates server env vars lazily at runtime—`next build` never crashes simply because `DATABASE_URL` is absent in the build environment.

## Security Rules
- Never prefix server credentials (`DATABASE_URL`, `SESSION_SECRET`, `AI_PROVIDER_API_KEY`) with `NEXT_PUBLIC_`.
- Validate required env vars cleanly via `src/config/env.ts` (`src/lib/env/index.ts`) on server runtime access with descriptive non-leaking errors.
