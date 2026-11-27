# Database Strategy & Atomic Concurrency Design

**Version:** 0.1.0 (Foundation)  
**Decision References:** [ADR-0003](file:///c:/PasteBeacon/docs/decisions/ADR-0003-postgresql-primary-storage.md), [ADR-0004](file:///c:/PasteBeacon/docs/decisions/ADR-0004-atomic-view-consumption.md)

---

## 1. Critical Invariant: Atomic View-Count Consumption

A non-atomic `SELECT -> check in JS -> UPDATE remaining_views = remaining_views - 1` sequence fails under concurrent load: two simultaneous requests both read `remaining_views = 1`, both succeed, and either serve the paste twice or decrement to `-1`.

### 1.1 Exact SQL Atomic Pattern (PostgreSQL Single-Statement Guard)

For `GET /api/pastes/:id` (passing `now = new Date(nowMs)`):

```sql
UPDATE pastes
SET
  remaining_views = CASE
    WHEN remaining_views IS NOT NULL THEN remaining_views - 1
    ELSE NULL
  END,
  updated_at = NOW()
WHERE id = $1
  AND (expires_at IS NULL OR expires_at > $2)
  AND (remaining_views IS NULL OR remaining_views > 0)
RETURNING
  id,
  content,
  remaining_views,
  expires_at;
```

### 1.2 Why This Guarantees Correctness Under Concurrency
1. **Row-Level Lock (`READ COMMITTED`):** PostgreSQL acquires an exclusive row lock on the matching `pastes` row before evaluating and updating `remaining_views`.
2. **Re-Evaluation After Lock:** If Request A and Request B arrive simultaneously for a paste with `remaining_views = 1`:
   - Request A acquires the row lock, matches `remaining_views > 0`, decrements `remaining_views` to `0`, and `RETURNING` emits the row (`remaining_views = 0`, HTTP `200`).
   - Request B blocks briefly on the row lock, then PostgreSQL re-evaluates the `WHERE` predicate against Request A's committed row (`remaining_views = 0`), finds `remaining_views > 0` is **false**, updates `0` rows, and returns empty result -> **HTTP `404`**.
3. **Database `CHECK` Constraint Backstop:** `CHECK (remaining_views IS NULL OR remaining_views >= 0)` guarantees at the storage engine level that `remaining_views` can never become negative.
4. **Single-Roundtrip Performance:** Checking expiry (`expires_at > $2`), checking remaining views (`remaining_views > 0`), decrementing, and reading `content` all execute in **one** SQL roundtrip—critical for serverless latency on Neon.

### 1.3 Read-Only Availability Check (`GET /p/:id` — `OQ-001` Accepted)
Per `OQ-001` (Accepted), `GET /p/:id` checks paste availability (TTL and `remaining_views`) **without** decrementing `remaining_views`:
```sql
SELECT id, content, remaining_views, expires_at
FROM pastes
WHERE id = $1
  AND (expires_at IS NULL OR expires_at > $2)
  AND (remaining_views IS NULL OR remaining_views > 0);
```

---

## 2. Serverless Connection & Pooling Strategy

- **Runtime Driver:** `@neondatabase/serverless` HTTP query mode (`neon(process.env.DATABASE_URL)` + `drizzle-orm/neon-http`) for stateless P0–P2 request handlers, avoiding persistent TCP socket exhaustion across ephemeral Vercel isolates (`SRC-14`, `SRC-17`).
- **Session/Lock Caveat:** The Neon HTTP driver (`neon()`) executes single stateless HTTP queries or non-interactive `sql.transaction([...])` batches; it does **not** support session-level `pg_advisory_lock` across separate HTTP calls. When serialization is needed (e.g., blank-DB cold-start bootstrap), use transaction-scoped `pg_advisory_xact_lock` inside a single `sql.transaction([...])` call (`ADR-0006`).
- **Connection Pooling:** Configure `DATABASE_URL` with Neon's `-pooler` endpoint for serverless runtime queries, and optionally provide `DATABASE_URL_UNPOOLED` (direct port 5432) for CLI/CI migrations (`drizzle-kit`).
- **Cold-Start Resilience:** Neon Free Tier suspends inactive compute after 5 minutes (`SRC-14`). The HTTP driver handles wake-up transparently; `/api/healthz` uses a lightweight `SELECT 1` with a bounded timeout (`3000ms`) and returns HTTP `200` `{"ok": false}` when unavailable (`OQ-003`).

---

## 3. Backup, Recovery & Disaster Resilience

- **Neon Instant Point-in-Time Restore:** Free tier provides a **6-hour** history window (`SRC-14`) for instant branch/restore recovery; Neon Launch/Scale tiers extend PITR to 7–30 days for future production growth.
- **Schema Source of Truth:** All DDL changes live in version-controlled Drizzle migrations under `drizzle/` and `src/db/schema.ts`, enabling one-command re-provisioning on any fresh PostgreSQL instance.
