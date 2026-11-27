# Technical Walkthrough & Architecture Defense (Interview Reference)

**Version:** 0.2.0 (P0 Core Implemented)  
**Purpose:** Concise, evidence-backed engineering explanation of PasteBeacon's implemented architecture, trade-offs, and invariants. *(Update with live deployed latency timings once `DATABASE_URL` and Vercel deployment are configured.)*

---

## 1. Architecture Summary
PasteBeacon starts as a **Next.js App Router + TypeScript strict modular monolith** backed by **Neon PostgreSQL + Drizzle ORM** (`ADR-0001`, `ADR-0003`). Rather than prematurely splitting microservices or introducing Redis alongside Postgres in P0, a single PostgreSQL persistence layer handles durable storage, TTL checks, atomic view-count decrements, and future relational workspace entities (`users`, `collections`, `paste_versions`, `audit_events`) cleanly at `$0/month` operational cost.

## 2. Hardest Technical Invariants & How We Solved Them
1. **Atomic View Limits Under Concurrency (`ADR-0004`):**
   - Naive `SELECT -> check -> UPDATE` leaks extra views under parallel requests.
   - PasteBeacon performs a single atomic `UPDATE pastes SET remaining_views = CASE ... END WHERE id = $1 AND (expires_at IS NULL OR expires_at > $2) AND (remaining_views IS NULL OR remaining_views > 0) RETURNING ...`, backed by a PostgreSQL `CHECK (remaining_views >= 0)` constraint.
2. **Deterministic Expiry Testing (`ADR-0005`):**
   - `TEST_MODE=1` enables a pure request-scoped `resolveExpiryClockMs(headers)` helper reading `x-test-now-ms` **strictly for expiry calculations**, avoiding global `Date` monkey-patching that breaks serverless concurrency or logs.
3. **Zero-Shell Serverless Migrations (`ADR-0006`):**
   - Combines explicit Drizzle migrations (`npm run db:migrate` -> `scripts/migrate.ts`, kept separate from `next build`) with an idempotent, `pg_advisory_xact_lock`-serialized runtime schema bootstrap (`src/db/bootstrap.ts`) so a fresh Vercel deployment against an empty Neon DB works immediately without manual shell access.
4. **XSS-Safe Rendering (`ADR-0007`):**
   - Raw paste content renders via React escaped text nodes inside `<pre><code>` with `Cache-Control: no-store` and strict `Content-Security-Policy` headers; future P1 Markdown uses `rehype-sanitize`.
5. **Bundle & UX Discipline (`ADR-0008`):**
   - P0 ships zero heavy editor dependencies; P1 lazy-loads modular CodeMirror 6 (~30–50 KB gz) instead of monolithic Monaco (~1.5–2 MB+ gz) for mobile touch support and accessibility.

## 3. Security Honesty
We explicitly avoid GitHub Gist's "Secret = Unlisted" confusion (`SRC-04`) and PrivateBin's unspoken host-trust ambiguity (`SRC-06`): P0–P2 pastes are documented clearly as server-managed (with TLS + Neon encryption at rest + Argon2id passwords in P2), while genuine zero-knowledge E2EE (`#fragment` key via WebCrypto AES-256-GCM) is reserved as an explicit opt-in P3 mode.
