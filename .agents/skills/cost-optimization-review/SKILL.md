---
name: cost-optimization-review
description: Audits infrastructure plans, dependencies, and cloud quotas to keep PasteBeacon economical ($0 P0–P2 baseline) and prevent speculative paid services. Use before adding dependencies or infrastructure.
---

# Cost Optimization Review

## Purpose
Enforce PasteBeacon's `$0/month` P0–P2 operational budget and prevent premature paid SaaS or heavy dependency lock-in (`docs/operations/cost-model.md`, `dependency-policy.md`).

## When to Invoke
- Proposing any new npm package, cloud service, database branch automation, or AI provider.
- Auditing bundle size or Neon/Vercel free-tier usage.

## Inputs Required
- `package.json` diff, proposed infrastructure change, and current vendor limit docs (`SRC-14`, `SRC-15`, `SRC-16`).

## Step-by-Step Workflow
1. Classify the proposed package/service (`Mandatory P0`, `Optional P1`, `Future Roadmap`, or `Avoid`).
2. Verify whether built-in framework/platform capabilities (`node:crypto`, CSS, native PostgreSQL, Vercel Hobby) already solve the need at `$0`.
3. Check free-tier exhaustion risks (e.g., Neon 10-branch cap on preview PRs, 1 GB storage cap via `1 MB` payload limit & retention cleanup).
4. Reject speculative paid subscriptions (Redis, S3, Sentry, paid AI keys) during P0–P3 unless explicitly justified and approved by the user.

## Verification Checklist
- [ ] P0–P2 runs end-to-end at `$0/month` recurring cost.
- [ ] Zero unapproved paid dependencies in `package.json`.

## Failure Conditions
- Introducing paid SaaS requirements for baseline functionality or leaving stale Neon preview branches unpruned.

## Expected Output
Cost & dependency impact assessment approving or rejecting the proposed addition.
