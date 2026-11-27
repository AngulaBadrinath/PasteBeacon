---
name: api-contract-validation
description: Validates Next.js API Route Handlers, Zod schemas, HTTP status codes, Content-Type headers, and JSON error payloads against PasteBeacon API contracts. Use when building or testing API routes.
---

# API Contract Validation

## Purpose
Ensure every PasteBeacon API route strictly conforms to [mandatory-contract.md](../../../docs/api/mandatory-contract.md) and [api-strategy.md](../../../docs/api/api-strategy.md).

## When to Invoke
- Implementing or modifying `/api/healthz`, `/api/pastes`, `/api/pastes/:id`, or future `/api/v1/*` routes.
- Authoring API contract tests.

## Inputs Required
- Route handler code, Zod validation schemas, and contract test specs.

## Step-by-Step Workflow
1. Enforce `export const dynamic = "force-dynamic"` and `Cache-Control: no-store, max-age=0` on dynamic paste/health endpoints.
2. Safely parse JSON body in `try/catch`, returning `400` JSON on malformed JSON.
3. Validate payload via strict Zod schema (`content` non-empty string within byte limit; optional `ttl_seconds` & `max_views` integers `>= 1`).
4. Derive canonical share `url` dynamically from `NEXT_PUBLIC_APP_URL` or request headers—never hardcode `localhost`.
5. Verify every success and error response returns `Content-Type: application/json` and exact expected fields (`remaining_views: int|null`, `expires_at: ISO|null`).

## Verification Checklist
- [ ] `GET /api/healthz` returns `200` + `{"ok": true}` when DB is healthy.
- [ ] All invalid inputs return `4xx` JSON; missing/expired/exhausted pastes return `404` JSON.
- [ ] `TEST_MODE=1` honors `x-test-now-ms` for expiry logic only.

## Failure Conditions
- Returning HTML error pages on API routes, mutating P0 JSON keys, or leaking stack traces.

## Expected Output
Compliant route handlers and passing `tests/contract/` suite.
