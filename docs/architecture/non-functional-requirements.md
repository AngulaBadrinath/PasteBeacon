# Non-Functional Requirements Catalogue

**Version:** 0.1.0 (Foundation)  
**Policy:** No arbitrary latency numbers or SLA percentages are fabricated; quantitative targets will be benchmarked against live Neon + Vercel measurements after P0 implementation.

---

## 1. Reliability
- **NFR-REL-01 (Durable Persistence):** All created pastes persist in Neon PostgreSQL across independent serverless invocations (`REQ-NF-001`).
- **NFR-REL-02 (Predictable Failure Modes):** Malformed inputs always yield `4xx` JSON; missing/expired/exhausted pastes always yield `404` (JSON for `/api/pastes/:id`, HTML for `/p/:id`); unexpected DB outages return structured `503`/`500` JSON without leaking stack traces.
- **NFR-REL-03 (Consistent Expiry Semantics):** Expiry evaluation is uniform across API and HTML routes using UTC `TIMESTAMPTZ` and deterministic clock injection when `TEST_MODE=1`.
- **NFR-REL-04 (Zero-Shell Startup):** Schema auto-provisions idempotently without manual shell access (`REQ-NF-005`).

## 2. Performance
- **NFR-PERF-01 (Single-Query Read/Decrement):** `GET /api/pastes/:id` performs expiry check, view check, view decrement, and content retrieval in a single SQL statement.
- **NFR-PERF-02 (Indexed Lookups):** Primary key B-tree index on `pastes.id`; partial index on `pastes.expires_at`.
- **NFR-PERF-03 (Minimal Client Bundle):** P0 landing and viewer pages ship zero heavy code-editor bundles; P1 CodeMirror 6 is strictly dynamic-imported (`ssr: false`).
- **NFR-PERF-04 (Bounded Payloads):** Enforce configurable max paste byte size (`1 MB` default in P0) before database insertion to protect serverless memory and DB storage quotas.

## 3. Security
- **NFR-SEC-01 (XSS Elimination):** Never inject unescaped paste text into DOM/HTML (`REQ-SEC-001`); enforce strict `Content-Security-Policy` headers.
- **NFR-SEC-02 (SQL Injection Prevention):** 100% parameterized queries via Drizzle ORM (`REQ-SEC-002`).
- **NFR-SEC-03 (Unpredictable IDs):** Cryptographically random URL-safe IDs (`>= 72` bits entropy) preventing sequential guessing (`REQ-SEC-004`).
- **NFR-SEC-04 (Secret & Log Hygiene):** Zero secrets in VCS (`REQ-SEC-003`); application logs must never print raw paste `content`, passwords, or API tokens.
- **NFR-SEC-05 (Security Headers):** Configure `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` (critical for future `#key` E2EE and unlisted links), `X-Frame-Options: DENY` (except explicit future embed route), and `Strict-Transport-Security`.

## 4. Scalability
- **NFR-SCAL-01 (Stateless Horizontal Scaling):** Zero global mutable request state; every Vercel isolate is interchangeable.
- **NFR-SCAL-02 (Connection Discipline):** HTTP serverless driver / PgBouncer pooling prevents PostgreSQL connection exhaustion under concurrent traffic spikes.
- **NFR-SCAL-03 (Race-Free Concurrency):** Row-level atomic SQL update prevents view-limit bypass under parallel requests (`REQ-NF-002`).

## 5. Accessibility & Responsiveness
- **NFR-A11Y-01:** WCAG 2.1 Level AA compliance (`docs/design/accessibility.md`).
- **NFR-RESP-01:** Full usability across `320px` mobile to `1440px+` desktop viewports with zero horizontal page overflow.

## 6. Maintainability
- **NFR-MAINT-01:** TypeScript `strict: true` with `noUncheckedIndexedAccess` enabled.
- **NFR-MAINT-02:** Strict separation of route handlers, validation, services, and DB repositories.
- **NFR-MAINT-03:** Minimal production dependencies (`docs/operations/dependency-policy.md`) and documented ADRs (`docs/decisions/`).
