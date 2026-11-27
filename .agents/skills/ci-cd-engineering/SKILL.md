---
name: ci-cd-engineering
description: Builds and maintains GitHub Actions CI/CD pipelines, repository hygiene gates, and automated test workflows. Use when creating or updating .github/workflows/* or release automation.
---

# CI/CD Engineering

## Purpose
Automate type checking, linting, repository hygiene checks, unit/integration/concurrency/E2E tests, and build validation on every PR (`docs/operations/ci-cd-strategy.md`).

## When to Invoke
- Creating or editing `.github/workflows/*.yml`, build scripts, or automated hygiene checks.

## Inputs Required
- [ci-cd-strategy.md](../../../docs/operations/ci-cd-strategy.md) and `package.json` scripts.

## Step-by-Step Workflow
1. Configure PR pipeline: `npm ci`, repo hygiene check (no `localhost` URLs in `src/`, no secrets, `README.md` check), `npm run lint`, `npm run typecheck`, Vitest unit + Postgres integration/contract/concurrency tests (`TEST_MODE=1`), `npm run build`, and Playwright E2E/XSS/a11y suite.
2. Use pinned major action versions and least-privilege `permissions` (`contents: read`).
3. Ensure CI runs cleanly on public GitHub Free minutes with zero paid external CI add-ons.

## Verification Checklist
- [ ] Every Gate 1 check runs automatically on PRs.
- [ ] No secrets printed in workflow logs.

## Failure Conditions
- Skipping failed checks, `continue-on-error: true` on mandatory gates, or hardcoding credentials in YAML.

## Expected Output
Reproducible `.github/workflows/ci.yml` and passing CI workflow run.
