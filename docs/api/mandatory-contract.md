# Mandatory P0 API & Route Contract

**Status:** Authoritative Specification (Immutable during P0)  
**Source:** Assignment PDF Pages 2–5 (`SRC-18`)

---

## 1. `GET /api/healthz`

- **Purpose:** Verify service availability and live persistence-layer connectivity.
- **Success Response (`200 OK`, `Content-Type: application/json`):**
```json
{
  "ok": true
}
```
- **Failure Behaviour (`200 OK`, `Content-Type: application/json`):** If the database is unreachable or times out, return HTTP `200` with `{"ok": false}` (`OQ-003` Accepted). Never expose database credentials or internal error details, and never throw unhandled non-JSON exceptions.

---

## 2. `POST /api/pastes`

- **Purpose:** Create a new text paste with optional TTL and view-count constraints.
- **Request Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "content": "string",
  "ttl_seconds": 60,
  "max_views": 5
}
```
- **Validation Rules (Strict):**
  - `content`: **required**, string, non-empty and non-whitespace-only (`content.trim().length >= 1` — `OQ-005` Accepted; all original characters of valid content preserved verbatim; null bytes `\u0000` rejected cleanly). No arbitrary character cap is enforced by default (optional `MAX_PASTE_BYTES` env var supported; Vercel Serverless platform imposes a `4.5 MB` request body limit).
  - `ttl_seconds`: **optional** (omit or `undefined` — reject `null`, strings, floats, or `< 1`). Must be an integer `>= 1`.
  - `max_views`: **optional** (omit or `undefined` — reject `null`, strings, floats, or `< 1`). Must be an integer `>= 1`.
  - Non-JSON `Content-Type` returns HTTP `415` (`4xx`) JSON; invalid JSON or field validation failures return HTTP `400` (`4xx`) JSON:
```json
{
  "error": "Validation failed",
  "details": ["ttl_seconds must be an integer >= 1"]
}
```
- **Success Response (`201 Created`, `Content-Type: application/json`):**
```json
{
  "id": "V1StGXR8_Z5jd",
  "url": "https://your-app.vercel.app/p/V1StGXR8_Z5jd"
}
```
- **URL Construction Rule:** Never hardcode `localhost`. Derive origin dynamically from `NEXT_PUBLIC_APP_URL` (if explicitly configured) or the incoming request's `x-forwarded-proto` + `host` / `request.url` origin.

---

## 3. `GET /api/pastes/:id`

- **Purpose:** Fetch paste content and metadata via API; **every successful fetch counts as 1 view**.
- **Deterministic Clock Header (When `TEST_MODE=1`):**
  - `x-test-now-ms: <milliseconds since epoch>` (integer >= 0). Used for **expiry logic only**. Ignored if `TEST_MODE !== "1"` or if header is absent/invalid.
- **Success Response (`200 OK`, `Content-Type: application/json`):**
```json
{
  "content": "string",
  "remaining_views": 4,
  "expires_at": "2026-01-01T00:00:00.000Z"
}
```
  - `remaining_views`: non-negative integer (`0` on the final permitted view) or `null` if `max_views` was not set.
  - `expires_at`: ISO-8601 UTC string (`YYYY-MM-DDTHH:mm:ss.sssZ`) or `null` if `ttl_seconds` was not set.
- **Unavailable Response (`404 Not Found`, `Content-Type: application/json`):**
  Returned identically for missing paste, expired paste (`now >= expires_at`), or exhausted view limit (`remaining_views === 0` prior to fetch):
```json
{
  "error": "Paste not found or no longer available"
}
```

---

## 4. `GET /p/:id`

- **Purpose:** Human-readable HTML view of the paste. Checks availability (TTL and `remaining_views`) **without** consuming an API view (`OQ-001` Accepted).
- **Success Response (`200 OK`, `Content-Type: text/html; charset=utf-8`):**
  - Renders paste `content` safely escaped inside `<pre><code>` with **zero script execution**.
- **Unavailable Response (`404 Not Found`, `Content-Type: text/html; charset=utf-8`):**
  - Renders clean unavailable/expired HTML page with HTTP status `404`.
- **Caching:** `Cache-Control: no-store, max-age=0`.
