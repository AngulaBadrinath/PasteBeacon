---
name: postgres-atomic-view-consumption
description: Implements and verifies single-statement atomic SQL view-limit consumption and TTL enforcement in PostgreSQL. Use when writing or auditing paste retrieval and view-counting database queries.
---

# PostgreSQL Atomic View Consumption

## Purpose
Guarantee exact `max_views` and TTL enforcement under concurrent serverless requests with zero negative counts or TOCTOU race conditions.

## When to Invoke
- Writing or reviewing `src/db/repositories/paste-repo.ts` or any query that reads/decrements paste views.
- Debugging view-limit edge cases (`max_views = 1`, `max_views = 2`, combined TTL + views).

## Inputs Required
- [database-strategy.md](../../../docs/architecture/database-strategy.md) and [ADR-0004](../../../docs/decisions/ADR-0004-atomic-view-consumption.md).
- Paste `id` and request `now: Date` (resolved via deterministic clock helper).

## Step-by-Step Workflow
1. Use a single atomic `UPDATE ... SET remaining_views = CASE WHEN remaining_views IS NOT NULL THEN remaining_views - 1 ELSE NULL END ... WHERE id = $1 AND (expires_at IS NULL OR expires_at > $2) AND (remaining_views IS NULL OR remaining_views > 0) RETURNING ...`.
2. Map an empty `RETURNING` row array directly to `null` / `NotFound` (`404`).
3. Ensure `expires_at` comparison uses `expires_at > $now` (so `now >= expires_at` is treated as expired).
4. Never perform a separate `SELECT` followed by an in-memory decrement and `UPDATE`.

## Verification Checklist
- [ ] Single SQL roundtrip handles expiry check, view check, decrement, and content fetch.
- [ ] `max_views = 1` succeeds once (`remaining_views: 0`) and returns `404` on second call.
- [ ] Parallel concurrency test (`15+` simultaneous requests) never exceeds `max_views`.

## Failure Conditions
- Read-check-increment-write race condition or negative `remaining_views`.

## Expected Output
Race-free repository implementation verified by passing concurrency integration tests.
