# Acceptance Criteria (P0 Assessment & Foundation)

**Version:** 0.1.0 (Foundation)

---

## 1. API & Persistence Acceptance Criteria (P0)

### AC-01: Health Check (`GET /api/healthz`)
- Given a healthy PostgreSQL connection, `GET /api/healthz` returns HTTP `200`, `Content-Type: application/json`, and `{"ok": true}` within `< 2000ms` (warm).
- Given an unreachable database, `GET /api/healthz` handles the error gracefully without crashing or leaking credentials/internal errors, returning HTTP `200`, `Content-Type: application/json`, and `{"ok": false}` (`OQ-003` Accepted).

### AC-02: Paste Creation (`POST /api/pastes`)
- Valid payload `{"content": "hello", "ttl_seconds": 60, "max_views": 5}` returns `2xx` (`201` or `200`) JSON with non-empty string `id` and `url` matching `^https?://[^/]+/p/<id>$` on the request's domain. Original characters (including leading/trailing spaces/newlines) of valid content are preserved verbatim (`OQ-005`).
- Omitting `ttl_seconds` and `max_views` succeeds with unlimited views and no expiry.
- Invalid payloads (`content: ""`, `content: "   "` whitespace-only, missing `content`, `content: 123`, `ttl_seconds: 0`, `ttl_seconds: -5`, `ttl_seconds: 1.5`, `max_views: 0`, malformed JSON) return HTTP `400` with `{"error": "..."}` JSON.

### AC-03: Paste Retrieval (`GET /api/pastes/:id`)
- Fetching a valid unlimited paste returns `200` JSON: `{"content": "...", "remaining_views": null, "expires_at": null}`.
- Fetching a paste with `max_views = 2`:
  - 1st fetch returns `200` with `remaining_views: 1`.
  - 2nd fetch returns `200` with `remaining_views: 0`.
  - 3rd fetch returns `404` JSON.
- Fetching a paste with `max_views = 1`:
  - 1st fetch returns `200` with `remaining_views: 0`.
  - 2nd fetch returns `404` JSON.
- Fetching a non-existent ID returns `404` JSON.

### AC-04: Concurrent View Enforcement
- Firing 10 parallel `GET /api/pastes/:id` requests against a paste with `max_views = 2` results in **at most 2** (specifically 2) HTTP `200` responses and 8 HTTP `404` responses; database `remaining_views` never drops below `0`.

### AC-05: Deterministic Time (`TEST_MODE=1`)
- With `TEST_MODE=1`, creating a paste with `ttl_seconds = 60` at `T0` and sending `GET /api/pastes/:id` with header `x-test-now-ms: T0 + 59000` returns `200`.
- Sending `x-test-now-ms: T0 + 60000` (or `T0 + 61000`) returns `404`.
- With `TEST_MODE` unset/disabled, `x-test-now-ms` header is ignored and real system clock is used.

### AC-06: Combined Constraints
- A paste created with `ttl_seconds = 60` and `max_views = 5`:
  - If 5 views occur within 10s, the 6th request at 11s returns `404`.
  - If 1 view occurs at 10s and time advances past 60s (`x-test-now-ms`), the 2nd request returns `404`.

### AC-07: Safe HTML Viewing (`GET /p/:id`)
- Available paste returns HTTP `200`, `Content-Type: text/html; charset=utf-8`, containing the exact paste text safely escaped.
- Creating a paste containing `<script>window.__xss=true</script><img src=x onerror="window.__xss=true">` and opening `/p/<id>` in Playwright yields `window.__xss === undefined` and renders the literal payload text visibly.
- Unavailable/expired/exhausted paste returns HTTP `404` HTML.

### AC-08: Repository & Zero-Shell Deployment
- Freshly deployed Vercel instance backed by an empty Neon database serves `GET /api/healthz` and `POST /api/pastes` cleanly with zero manual migration commands run over SSH.
- No committed `localhost` absolute URLs or secrets exist in source files.
