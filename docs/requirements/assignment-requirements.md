# Authoritative Aganitha Assignment Requirements (P0)

**Source:** *Take-Home Assignment: Pastebin-Lite* (6 pages, `SRC-18`: `https://drive.google.com/file/d/1SeTKPj3Luqeo4gCmKba9WmcYjmrtpAq7/view`)  
**Inspection Date:** 2026-11-27  
**Priority:** Immutable P0 Baseline — overrides all roadmap enhancements until P0 passes 100% of automated checks.

---

## 1. Functional Requirements (`REQ-F-*`)

| ID | Requirement | Exact Assignment Specification / Terminology |
| :--- | :--- | :--- |
| `REQ-F-001` | Create text paste | User can create a paste containing arbitrary text via UI and `POST /api/pastes`. |
| `REQ-F-002` | Shareable URL | Creating a paste returns a valid `id` and shareable `url` pointing to `/p/<id>` on the deployed domain (e.g. `https://your-app.vercel.app/p/<id>`). |
| `REQ-F-003` | View paste (HTML) | Visiting `GET /p/:id` returns HTTP `200` HTML containing the paste content when available (without consuming an API view — `OQ-001`), and HTTP `404` when unavailable. |
| `REQ-F-004` | Health check route | `GET /api/healthz` always returns HTTP `200` with valid JSON (`{"ok": true}` when persistence is reachable; `{"ok": false}` when unavailable — `OQ-003`), responds quickly, and reflects persistence accessibility. |
| `REQ-F-005` | `POST /api/pastes` validation | Request JSON accepts `content` (required, non-empty, non-whitespace-only string — `OQ-005`; original characters preserved), `ttl_seconds` (optional, integer `>= 1`), `max_views` (optional, integer `>= 1`). Invalid input returns `4xx` status with a JSON error body. |
| `REQ-F-006` | `POST /api/pastes` response | Returns HTTP `2xx` JSON with `{ "id": "<string>", "url": "https://<domain>/p/<id>" }` and `Content-Type: application/json`. |
| `REQ-F-007` | `GET /api/pastes/:id` response | Returns HTTP `200` JSON: `{ "content": "<string>", "remaining_views": <int|null>, "expires_at": "<ISO-8601|null>" }`. `remaining_views` may be `null` if unlimited; `expires_at` may be `null` if no TTL. |
| `REQ-F-008` | API view counting | Each successful `GET /api/pastes/:id` fetch counts as a view and decrements remaining views. |
| `REQ-F-009` | Unavailable API response | Missing paste, expired paste, or view-limit-exceeded paste on `GET /api/pastes/:id` must return HTTP `404` with a JSON response. |
| `REQ-F-010` | Exact view-limit behaviour | `max_views = 1`: 1st API fetch -> `200`, 2nd API fetch -> `404`. `max_views = 2`: two successful fetches -> `200`, 3rd fetch -> `404`. Final permitted fetch must return content successfully; no negative remaining view counts. |
| `REQ-F-011` | Time-based expiry (TTL) | Paste with `ttl_seconds` is available before expiry and returns `404` after expiry. |
| `REQ-F-012` | Combined constraints | When both `ttl_seconds` and `max_views` are present, the paste becomes unavailable (`404`) as soon as **either** constraint triggers (first constraint wins). |
| `REQ-F-013` | Deterministic time (`TEST_MODE=1`) | When env `TEST_MODE=1` is set, request header `x-test-now-ms: <milliseconds since epoch>` must be treated as the current time **for expiry logic only**. When the header is absent, use real system time. |
| `REQ-F-014` | Core Web UI flows | Users can create a paste via the UI, view a paste via the shared link, and see clear errors for invalid input and unavailable/expired pastes. |

---

## 2. Non-Functional Requirements (`REQ-NF-*`)

| ID | Requirement | Specification |
| :--- | :--- | :--- |
| `REQ-NF-001` | Durable serverless persistence | Persistence must survive separate serverless requests (PostgreSQL/Redis/KV). Must not rely on in-memory storage or global mutable request state. |
| `REQ-NF-002` | Atomic concurrent view enforcement | Must not serve a paste beyond its `max_views` constraints under small concurrent load; no negative `remaining_views`. |
| `REQ-NF-003` | JSON Content-Type discipline | All API responses (success and error) return valid JSON with `Content-Type: application/json`. |
| `REQ-NF-004` | Reasonable response latency | `/api/healthz` and paste routes complete cleanly within serverless and grader timeouts. |
| `REQ-NF-005` | Zero-shell deployment startup | Deployed app starts successfully without manual database migrations or shell access. |

---

## 3. Security Requirements (`REQ-SEC-*`)

| ID | Requirement | Specification |
| :--- | :--- | :--- |
| `REQ-SEC-001` | Safe HTML rendering (XSS prevention) | `GET /p/:id` must render arbitrary paste content safely with **no script execution**. |
| `REQ-SEC-002` | Parameterized database access | All database queries use parameterized ORM/SQL to prevent SQL injection. |
| `REQ-SEC-003` | No committed secrets | Zero secrets, tokens, or credentials committed to the git repository. |
| `REQ-SEC-004` | Unpredictable paste IDs | Paste IDs must use cryptographically random URL-safe tokens (e.g., NanoID/CSPRNG) to prevent sequential ID enumeration. |

---

## 4. Coding & Repository Requirements (`REQ-REPO-*`)

Automatically checked before functional tests run (Page 6 of PDF):

| ID | Requirement | Specification |
| :--- | :--- | :--- |
| `REQ-REPO-001` | Root `README.md` | Must exist at repository root and contain: (a) short project description, (b) instructions to run locally, (c) note describing persistence layer, (d) important design decisions. |
| `REQ-REPO-002` | Non-empty source code | Repository must contain actual source code (not only build artifacts). *(Applies at P0 implementation phase — Prompt 02+).* |
| `REQ-REPO-003` | No hardcoded `localhost` URLs | No hardcoded absolute URLs pointing to `localhost` in committed code. |
| `REQ-REPO-004` | Standard install & start commands | Project installs and starts using standard commands documented in `README.md` (`npm install`, `npm run build`, `npm start` / `npm run dev`). |
| `REQ-REPO-005` | Public Git repo + Deployed Vercel URL | Submission delivers deployed URL (`https://...vercel.app`), public git repository URL, and short notes. |
