# System Architecture Overview

**Version:** 0.1.0 (Foundation)  
**Architecture Style:** Modular Monolith (`ADR-0001`)  
**Deployment Target:** Vercel Serverless / Next.js App Router + Neon PostgreSQL

---

## 1. High-Level Topology (P0 Baseline)

```mermaid
flowchart LR
    Client["Browser / curl / Automated Grader"] -->|HTTPS| VercelEdge["Vercel Edge & Next.js App Router"]
    VercelEdge -->|App Pages & RSC| UI["Presentation Layer (src/app, src/components)"]
    VercelEdge -->|Route Handlers| API["API Layer (src/app/api/*)"]
    UI --> Services["Application Services (src/services/*)"]
    API --> Validation["Zod Validation & Clock (src/lib/*)"]
    Validation --> Services
    Services --> Domain["Domain Rules (src/features/pastes/*)"]
    Services --> Repo["Persistence Layer / Drizzle ORM (src/db/*)"]
    Repo -->|HTTPS / Pooled SQL| Neon["Neon PostgreSQL (Serverless)"]
```

---

## 2. Technology Evaluation & Selection Record

| Layer | Selected Technology | Problem Solved | Alternatives Evaluated | Operational Cost | Vendor Dependency | Security & Scaling Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Framework** | Next.js App Router + React + TypeScript (strict) | Unified SSR HTML (`/p/:id`), JSON Route Handlers (`/api/*`), and UI | Express/Fastify + separate SPA; Remix | `$0` on Vercel Hobby | Moderate (standard React/HTTP routes portable to Node/Docker) | Strict TS catches null/type errors; zero global mutable server state. |
| **Styling / UI** | Tailwind CSS + Radix primitives + Lucide | Fast, accessible, responsive workstation UI | MUI, Chakra, Ant Design | `$0` (OSS) | Low (standard CSS + headless primitives) | Zero runtime CSS-in-JS overhead; small CSS bundle. |
| **Code Editor (P1)** | CodeMirror 6 (lazy-loaded) | Syntax highlighting, line numbers, mobile touch & a11y | Monaco Editor (~1.5–2 MB+ gz), Prism textarea | `$0` (OSS) | Low | ~30–50 KB gz modular bundle (`SRC-12`, `SRC-13`); dynamic import keeps P0 minimal. |
| **Validation** | Zod | Runtime schema enforcement + TypeScript type inference | Valibot, Joi, Yup | `$0` (OSS) | None | Rejects malformed JSON/types at API boundary before domain logic. |
| **Database** | Neon PostgreSQL | Durable serverless persistence + ACID atomic updates | Upstash Redis, Supabase, Turso/LibSQL | `$0` Free Tier (`1 GB`, `100 CU-hrs/mo`, `SRC-14`) | Low (standard PostgreSQL wire/SQL) | PgBouncer pooling prevents connection exhaustion; 5-min auto-suspend wakes via HTTP driver. |
| **ORM / Queries** | Drizzle ORM + `@neondatabase/serverless` | Type-safe SQL + lightweight serverless cold start + explicit `UPDATE ... RETURNING` | Prisma ORM, raw `pg` | `$0` (OSS) | Low (standard SQL migrations) | Parameterized queries block SQLi; no Rust query engine binary bloat (`SRC-17`). |
| **Testing** | Vitest + Playwright + `@axe-core/playwright` | Unit, integration, concurrency, E2E, XSS, and a11y verification | Jest + Cypress | `$0` (OSS) | None | Runs in GitHub Actions without paid SaaS. |
| **Hosting / CI** | Vercel + GitHub Actions | Zero-ops serverless deployment + PR checks | Cloudflare Pages, Railway, Fly.io | `$0` Hobby / OSS CI (`SRC-15`) | Moderate (Next.js portable to Docker in P6) | Hobby plan is non-commercial; upgrade to Pro for commercial launch. |

---

## 3. Architectural Boundaries & Independence

1. **Core Independence:** `src/services/paste-service.ts` depends strictly on repository interfaces and `Clock` abstraction—never on optional AI, analytics, Redis, or webhook providers.
2. **Stateless Serverless Execution:** Every HTTP request reads/writes durable PostgreSQL state. Zero in-memory Maps, singletons, or file caches store paste data.
3. **Optional Future Add-ons (`ADR-0012`):** Upstash Redis (P4/P6 caching & rate limiting), S3-compatible object storage (P6 attachments), Sentry/OpenTelemetry (P4+ observability), and AI provider adapters (P5) sit behind interface boundaries and remain disabled/absent in P0–P3.
