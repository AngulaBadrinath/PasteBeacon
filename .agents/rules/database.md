---
trigger: model_decision
description: Apply whenever designing, modifying, or reviewing PostgreSQL schemas, Drizzle queries, migrations, bootstrap logic, or view-count consumption.
---

# Database & Persistence Rules

1. **Never Compromise Persistence:** All paste data must persist in PostgreSQL (Neon) across isolated serverless invocations; zero in-memory fallback stores in production.
2. **Atomic View Consumption Only:** Never use read-check-increment-write logic for `remaining_views`. Always enforce expiry and view limits inside a single atomic `UPDATE ... WHERE ... RETURNING` SQL statement (`ADR-0004`).
3. **Non-Negative Constraint:** Enforce `CHECK (remaining_views IS NULL OR remaining_views >= 0)` at the PostgreSQL schema level.
4. **Zero-Shell Provisioning:** Ensure the deployed application provisions missing P0 schema idempotently via build/CI migrations + `pg_advisory_lock`-guarded runtime bootstrap (`ADR-0006`) without manual SSH commands.
5. **Parameterized SQL Only:** Use Drizzle ORM parameterized query builders for 100% of queries; never concatenate untrusted input into raw SQL strings.
6. **UTC Timestamps:** Store all timestamps as `TIMESTAMPTZ` in UTC and serialize API timestamps with `.toISOString()`.
7. **Deterministic Clock Scope:** Pass `resolveExpiryNow(headers)` (`TEST_MODE=1` + `x-test-now-ms`) strictly into expiry comparisons—never use it to corrupt unrelated system logic.
