# Security Model (P0 Implemented Controls)

**Version:** 0.2.0 (Prompt 03)

---

## 1. Content Rendering & XSS Prevention
- `GET /p/:id` renders paste text strictly as React text nodes inside `<pre><code>{content}</code></pre>` (`src/features/pastes/components/paste-viewer.tsx`), escaping `&`, `<`, `>`, `"`, and `'` automatically.
- Zero `dangerouslySetInnerHTML`, `innerHTML`, or trusted Markdown/HTML parsing is enabled in P0.
- Security headers in `next.config.ts`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`), and `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` on `/p/:path*`.

## 2. Input, Database & Cryptography Boundaries
- **CSPRNG IDs:** 16 random bytes (`128` bits) via `node:crypto` `randomBytes` encoded as `base64url` (`22` chars) with automatic retry on `23505` collisions (`src/lib/id/index.ts`).
- **SQL Injection:** 100% Drizzle ORM parameterized queries (`src/db/repositories/paste-repository.ts`).
- **Deterministic Clock Isolation:** `x-test-now-ms` is ignored unless `process.env.TEST_MODE === "1"` and strictly validated as a non-negative finite integer; used only for expiry calculations.
- **Origin Spoofing Guard:** `resolveApplicationOrigin()` validates `x-forwarded-host` / `host` against `^[a-zA-Z0-9.-]+(:\d{1,5})?$` and prefers `NEXT_PUBLIC_APP_URL` when configured.
- **Payload Limits (Honest Infrastructure Disclosure):** `POST /api/pastes` does not impose an arbitrary application-level character cap beyond optional `MAX_PASTE_BYTES`; on Vercel Serverless Functions, platform request bodies are bounded by Vercel's `4.5 MB` payload limit.
- **No Sensitive Logging & Server-Only DB:** `DATABASE_URL` and paste `content` are never logged, and `src/db/client.ts` / `src/lib/env/index.ts` throw if imported in browser context.
