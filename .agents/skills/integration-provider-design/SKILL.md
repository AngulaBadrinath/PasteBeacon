---
name: integration-provider-design
description: Designs decoupled adapter interfaces, OpenAPI schemas, HMAC webhook dispatchers, and SSRF guards for P4+ external integrations. Use when designing or building integrations.
---

# Integration Provider Design

## Purpose
Keep PasteBeacon's core paste engine independent from external services while supporting clean P4+ CLI, webhook, IDE, chat, and MCP integrations (`ADR-0010`).

## When to Invoke
- Designing or implementing `/api/v1/*`, outbound webhooks, OAuth connectors, or MCP adapters in P4+.

## Inputs Required
- [integration-architecture.md](../../../docs/integrations/integration-architecture.md) and [provider-matrix.md](../../../docs/integrations/provider-matrix.md).

## Step-by-Step Workflow
1. Define narrow TypeScript interfaces in `src/integrations/` with a no-op/disabled fallback when unconfigured.
2. Enforce strict SSRF IP/scheme validation on user-supplied webhook URLs (`https` only, block RFC1918/loopback/link-local).
3. Sign outbound webhooks with timestamped HMAC-SHA256 headers and never include E2EE/password plaintext.
4. Derive OpenAPI 3.1 contracts from Zod schemas for `/api/v1/*`, CLI, and MCP alignment.

## Verification Checklist
- [ ] Core paste flows succeed with zero integrations configured.
- [ ] SSRF private-IP unit tests reject `127.0.0.1`, `169.254.169.254`, `10.0.0.0/8`.

## Failure Conditions
- Coupling P0 routes to external webhook/provider availability or storing plaintext provider tokens.

## Expected Output
Decoupled integration adapter implementation with contract and SSRF security tests.
