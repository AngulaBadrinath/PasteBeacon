---
name: concurrency-and-load-testing
description: Executes parallel request stress tests to verify atomic view-limit enforcement, deterministic expiry boundaries, and cold-start bootstrap safety. Use when testing view limits or database concurrency.
---

# Concurrency and Load Testing

## Purpose
Prove empirically that `max_views` cannot be exceeded and `remaining_views` never becomes negative under concurrent serverless traffic (`REQ-NF-002`).

## When to Invoke
- Implementing or modifying atomic SQL view-consumption queries or `src/db/bootstrap.ts`.
- Running Release Gate 1 verification.

## Inputs Required
- Running app or test DB + [concurrency-testing.md](../../../docs/testing/concurrency-testing.md).

## Step-by-Step Workflow
1. Create a paste with `max_views = 1` (and separately `max_views = 5`).
2. Fire `15–25` simultaneous `GET /api/pastes/:id` requests using `Promise.all` so requests contend on the same DB row.
3. Assert exact HTTP status counts (`1` × `200` + `N-1` × `404` for `max_views = 1`; `5` × `200` + `N-5` × `404` for `max_views = 5`).
4. Inspect PostgreSQL row directly to assert `remaining_views === 0` (never `< 0`).
5. Run parallel `ensureSchemaReady()` cold-start bootstrap test against a clean schema.

## Verification Checklist
- [ ] Zero over-serves across repeated concurrency trials.
- [ ] `remaining_views` never negative.
- [ ] Concurrent bootstrap produces zero DDL lock errors.

## Failure Conditions
- Any trial serving `> max_views` responses or crashing with HTTP `500` lock errors.

## Expected Output
Logged concurrency test execution results confirming atomic SQL enforcement.
