# Concurrency & Load Testing Plan & Results

**Version:** 0.2.0 (Prompt 04 — Verified Against Live Neon PostgreSQL)

---

## 1. Primary Concurrency Target (`REQ-NF-002`)
Verify atomic single-statement SQL view consumption:
```sql
WHERE id = $1
  AND (expires_at IS NULL OR expires_at > $2)
  AND (remaining_views IS NULL OR remaining_views > 0)
```
Executed against live Neon PostgreSQL in [tests/integration/paste-concurrency.test.ts](file:///c:/PasteBeacon/tests/integration/paste-concurrency.test.ts) and [tests/integration/api-live.test.ts](file:///c:/PasteBeacon/tests/integration/api-live.test.ts) (`--no-file-parallelism` across files so each 25-request batch tests server/DB concurrency cleanly without 3 parallel Vitest workers saturating Neon Free Tier TLS sockets).

---

## 2. Live Neon PostgreSQL Concurrency Results

| Scenario | Configured Limit | Total Concurrent Requests | HTTP `200` / Success | HTTP `404` / Null | Final DB `remaining_views` | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Service-level race (`paste-concurrency.test.ts`) | `max_views = 1` | `25` | `1` | `24` | `0` | **Passed** |
| Service-level race (`paste-concurrency.test.ts`) | `max_views = 5` | `25` | `5` (`[0,1,2,3,4]`) | `20` | `0` | **Passed** |
| HTTP Route `GET /api/pastes/:id` (`api-live.test.ts`) | `max_views = 1` | `25` | `1` | `24` | `0` | **Passed** |
| HTTP Route `GET /api/pastes/:id` (`api-live.test.ts`) | `max_views = 5` | `25` | `5` | `20` | `0` | **Passed** |
| HTTP Route `GET /api/pastes/:id` (`api-live.test.ts`) | `Unlimited (null)` | `25` | `25` | `0` | `NULL` | **Passed** |
| Isolated schema cold-start bootstrap (`inspect-neon.ts`) | `pg_advisory_xact_lock` | `10` parallel tx | `10` | `0` | Schema + index created cleanly | **Passed** |
