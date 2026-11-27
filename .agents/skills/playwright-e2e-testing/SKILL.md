---
name: playwright-e2e-testing
description: Authors and executes Playwright end-to-end browser tests covering paste creation, viewing, error states, XSS neutralization, and responsive viewports. Use when verifying UI flows.
---

# Playwright E2E Testing

## Purpose
Verify real-browser user journeys, HTTP `404` handling, XSS neutralization, and mobile/desktop responsiveness against running Next.js builds.

## When to Invoke
- Implementing or modifying P0 UI pages (`/`, `/p/[id]`, `404`), P1 editor/Markdown, or P2+ workspace flows.
- Running pre-release Gate 1 or Gate 2 verification.

## Inputs Required
- Running Next.js build (`npm run build && npm run start`) or preview URL + test database.
- [assignment-test-matrix.md](../../../docs/testing/assignment-test-matrix.md).

## Step-by-Step Workflow
1. Write deterministic Playwright specs under `tests/e2e/` using unique per-test paste content (no shared mutable fixtures).
2. Cover: create paste -> verify success URL -> navigate to `/p/[id]` -> assert content -> test invalid input error -> test `404` expired/missing view.
3. Disable `<Link prefetch>` side-effects verification: ensure viewing success page does not accidentally burn `max_views = 1` before clicking.
4. Run XSS payload suite in `tests/security/` verifying zero `dialog` or `window.__xss` execution.
5. Test both desktop (`1280×800`) and mobile (`375×812`) viewports checking `document.documentElement.scrollWidth <= window.innerWidth`.

## Verification Checklist
- [ ] All assertions pass without `test.skip` or relaxed timeouts.
- [ ] Zero console errors, uncaught page errors, or XSS executions.

## Failure Conditions
- Flaky sleep-based waits instead of Playwright auto-waiting assertions, or fabricated pass reports.

## Expected Output
Executed Playwright report with exact pass/fail counts mapped to `TC-P0-*`.
