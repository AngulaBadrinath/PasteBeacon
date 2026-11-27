# ADR-0005: Deterministic Test Clock

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Backend & Database Engineer

## Context
`REQ-F-013` requires deterministic expiry testing: when `TEST_MODE=1` and request header `x-test-now-ms: <epoch ms>` is present, that timestamp must govern expiry logic only; otherwise real system time is used.

## Decision
Implement a pure, stateless helper `resolveExpiryNow(headers)` in `src/lib/clock.ts` that returns `new Date(parsedMs)` if and only if `process.env.TEST_MODE === '1'` and `x-test-now-ms` is a valid non-negative integer; otherwise returns `new Date()`. Pass this explicit `Date` into service/repository expiry checks only—never mutate global `Date` or `created_at`/audit logs.

## Alternatives Considered
- **Monkey-patching `Date.now` per request:** Unsafe in concurrent async Node/serverless handlers (requests leak test clocks across each other).
- **Database session `SET TIME ZONE` / mock clock:** Unnecessary coupling; passing `$2` timestamp parameter into SQL `expires_at > $2` is explicit and pure.

## Consequences & Trade-Offs
- **Positive:** 100% request-isolated, deterministic, zero cross-request clock pollution, trivially unit-testable.
- **Trade-Off:** Service methods accept an explicit `now?: Date` parameter (good dependency-injection hygiene).

## Security & Operational Implications
- `x-test-now-ms` is strictly ignored whenever `TEST_MODE !== '1'`, preventing clients in normal production environments from forging past timestamps to resurrect expired pastes (`SEC-06`).
