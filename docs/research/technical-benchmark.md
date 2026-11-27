# Technical Benchmark & Stack Evaluation

**Research Date:** 2026-11-27  
**Scope:** Comparative evaluation of candidate editor, persistence, ORM, and hosting technologies using publicly documented characteristics (`SRC-12`–`SRC-17`).  
**Constraint Note:** No synthetic runtime latency or throughput numbers are invented here; baseline measurements will be recorded once P0 is implemented and deployed.

---

## 1. Code Editor Benchmark: CodeMirror 6 vs. Monaco Editor

| Evaluation Criterion | CodeMirror 6 (`SRC-12`, `SRC-13`) | Monaco Editor (`SRC-13`) | PasteBeacon Assessment |
| :--- | :--- | :--- | :--- |
| **Gzipped Bundle Size** | ~30–50 KB gzipped (core + basic extensions; tree-shakable) | ~1.5–2.0 MB+ gzipped (monolithic VS Code core + language workers) | **CodeMirror 6 wins decisively** for fast initial load and Serverless/Edge delivery. |
| **Lazy Loading** | Trivial dynamic `import()` per language grammar/theme | Complex worker bundling (`monaco-editor-webpack-plugin` / CDN workers) | **CodeMirror 6** avoids worker configuration friction in Next.js App Router. |
| **Mobile & Touch UX** | First-class native mobile selection, virtual keyboard, and scrolling | Desktop-first; documented mobile selection and soft-keyboard issues | **CodeMirror 6** satisfies responsive/mobile accessibility requirements. |
| **Accessibility (a11y)** | Modern ARIA role mapping, screen-reader and keyboard navigation built-in | Good desktop screen-reader mode, heavier DOM/focus quirks on mobile | **CodeMirror 6** aligns better with WCAG AA across viewports. |
| **Multi-Instance Cost** | Lightweight immutable state transactions; low memory per instance | Heavy global text model + worker memory overhead | **CodeMirror 6** scales better for future diff/collection views. |
| **Out-of-Box IDE LSP** | Basic syntax/linting; requires custom LSP client for full IntelliSense | Rich TS/JS/JSON/CSS IntelliSense built-in | **Acceptable trade-off:** PasteBeacon is a snippet platform, not a full browser IDE. |

**Recommendation:** Select **CodeMirror 6** (lazy-loaded in P1; P0 uses a fast, accessible native `<textarea>` + `<pre><code>` viewer to guarantee minimal bundle size and immediate P0 readiness).

---

## 2. Serverless Persistence Benchmark: Neon PostgreSQL vs. Upstash Redis vs. Alternatives

| Criterion | Neon PostgreSQL (`SRC-14`) | Upstash Redis (`SRC-16`) | Local Disk / SQLite (Rejected) |
| :--- | :--- | :--- | :--- |
| **Serverless Persistence** | Durable HTTP/PgBouncer pooled SQL | Durable REST/Redis | **Fails** on Vercel ephemeral read-only serverless filesystem |
| **Free Tier Limits** | 1 GB storage, 100 CU-hrs/mo, 100 projects, 10 branches, 5 GB egress | 250 MB storage, 500k commands/mo, 10 GB bandwidth, 1 DB | N/A |
| **Atomic View Enforcement** | Single `UPDATE ... WHERE ... RETURNING` SQL statement (ACID) | Requires Lua script (`EVAL`) for atomic check-and-decrement | N/A |
| **Relational Roadmap Fit** | Native support for Users, Collections, Tags, Versions, Audit Logs, FTS | Key-value only; awkward for relational queries, joins, and migrations | N/A |
| **Cold-Start Behavior** | Auto-suspends after 5 min idle; HTTP driver (`@neondatabase/serverless`) wakes compute rapidly without TCP handshake overhead | Always-warm HTTP REST latency | N/A |
| **Schema Migrations** | Drizzle ORM SQL migrations + automatic startup/build provisioning | Schemaless (manual key conventions) | N/A |

**Recommendation:** Select **Neon PostgreSQL** as the sole primary persistence layer for P0–P3 (`ADR-0003`), keeping **Upstash Redis** strictly optional for P4+ distributed rate-limiting/caching (`ADR-0012`).

---

## 3. ORM & Migration Benchmark: Drizzle ORM vs. Prisma vs. Raw `pg`

| Criterion | Drizzle ORM + `@neondatabase/serverless` (`SRC-17`) | Prisma ORM | Raw SQL (`@neondatabase/serverless` alone) |
| :--- | :--- | :--- | :--- |
| **Serverless Bundle & Cold Start** | Very small pure-TS query builder; zero Rust binary engine | Larger Rust query-engine binary; heavier serverless cold starts | Smallest, but zero schema typing or migration management |
| **Atomic SQL Expressiveness** | Full control over `UPDATE ... SET ... WHERE ... RETURNING` | Limited for single-query conditional atomic decrements without `$queryRaw` | Full control, no type safety |
| **Schema & Migrations** | TypeScript schema (`src/db/schema.ts`) + `drizzle-kit` SQL migrations | `schema.prisma` + `prisma migrate` | Manual SQL scripts only |
| **Cost** | Open-source, zero license fee | Open-source (Accelerate optional paid) | Zero |

**Recommendation:** Select **Drizzle ORM** over `@neondatabase/serverless` (HTTP/pooled driver) with a deliberate, serverless-safe automatic schema provisioning strategy (`ADR-0006`).

---

## 4. Hosting Benchmark: Vercel Hobby Plan (`SRC-15`)

- **Confirmed Free Capabilities:** 1M function invocations/mo, 4 CPU-hrs active CPU, 360 GB-hrs provisioned memory, up to 300s Fluid Compute max duration (120s proxied), 100 GB Fast Data Transfer, 10 GB Fast Origin Transfer, 100 deployments/day, native Next.js App Router support.
- **Confirmed Constraint:** Hobby tier is restricted to **non-commercial personal/assessment use** (`SRC-15`). Production commercialization requires upgrading to Vercel Pro.
