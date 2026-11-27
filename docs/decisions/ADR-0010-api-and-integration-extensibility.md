# ADR-0010: API and Integration Extensibility

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Principal Product & Architecture Agent / Backend Engineer

## Context
PasteBeacon aims to evolve from 4 P0 routes into an API-first developer platform supporting CLI, IDE extensions, webhooks, GitHub/Slack connectors, and MCP tools (`P4`).

## Decision
Keep P0 endpoints strictly isolated from external adapters; expose future platform capabilities under `/api/v1/*` backed by Zod-generated OpenAPI 3.1 schemas, scoped PATs (`pb_pat_*`), and adapter interfaces in `src/integrations/`.

## Alternatives Considered
- **GraphQL API:** Adds unnecessary schema/caching complexity over straightforward REST + OpenAPI resources.
- **Hardcoding Slack/GitHub logic inside `paste-service.ts`:** Violates core independence and breaks P0 simplicity.

## Consequences & Trade-Offs
- **Positive:** Core paste latency stays unaffected by external provider availability; OpenAPI types drive CLI and MCP clients automatically.
- **Trade-Off:** Outbound webhooks require async dispatch/retry handling and SSRF validation when enabled in P4.
