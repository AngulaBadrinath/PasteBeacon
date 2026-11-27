# ADR-0001: Product Architecture — Modular Monolith

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Principal Product & Architecture Agent

## Context
PasteBeacon must pass an automated P0 assessment cleanly while offering a credible architectural path toward workspaces, versioning, integrations, and optional AI assistance (`P1`–`P6`) managed by a solo developer.

## Decision
Adopt a **layered modular monolith** inside a single Next.js App Router TypeScript repository (`app/` -> `services/` -> `db/` + `integrations/`), with strict module boundaries and zero premature microservices.

## Alternatives Considered
- **Separate Express/Fastify API + React SPA:** Doubles deployment units, CORS configuration, and cold-start hops for a solo developer.
- **Microservices (Paste Service, Auth Service, Integration Service):** Unnecessary network latency, distributed transaction complexity, and operational cost.

## Consequences & Trade-Offs
- **Positive:** Single build/deploy pipeline on Vercel, shared TypeScript/Zod contracts, fast local development, trivial refactoring across module boundaries.
- **Trade-Off:** High-scale independent scaling of heavy workers (e.g., future webhooks or AI jobs) must later use queues/serverless background functions if load demands it.

## Security & Operational Implications
- Trust boundaries sit cleanly at HTTP route handlers and external provider adapters.
- Zero inter-service auth overhead; `$0` baseline Vercel deployment.
