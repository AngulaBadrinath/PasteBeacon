# Security Testing Plan

**Version:** 0.1.0 (Foundation)

---

## Automated Security Checks (`tests/security/`)

1. **XSS Payload Matrix (Playwright Real-Browser Execution):**
   - `<script>window.__xss=true</script>`
   - `<img src=x onerror="window.__xss=true">`
   - `<svg onload="window.__xss=true">`
   - `</textarea></pre><script>window.__xss=true</script>`
   - `[click](javascript:window.__xss=true)` (critical in P1 Markdown!)
   - Verify `window.__xss === undefined`, zero dialog/alert events fired, and literal text displayed safely.
2. **HTTP Security Headers Verification:**
   - Assert `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, and `Content-Security-Policy` on `/p/:id` responses.
3. **SQL Injection Fuzzing:**
   - Test `id = "' OR '1'='1"`, `id = "1; DROP TABLE pastes;--"`, and `content` containing SQL statements; assert `pastes` table intact and `404` / `201` behaved cleanly.
4. **Repository Hygiene Check:**
   - Regex scan blocking `http://localhost`, `https://localhost`, `.env` commits, or leaked token patterns (`AKIA`, `ghp_`, `postgres://user:pass`).
5. **Future P2–P4 Auth/RBAC Security Suite:**
   - Cross-user IDOR attempts, expired/tampered session cookies, CSRF origin mismatch, Argon2id brute-force rate limit (`429`), SSRF private-IP rejection on webhooks.
