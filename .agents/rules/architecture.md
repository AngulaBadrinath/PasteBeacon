---
trigger: always_on
description: Enforces modular monolith boundaries, P0 contract protection, and ADR governance across PasteBeacon.
---

# Architecture Rules

1. **P0 Priority:** Assignment requirements (`docs/requirements/assignment-requirements.md`) override all P1–P6 product enhancements during P0.
2. **Contract Freeze:** Never alter P0 routes (`GET /api/healthz`, `POST /api/pastes`, `GET /api/pastes/:id`, `GET /p/:id`) or their JSON shapes without explicit `product-architect` and user review.
3. **Layer Boundaries:** Route handlers (`src/app/api/**`) call services (`src/services/**`), which call repositories (`src/db/repositories/**`). UI components never import Drizzle DB clients directly.
4. **Stateless Serverless:** Never store paste data, counters, or request state in module-level globals or in-memory maps.
5. **Core Independence:** Keep `paste-service` independent of optional AI, analytics, Redis, or webhook providers.
6. **ADR Discipline:** Document meaningful architectural changes or dependency shifts in `docs/decisions/ADR-NNNN-*.md`.
7. **Backward Compatibility:** Preserve existing P0 routes and contracts when introducing `/api/v1/*` in P4+.
