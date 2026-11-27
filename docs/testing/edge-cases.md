# Edge Cases Catalogue

**Version:** 0.1.0 (Foundation)

---

## 1. Input & Payload Edge Cases
- **Empty vs. Unicode / Multi-line / Emoji / Null-byte Text:** `content` containing UTF-8 emojis, CJK, CRLF/LF newlines, leading/trailing spaces, tabs, or HTML tags round-trips verbatim. Whitespace-only strings and `\u0000` null bytes (rejected by PostgreSQL `text`) are rejected cleanly at Zod validation with HTTP `400` JSON.
- **Type Coercion Traps:** Reject `"ttl_seconds": "60"` (string), `"ttl_seconds": 60.5` (float), `"ttl_seconds": true`, `"ttl_seconds": null` (explicitly invalid under strict contract; omit optional fields instead).
- **Malformed JSON:** Trailing commas, truncated JSON, empty request body -> return `400` JSON, never `500`.
- **Wrong Content-Type:** Non-JSON POST -> return `415` JSON error (`Content-Type must be application/json`).

## 2. Time & Expiry Edge Cases
- **`TEST_MODE=1` Header Validation:** Non-numeric, negative, NaN, or float `x-test-now-ms` header -> ignore or fall back cleanly without crashing.
- **Exact Boundary (`now === expires_at`):** Treated as expired (`now >= expires_at` -> `404`).
- **Clock Skew / Huge `ttl_seconds`:** Cap or safely clamp `ttl_seconds` against JS `Date` max (`8.64e15` ms) / PostgreSQL `timestamptz` range (e.g., max `ttl_seconds = 315_360_000` ~ 10 years, or validate integer overflow so `new Date(...)` never yields `Invalid Date`).

## 3. View Limit & Routing Edge Cases
- **Long or Special `:id` Params:** URL-encoded `%20`, SQLi strings, `..` path traversal attempts -> return clean `404` JSON/HTML.
- **`HEAD` Requests on `/p/:id`:** Must not consume views if crawlers issue `HEAD`.
- **Browser Prefetch (`Purpose: prefetch` / `Next-Router-Prefetch`):** Disable `<Link prefetch>` on `/p/[id]` links in creation success UI so Next.js client router does not silently prefetch and burn a `max_views = 1` paste!
