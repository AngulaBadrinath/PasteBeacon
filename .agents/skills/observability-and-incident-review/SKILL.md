---
name: observability-and-incident-review
description: Implements privacy-safe structured JSON logging, health probes, and incident triage/postmortem workflows. Use when adding logging, health checks, or diagnosing production issues.
---

# Observability and Incident Review

## Purpose
Provide clear operational visibility into PasteBeacon's latency, errors, and database health without leaking user paste contents or requiring paid APM subscriptions (`docs/operations/observability-strategy.md`).

## When to Invoke
- Implementing `src/lib/logger.ts` or `/api/healthz`.
- Triaging SEV-1/SEV-2 incidents (`docs/operations/incident-response.md`).

## Inputs Required
- Route handlers, Vercel runtime logs, and `/api/healthz` output.

## Step-by-Step Workflow
1. Emit structured single-line JSON logs (`ts`, `level`, `requestId`, `route`, `status`, `durationMs`, `errorCode`).
2. Explicitly scrub/exclude `content`, request bodies, `DATABASE_URL`, passwords, and auth headers from all logs.
3. Keep `/api/healthz` fast (`SELECT 1` with bounded timeout) and safe on DB errors.
4. During incidents, follow `incident-response.md`: verify `/api/healthz`, roll back bad deploy in Vercel, use Neon PITR if data corruption occurred, and add regression tests.

## Verification Checklist
- [ ] Zero paste `content` or credentials appear in log output during tests.
- [ ] `/api/healthz` gracefully returns structured JSON when DB is unreachable.

## Failure Conditions
- Logging raw request payloads/secrets or adding mandatory paid APM dependencies in P0–P3.

## Expected Output
Privacy-safe structured logs, resilient health check, or documented incident postmortem.
