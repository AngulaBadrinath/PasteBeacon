# Release Gates & Quality Sign-Off Criteria

**Version:** 0.1.0 (Foundation)

---

## Gate 0: Foundation Readiness *(Current Prompt 01)*
- All required docs, ADRs, traceability matrix, 8 agents, 20 skills, 8 rules, `AGENTS.md`, `README.md` exist and pass internal consistency + Antigravity discovery verification.
- Zero premature application code, dependencies, or credentials exist.

## Gate 1: P0 Pull Request / Merge Gate
- `tsc --noEmit` (strict TypeScript) passes with 0 errors.
- `eslint` passes with 0 errors.
- `vitest` unit, integration, contract, and concurrency suites pass 100%.
- `playwright` E2E, XSS, and `@axe-core/playwright` accessibility suites pass 100%.
- `next build` succeeds cleanly.
- Repository hygiene scan (no `localhost` URLs, no secrets) passes 100%.

## Gate 2: P0 Production / Assessment Release Gate
- Deployed Vercel URL starts cleanly against empty Neon DB with zero manual migrations.
- Live production smoke suite passes `/api/healthz`, `POST /api/pastes`, `GET /api/pastes/:id`, `GET /p/:id`, `max_views` limits, `TEST_MODE=1` (on test deployment), and `404` checks.
- Traceability matrix (`docs/requirements/requirements-traceability-matrix.md`) updated with verified test evidence.
