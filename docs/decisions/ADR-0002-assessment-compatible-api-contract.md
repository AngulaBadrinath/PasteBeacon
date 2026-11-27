# ADR-0002: Assessment-Compatible API Contract

**Status:** Accepted (P0 Foundation; OQ-001, OQ-003, OQ-005 Resolved)  
**Date:** 2026-11-27  
**Owner:** Principal Product & Architecture Agent

## Context
The authoritative Aganitha assignment (`SRC-18`) requires exact route paths (`GET /api/healthz`, `POST /api/pastes`, `GET /api/pastes/:id`, `GET /p/:id`), exact JSON keys, strict `4xx`/`404` error handling, and zero hardcoded `localhost` URLs.

## Decision
Treat the P0 route paths and JSON schemas as an **immutable compatibility contract** with the following resolved clarifications:
- `OQ-001` (Accepted): Only successful `GET /api/pastes/:id` requests consume views; `GET /p/:id` checks availability and renders HTML without consuming an API view.
- `OQ-003` (Accepted): `GET /api/healthz` always returns HTTP `200` with JSON (`{"ok": true}` when PostgreSQL is reachable; `{"ok": false}` when unavailable).
- `OQ-005` (Accepted): Reject whitespace-only `content` at validation time (`content.trim().length > 0`), preserving all original characters of valid content verbatim.

All future expanded platform APIs (`P4+`) will mount under `/api/v1/*` without modifying or breaking P0 endpoints.

## Alternatives Considered
- **Prefix P0 routes with `/api/v1/`:** Immediately fails automated grader checks expecting `/api/pastes`.
- **Mutate P0 JSON payloads with extra wrapper envelopes (`{data: ...}`):** Violates grader schema expectations.

## Consequences & Trade-Offs
- **Positive:** Guarantees backward compatibility for assessment and future `curl` scripts while allowing clean OpenAPI evolution under `/api/v1`.
- **Trade-Off:** Two API namespaces coexist once P4 launches (`legacy/core P0` + `v1`).

## Security & Operational Implications
- Strict Zod input validation on `POST /api/pastes`, dynamic request-origin URL generation (never hardcoded `localhost`), and `Cache-Control: no-store` on all dynamic endpoints.
