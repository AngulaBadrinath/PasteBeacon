# CI/CD Strategy (GitHub Actions + Vercel)

**Version:** 0.1.0 (Foundation)

---

## 1. Pull Request & Main Branch Pipeline (`.github/workflows/ci.yml`)
Runs automatically on every PR and push to `main`:
1. **Checkout & Node Setup:** Node `22` (`npm ci` deterministic install).
2. **Static Quality:** `npm run typecheck` (`tsc --noEmit`) + `npm run lint` (`eslint .`).
3. **Unit & Contract Tests:** `npm run test:coverage` (no database credentials required).
4. **Production Build Validation:** `npm run build` (`next build`).

## 2. Production Deployment & Post-Deploy Verification
1. **Database Migrations (`npm run db:migrate`):** Executed explicitly via `scripts/migrate.ts` against the target Neon database prior to release (not run implicitly inside `next build`). Runtime self-bootstrap (`src/db/bootstrap.ts`) provides an idempotent `pg_advisory_xact_lock` single-transaction fallback against unprovisioned databases (`ADR-0006`).
2. **Vercel Git Integration:** Builds the Next.js app (`npm run build`) on pushes to `main` using Node.js `22.x`.
3. **Post-Deploy Smoke Verification:** Verify `GET /api/healthz` -> `200 {"ok":true}`, `POST /api/pastes` -> `201 {id, url}`, `GET /p/:id` -> `200` (non-consuming), `GET /api/pastes/:id` -> `200` then `404`.
