# ADR-0004: Atomic View-Count Enforcement

**Status:** Accepted (Design Verified for P0; Implementation Scheduled in Prompt 03)  
**Date:** 2026-11-27  
**Owner:** Backend & Database Engineer

## Context
`REQ-F-010` and `REQ-NF-002` mandate exact view-limit countdowns (`max_views = 1` succeeds once then returns `404`), no negative `remaining_views`, and no over-serving under concurrent load. Under `OQ-001` (Accepted), only successful `GET /api/pastes/:id` requests consume views, while `GET /p/:id` checks availability without decrementing.

## Decision
Enforce view consumption inside a **single atomic PostgreSQL `UPDATE ... WHERE ... RETURNING` statement** paired with a table-level `CHECK (remaining_views IS NULL OR remaining_views >= 0)` constraint (`docs/architecture/database-strategy.md`).

## Alternatives Considered
- **Read-Check-Increment-Write in TypeScript:** Vulnerable to TOCTOU race conditions under parallel requests.
- **Redis `DECR` + `GET`:** Requires Lua scripting and adds a second database dependency in P0.

## Consequences & Trade-Offs
- **Positive:** Strict serializability on each paste row via PostgreSQL row-level locking in 1 SQL roundtrip; impossible to return negative views.
- **Trade-Off:** Every counted view performs a row write (acceptable for P0/snippet scale; high-volume read-only public pastes without `max_views` skip decrementing via `CASE WHEN remaining_views IS NOT NULL`).

## Security & Operational Implications
- Eliminates race-condition bypass (`THR-17`) for one-time or view-limited snippets.
