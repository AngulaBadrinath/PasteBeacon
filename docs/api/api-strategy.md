# API Strategy & Conventions

**Version:** 0.1.0 (Foundation)  
**Decision Reference:** [ADR-0002](file:///c:/PasteBeacon/docs/decisions/ADR-0002-assessment-compatible-api-contract.md), [ADR-0010](file:///c:/PasteBeacon/docs/decisions/ADR-0010-api-and-integration-extensibility.md)

---

## 1. Two-Track Versioning Strategy

1. **Unversioned P0 Assessment Contract (`/api/healthz`, `/api/pastes`, `/api/pastes/:id`):**
   - Permanently preserved with **exact** request/response shapes defined in [mandatory-contract.md](file:///c:/PasteBeacon/docs/api/mandatory-contract.md).
   - Never introduce breaking schema changes or mandatory auth headers to these P0 routes.
2. **Versioned Platform API (`/api/v1/*`, introduced in P4):**
   - All advanced workspace, collection, revision, token, and webhook endpoints live under `/api/v1/`.
   - Documented via OpenAPI 3.1 generated directly from Zod schemas (`zod-to-openapi` or equivalent).

---

## 2. Request & Response Standards

- **Content-Type:** All `/api/*` endpoints strictly consume and return `application/json; charset=utf-8` (except future `/raw` text endpoints).
- **Malformed JSON Handling:** Invalid JSON bodies must return `400 Bad Request` JSON (`{"error": "Invalid JSON body"}`), never HTML 500 error pages.
- **Standard Error Envelope:**
  - *P0 Compatible:* `{ "error": "<human-readable message>", "details"?: [...] }` (preserves clean JSON error structure).
  - *P4+ v1 Envelope:* `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "requestId": "..." } }`.
- **Caching:** Dynamic paste endpoints always return `Cache-Control: no-store, max-age=0`.

---

## 3. Authentication, Rate Limiting & Pagination (P2–P4 Roadmap)

- **Authentication (P2/P4):**
  - Browser sessions: `HttpOnly`, `Secure`, `SameSite=Lax` session cookies + CSRF origin check on state-changing routes.
  - Programmatic API: `Authorization: Bearer pb_pat_<prefix>_<secret>` Personal Access Tokens stored as SHA-256 hashes with explicit scopes (`pastes:read`, `pastes:write`, `pastes:delete`, `collections:write`, `webhooks:manage`).
- **Rate Limiting (P4/P6):** Sliding-window limits per IP (anonymous) and per token/user ID (authenticated), returning `429 Too Many Requests` with `Retry-After` and `X-RateLimit-*` headers. Implemented behind a `RateLimiter` interface (in-process/Postgres or optional Upstash Redis).
- **Idempotency (P4):** Support optional `Idempotency-Key` header on `/api/v1/pastes` and webhook retries to prevent duplicate creation on flaky CI networks.
- **Pagination (P2/P4):** Cursor-based pagination (`?cursor=<opaque>&limit=20`, max `100`) on list/search endpoints for stable performance under concurrent inserts.
