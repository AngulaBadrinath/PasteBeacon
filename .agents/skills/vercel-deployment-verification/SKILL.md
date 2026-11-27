---
name: vercel-deployment-verification
description: Verifies Vercel production and preview deployments, zero-shell database initialization, environment variable hygiene, and live smoke checks. Use when deploying or auditing a Vercel deployment.
---

# Vercel Deployment Verification

## Purpose
Confirm a deployed Vercel URL passes every automated assessment check with zero manual shell migrations and zero hardcoded `localhost` URLs (`docs/operations/deployment-runbook.md`).

## When to Invoke
- After deploying PasteBeacon to Vercel Preview or Production (Prompt 02+ only).
- Troubleshooting deployment build/runtime failures.

## Inputs Required
- Deployed Vercel URL, [deployment-runbook.md](../../../docs/operations/deployment-runbook.md), and [environment-variables.md](../../../docs/operations/environment-variables.md).

## Step-by-Step Workflow
1. Verify `DATABASE_URL` (pooled Neon URL) and optional `NEXT_PUBLIC_APP_URL` are scoped cleanly without committing secrets.
2. Execute live smoke verification against the deployed URL:
   - `GET /api/healthz` -> `200` JSON `{"ok": true}`
   - `POST /api/pastes` -> `201` `{id, url}` where `url` matches deployed origin (not `localhost`)
   - `GET /p/:id` -> `200` HTML containing content
   - `GET /api/pastes/:id` with `max_views = 1` -> `200` then `404` JSON
3. Check Vercel runtime logs for zero leaked paste contents or unhandled errors.

## Verification Checklist
- [ ] Zero manual shell/migration commands needed post-deploy.
- [ ] All smoke assertions pass against live HTTPS URL.

## Failure Conditions
- Returned `url` points to `localhost`, `/api/healthz` fails, or stale cached `200` served after view exhaustion.

## Expected Output
Live smoke-test verification log confirming deployment readiness.
