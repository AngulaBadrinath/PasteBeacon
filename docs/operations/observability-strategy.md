# Observability Strategy

**Version:** 0.1.0 (Foundation)  
**Cost Guardrail:** Zero paid monitoring/APM SaaS required in P0–P2 (`ADR-0012`).

---

## 1. P0 Observability Baseline (Zero Paid Services)
- **Vercel Built-In Runtime Logs & Analytics:** Captures function invocations, HTTP status codes, cold-start durations, and unhandled exceptions at `$0` on Hobby.
- **Structured JSON Logger (`src/lib/logger.ts`):**
  - Emits single-line JSON logs to `stdout`/`stderr`: `{"ts", "level", "requestId", "route", "status", "durationMs", "pasteId"?, "errorCode"?}`.
  - **Strict Privacy Filter:** NEVER logs `content`, request bodies, `DATABASE_URL`, cookies, passwords, or authorization headers (`THR-13`).
- **Health Endpoint (`GET /api/healthz`):** Executes lightweight `SELECT 1` against Neon PostgreSQL with bounded timeout; surfaces persistence health immediately to deployment smoke checks and uptime monitors.

## 2. P4–P6 Scaling Observability (Optional)
- **OpenTelemetry (`@vercel/otel`):** Instrument `paste.create`, `paste.fetch_api`, and `db.atomic_consume` custom spans when profiling live latency bottlenecks.
- **Error Tracking (Optional Sentry Free Tier):** Add only in P4+ behind optional `SENTRY_DSN`; application must boot and run cleanly when unset.
- **Rate-Limit & Abuse Metrics (P6):** Aggregate anonymized 429/404 counts without storing raw IP addresses indefinitely or exposing private paste contents.
