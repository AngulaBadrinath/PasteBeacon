# Request Lifecycle Architecture

**Version:** 0.2.0 (Prompt 03 — P0 Core Implemented)

---

## 1. `POST /api/pastes` Flow
1. Check `Content-Type` includes `application/json` (otherwise `415`).
2. Parse JSON safely (malformed JSON -> `400`).
3. Validate payload via `validateCreatePastePayload` (`src/lib/validation/paste.ts`):
   - Reject empty or whitespace-only `content`, null bytes, non-strings, invalid/decimal/negative `ttl_seconds` or `max_views`, and `null` optional fields (`400`).
   - Preserve all original characters of valid `content` verbatim.
4. Resolve `effectiveExpiryNow = resolveExpiryNow(request.headers)` (`TEST_MODE=1` + `x-test-now-ms` when valid, else real clock).
5. `createPaste()` computes `expires_at = effectiveExpiryNow + ttl_seconds * 1000` (when `ttl_seconds` set), initializes `remaining_views = max_views ?? null`, sets `created_at`/`updated_at` to actual system time, generates a 128-bit CSPRNG ID (`generatePasteId()`), and inserts into PostgreSQL via `insertPasteRecord()` (calling `ensureSchemaReady()` once per warm isolate, retrying up to 5 times on SQLSTATE `23505`).
6. Resolve canonical origin safely via `resolveApplicationOrigin(request)` and return HTTP `201` `{ id, url }` with `Cache-Control: no-store`.

---

## 2. `GET /api/pastes/:id` Flow (Atomic View Consumption)
1. Resolve `effectiveExpiryNow = resolveExpiryNow(request.headers)`.
2. Short-circuit invalid ID formats (`!isValidPasteIdFormat(id)`) to HTTP `404` JSON.
3. Call `ensureSchemaReady()` and execute single-statement atomic SQL `UPDATE pastes SET remaining_views = CASE ... END WHERE id = $1 AND (expires_at IS NULL OR expires_at > $2) AND (remaining_views IS NULL OR remaining_views > 0) RETURNING ...`.
4. Return HTTP `200` `{ content, remaining_views, expires_at }` (`Cache-Control: no-store`), `404` JSON if no row matched, or `503` JSON if PostgreSQL is unreachable.

---

## 3. `GET /p/:id` Flow (Non-Consuming Safe HTML)
1. `export const dynamic = "force-dynamic"` + `Cache-Control: no-store` + `X-Robots-Tag: noindex, nofollow`.
2. Resolve `effectiveExpiryNow = resolveExpiryNow(await headers())`.
3. Call `getPasteForHtmlView()` (`SELECT ... WHERE id = $1 AND (expires_at IS NULL OR expires_at > $2) AND (remaining_views IS NULL OR remaining_views > 0)`) — **never decrements `remaining_views`**.
4. If unavailable -> `notFound()` returning HTTP `404` HTML (`not-found.tsx`).
5. If available -> render React-escaped `<pre><code>{paste.content}</code></pre>` (`PasteViewer`).
