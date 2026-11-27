# ADR-0003: PostgreSQL as Primary Persistent Storage

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Principal Product & Architecture Agent

## Context
Vercel serverless functions are ephemeral and stateless (`REQ-NF-001`). PasteBeacon requires durable persistence across invocations, atomic view-count enforcement, and a relational foundation for P2–P6 entities (users, collections, tags, versions, RBAC, audit logs).

## Decision
Use **Neon PostgreSQL** accessed via **Drizzle ORM** and `@neondatabase/serverless` as the sole primary persistence layer for P0–P3.

## Alternatives Considered
- **Upstash Redis alone:** Great for TTL key-value, weak for relational workspaces, collections, full-text search, and version history.
- **In-memory / local SQLite:** Fails across serverless Vercel isolates (`REQ-NF-001`).
- **Prisma ORM:** Larger Rust query-engine binary footprint and heavier serverless cold starts (`SRC-17`).

## Consequences & Trade-Offs
- **Positive:** Single `$0` free-tier datastore (`1 GB`, `100 CU-hrs/mo`, `SRC-14`), ACID transactions, native SQL `CHECK` constraints, smooth P0->P6 schema evolution.
- **Trade-Off:** Neon free-tier computes auto-suspend after 5 minutes of inactivity, introducing occasional wake latency on idle cold starts.

## Security & Operational Implications
- Parameterized Drizzle SQL blocks SQL injection; Neon TLS (`sslmode=require`) encrypts in transit; HTTP/pooled connections prevent serverless connection exhaustion.
