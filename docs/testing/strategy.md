# Testing & Quality Engineering Strategy

**Version:** 0.1.0 (Foundation)  
**Policy:** No test results or code coverage percentages may be fabricated. Coverage and pass metrics are reported strictly from executed tool runs after implementation begins (Prompt 02+).

---

## 1. Ten-Level Testing Pyramid

**Prompt 02 Separation:** Unit tests under `tests/unit/` (`npm run test`) run deterministically without requiring `DATABASE_URL` by mocking Neon/Drizzle boundaries. Live PostgreSQL integration tests live under `tests/integration/` (`npm run test:db`) and require an active `DATABASE_URL` (skipping cleanly when unset).

| Level | Scope | Tooling | Execution Trigger |
| :--- | :--- | :--- | :--- |
| 1. **Unit Testing** | Zod schemas, deterministic clock (`TEST_MODE=1`), ID entropy, URL builder, pure domain helpers | Vitest | Every PR + local pre-commit |
| 2. **Integration Testing** | `pasteService` + Drizzle repositories + `ensureSchemaReady()` against real PostgreSQL | Vitest + Neon branch / local Postgres | Every PR |
| 3. **API Contract Testing** | Exact HTTP status, JSON schema, `Content-Type`, and error formats for `/api/healthz`, `/api/pastes`, `/api/pastes/:id` | Vitest `fetch` against Next.js server | Every PR |
| 4. **Database Testing** | Constraints (`CHECK remaining_views >= 0`, `ttl_seconds >= 1`), idempotent bootstrap on blank DB | Vitest + Postgres | Every PR |
| 5. **Concurrency Testing** | Parallel `Promise.all` fetches (`10–25` concurrent) verifying exact `max_views` enforcement | Vitest / `tests/performance/` | Every PR / release gate |
| 6. **Security Testing** | XSS payloads (`<script>`, `onerror`, `javascript:`), SQLi strings, CSP/security headers, secret/localhost scan | Vitest + Playwright | Every PR |
| 7. **Browser E2E Testing** | Create paste via UI -> copy link -> view `/p/:id` -> observe validation & `404` states | Playwright | Every PR + deploy preview |
| 8. **Accessibility Testing** | WCAG 2.1 AA audit (`axe-core`) + keyboard-only navigation on all screens | `@axe-core/playwright` | Every PR |
| 9. **Performance Testing** | Bundle size check, response timing baseline against deployed instance (measured, not guessed) | Next build analyzer + smoke timing | Pre-release |
| 10. **Production Smoke Testing** | Live Vercel deployment check of `/api/healthz`, `POST` -> `GET` -> `/p/:id` -> `404` | CI post-deploy script | Every production deploy |

## 2. Future Roadmap Regression Suites (P2–P5)
- Private/RBAC IDOR matrix tests (`P2`/`P3`)
- Argon2id password unlock + lockout tests (`P2`)
- Collection ownership & sharing permission tests (`P2`/`P3`)
- Version history & diff accuracy (`P3`)
- Scoped PAT permissions & HMAC webhook verification (`P4`)
- Export/import & hard-deletion verification (`P2`/`P3`)
- AI zero-auto-transmission & `AI_ENABLED=false` tests (`P5`)
