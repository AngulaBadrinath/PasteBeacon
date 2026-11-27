# Assignment Test Matrix (P0)

**Status:** Unit, Contract, Prompt 04 Live Neon Integration/Concurrency, DB-Backed Playwright E2E, and Production Smoke Verification Passing
**Traceability Source:** [requirements-traceability-matrix.md](file:///c:/PasteBeacon/docs/requirements/requirements-traceability-matrix.md)

| Test ID | Level | Requirement(s) | Test File | Verification Level |
| :--- | :--- | :--- | :--- | :--- |
| `TC-P0-01`..`02` | Unit + Live DB | `REQ-F-004`, `REQ-NF-003` | `tests/unit/healthz-route.test.ts`, `tests/integration/api-live.test.ts` | **Verified with unit/contract & live PostgreSQL** |
| `TC-P0-03`..`04` | Unit/Contract + Live DB | `REQ-F-001`, `REQ-F-002`, `REQ-F-006` | `tests/contract/pastes-api.test.ts`, `tests/unit/origin.test.ts`, `tests/integration/api-live.test.ts` | **Verified with unit/contract & live PostgreSQL** |
| `TC-P0-05`..`09` | Contract + Live DB + E2E | `REQ-F-003`, `REQ-F-007`..`010` | `tests/contract/paste-html.test.ts`, `tests/integration/api-live.test.ts`, `tests/e2e/paste-flow.spec.ts` | **Verified against live PostgreSQL & browser E2E** |
| `TC-P0-10`..`12` | Unit + Live DB (`TEST_MODE=1`) | `REQ-F-011`, `REQ-F-012`, `REQ-F-013` | `tests/unit/clock.test.ts`, `tests/integration/paste-concurrency.test.ts`, `tests/integration/api-live.test.ts` | **Verified against live PostgreSQL** |
| `TC-P0-13`..`14` | Unit/Contract | `REQ-F-005`, `REQ-NF-003` | `tests/unit/validation.test.ts`, `tests/contract/pastes-api.test.ts` | **Verified with unit/contract tests** |
| `TC-P0-15` | Live Concurrency (25 req) | `REQ-F-010`, `REQ-NF-002` | `tests/integration/paste-concurrency.test.ts`, `tests/integration/api-live.test.ts` | **Verified against live PostgreSQL** |
| `TC-P0-16` | Contract + Browser E2E | `REQ-SEC-001` | `tests/contract/paste-html.test.ts`, `tests/e2e/paste-flow.spec.ts` | **Verified through browser E2E** |
| `TC-P0-17`..`18` | Browser E2E | `REQ-F-001`, `REQ-F-014` | `tests/e2e/paste-flow.spec.ts` | **Verified through browser E2E** |
| `TC-P0-19` | Unit + Live DB | `REQ-F-013` | `tests/unit/clock.test.ts`, `tests/integration/api-live.test.ts` | **Verified against live PostgreSQL** |
| `TC-P0-20`..`22` | Live DB + Bootstrap | `REQ-NF-001`, `REQ-NF-005` | `tests/integration/db-health-and-schema.test.ts`, `scripts/migrate.ts` | **Verified against live PostgreSQL** |
| `TC-P0-23`..`25` | Unit/Static | `REQ-SEC-002`, `REQ-SEC-003`, `REQ-SEC-004`, `REQ-REPO-*` | `tests/unit/id.test.ts`, `tests/unit/env.test.ts`, `tests/unit/db-check.test.ts` | **Verified with unit/contract tests** |
