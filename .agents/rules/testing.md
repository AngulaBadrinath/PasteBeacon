---
trigger: model_decision
description: Apply whenever authoring, running, or reviewing tests, CI gates, concurrency checks, or verification reports.
---

# Testing & Verification Rules

1. **Verify Claims With Executed Tests:** Never report tests as passing, claim code coverage, or mark requirements `Verified` unless you executed the tests after the final edit and observed all cases pass.
2. **No Relaxed Assertions:** Never skip failing tests (`it.skip`/`test.skip`) or weaken assertions to force a green CI run.
3. **Automated Regression Tests:** Every bug fix, security control, and P0/roadmap requirement must ship with automated unit, integration, contract, or E2E regression tests (`docs/testing/assignment-test-matrix.md`).
4. **Concurrency & XSS Verification:** Changes to view limits or paste rendering require running concurrency race tests and Playwright XSS execution tests before sign-off.
5. **Never Deploy Unverified Changes:** Complete Release Gate 1 (`tsc`, `lint`, `vitest`, `next build`, `playwright`) before deploying, and run post-deploy smoke verification immediately after.
