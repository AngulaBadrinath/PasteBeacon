---
name: postgres-schema-and-migrations
description: Designs Drizzle ORM PostgreSQL schemas and serverless-safe, zero-shell automatic migrations for Neon PostgreSQL. Use when creating or modifying database tables, indexes, constraints, or bootstrap logic.
---

# PostgreSQL Schema and Migrations

## Purpose
Maintain a clean, constraint-backed Drizzle PostgreSQL schema with automatic, race-free provisioning on Vercel serverless deployments.

## When to Invoke
- Creating `src/db/schema.ts` or adding additive P1–P6 columns/tables.
- Implementing or modifying `scripts/migrate.ts` or `src/db/bootstrap.ts`.

## Inputs Required
- [data-model.md](../../../docs/architecture/data-model.md) and [migration-and-bootstrap.md](../../../docs/architecture/migration-and-bootstrap.md).

## Step-by-Step Workflow
1. Define tables, foreign keys, `CHECK` constraints, and partial/B-tree indexes in `src/db/schema.ts` using Drizzle `pgTable`.
2. Generate deterministic SQL migrations with `drizzle-kit generate` into `drizzle/`.
3. Keep `src/db/bootstrap.ts` idempotent using `to_regclass(...)` fast-path + PostgreSQL `pg_advisory_lock` serialization for blank-DB cold starts.
4. Keep `scripts/migrate.ts` isolated from Next.js request handlers for build/CI execution.
5. Follow expand-and-contract rules for future additive schema changes so live Vercel rollbacks stay safe.

## Verification Checklist
- [ ] Blank-database boot succeeds without manual shell/CLI commands (`REQ-NF-005`).
- [ ] Concurrent cold-start bootstrap test passes with zero DDL race errors.
- [ ] `CHECK (remaining_views IS NULL OR remaining_views >= 0)` enforced in DB.

## Failure Conditions
- Running unguarded `migrate()` on every HTTP request or requiring manual `psql`/SSH migration steps post-deploy.

## Expected Output
Updated `src/db/schema.ts`, Drizzle migrations, idempotent `bootstrap.ts`, and passing integration test results.
