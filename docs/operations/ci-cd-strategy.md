# CI/CD Strategy (GitHub Actions + Vercel)

**Version:** 0.1.0 (Foundation)

---

## 1. Pull Request Pipeline (`.github/workflows/ci.yml`)
Runs automatically on every PR and push to `main`:
1. **Checkout & Node Setup:** Node `22.x` (`npm ci` deterministic install).
2. **Repository Hygiene Gate:** Verify no hardcoded `http://localhost` / `https://localhost` in `src/`, verify no `.env` or secret patterns committed, verify `README.md` exists.
3. **Static Quality:** `npm run lint` (ESLint) + `npm run typecheck` (`tsc --noEmit`).
4. **Unit & Contract Tests:** `npm run test:unit` + `npm run test:integration` (against ephemeral Postgres service container in GitHub Actions or Neon test branch with `TEST_MODE=1`).
5. **Production Build Validation:** `npm run build` (`next build`).
6. **Playwright E2E, XSS & A11y Gate:** Start built Next.js server against test Postgres, run Playwright E2E + XSS + `@axe-core/playwright` + concurrency tests.

## 2. Production Deployment & Post-Deploy Smoke Pipeline
1. **Vercel Git Integration / CLI Deploy:** Builds Next.js app; if `DATABASE_URL` is configured at build time, runs `npm run db:migrate` (`scripts/migrate.ts`). Runtime self-bootstrap (`src/db/bootstrap.ts`) protects against empty-DB cold starts (`ADR-0006`).
2. **Post-Deploy Smoke Workflow (`.github/workflows/smoke.yml`):**
   - Wait for Vercel deployment URL readiness.
   - Verify `GET /api/healthz` -> `200 {"ok": true}`.
   - Verify `POST /api/pastes` -> `201 {id, url}` -> `GET /api/pastes/:id` -> `200` -> `GET /p/:id` -> `200` -> `GET /api/pastes/nonexistent` -> `404`.
   - Record release evidence in workflow summary.
