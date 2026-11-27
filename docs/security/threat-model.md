# Threat Model

**Version:** 0.1.0 (Foundation)  
**Methodology:** STRIDE-informed trust-boundary analysis across P0–P6.  
**Policy:** Document real threats, concrete mitigations, and residual risks honestly. Never fabricate security guarantees.

---

## 1. Trust Boundaries

1. **TB-1 (Untrusted Internet Client -> Vercel Edge / Next.js Route Handlers):** All HTTP headers (`x-test-now-ms`, `Host`, `X-Forwarded-For`), query params, path `:id`, and JSON bodies are untrusted.
2. **TB-2 (Next.js App Server -> Browser DOM):** Stored paste text written by anonymous users is untrusted data rendered to another user's browser.
3. **TB-3 (Next.js App Server -> Neon PostgreSQL):** Parameterized SQL over TLS; database credentials sit strictly in server environment variables.
4. **TB-4 (P4+ Server -> External Webhooks / AI Providers):** Outbound network requests target external URLs/APIs; strict SSRF, HMAC, and explicit user-consent gates apply.

---

## 2. Threat Catalogue & Mitigations (All 18 Required Threats)

| Threat ID | Threat | Applicable Phase | Attack Vector | Mitigation Strategy | Residual Risk |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `THR-01` | **Stored XSS** | P0+ | Paste contains `<script>`, `<img onerror=...>`, `javascript:` links in Markdown | Render text via React escaped text nodes (`<pre><code>{content}</code></pre>`); strict CSP (`script-src 'self'`, `object-src 'none'`); P1 Markdown uses `rehype-sanitize` strict allowlist. | Browser extension injection or misconfigured CSP on custom proxies. |
| `THR-02` | **Reflected XSS** | P0+ | Malicious `:id`, query param, or error message echoed unescaped in HTML | Never echo raw `:id` or query strings unescaped into HTML; `404` page renders static generic copy. | None under React escaping + CSP. |
| `THR-03` | **SQL Injection** | P0+ | Malicious `:id` or `content` breaks out of SQL query | Drizzle ORM parameterized queries everywhere; zero string-interpolated SQL. | Bugs in future raw SQL helpers (mitigated by code review & static rules). |
| `THR-04` | **ID Enumeration** | P0+ | Attacker sequentially iterates `1, 2, 3...` or low-entropy IDs to harvest unlisted pastes | Generate IDs with CSPRNG (`nanoid` / `crypto.randomBytes`, 12–16 URL-safe chars, `>= 72–96` bits entropy). | Brute-force guessing remains infeasible without rate-limit bypass, though leaked URLs remain readable unless password/RBAC protected. |
| `THR-05` | **Brute-Force Access** | P2+ | Automated password guessing on password-locked pastes or login | Per-IP + per-paste exponential backoff / lockout + `429` rate limits. | Distributed botnets if rate limiting is disabled. |
| `THR-06` | **Password Attacks** | P2+ | Weak user/paste passwords or cracked DB dumps | Hash passwords with **Argon2id** (standard library, memory-hard) with unique per-record salts (`ADR-0009`). | User-chosen weak passwords (mitigate with min length / zxcvbn guidance). |
| `THR-07` | **Malicious Content / Phishing** | P0+ | Abuse of paste URLs to host phishing lures, malware scripts, or spam | Strict `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox` on `/raw`, `robots.txt` `Disallow: /p/` (`noindex`), P6 abuse reporting. | Determined attackers still abuse free public text hosts; requires P6 takedown workflow. |
| `THR-08` | **Denial of Service (DoS)** | P0+ | Request flooding exhausting Vercel CPU/Neon CU-hours | Edge/route timeouts, `1 MB` payload cap, P4/P6 sliding-window rate limits. | Volumetric DDoS relies on Vercel platform mitigation. |
| `THR-09` | **Oversized Payloads** | P0+ | Submitting 100 MB JSON body to OOM serverless function or fill Neon 1 GB free tier | Check `Content-Length` + enforce `1,048,576` byte UTF-8 limit in Zod/handler before DB insert (`413`/`400`). | Repeated `1 MB` spam creates storage pressure -> mitigated by TTL & P6 cleanup/quotas. |
| `THR-10` | **Unauthorized Resource Access (IDOR)** | P2+ | Authenticated user accesses/edits/deletes another user's private paste or collection | Enforce `owner_id = session.userId` (or workspace RBAC role check) inside service/SQL `WHERE` clauses on every read/write. | Logic bug in future endpoint -> guarded by integration RBAC tests. |
| `THR-11` | **API-Token Leakage** | P4+ | PAT leaked in GitHub repos or logs | Store only SHA-256 hash of PAT in DB; display plaintext token once at creation; prefix tokens (`pb_pat_`) for secret scanning. | Compromised client machine holding PAT. |
| `THR-12` | **Webhook Abuse (SSRF / Spoofing)** | P4+ | Attacker registers `http://169.254.169.254` or `127.0.0.1` as webhook URL, or spoofs webhook events | Validate URL scheme (`https`), resolve DNS and block RFC1918/loopback/link-local IPs prior to fetch; sign outbound payloads with HMAC-SHA256. | DNS rebinding if IP check is not pinned at socket layer. |
| `THR-13` | **Secret Leakage Through Logs** | P0+ | Application logs print paste `content`, `DATABASE_URL`, `password`, or `Authorization` headers | Never log request bodies, paste `content`, cookies, or auth headers; log only paste ID, status code, latency, and sanitized error codes. | Uncaught third-party library error logging -> sanitize error serializer. |
| `THR-14` | **AI-Provider Data Exposure** | P5 | User snippets silently sent to external LLM APIs | AI strictly opt-in, user-triggered, disabled by default; show consent modal + secret scan warning + provider retention notice before sending (`ADR-0011`). | User knowingly submits proprietary code after accepting consent. |
| `THR-15` | **Database Exposure** | P0+ | Leaked `DATABASE_URL` or misconfigured Neon access | Secrets solely in Vercel/local `.env` (gitignored); Neon TLS required (`sslmode=require`); least-privilege role in production. | Compromised cloud account credentials. |
| `THR-16` | **Improper Expiration** | P0+ | Expired paste still served due to clock skew, CDN caching, or `TEST_MODE=1` bug | `Cache-Control: no-store`, `dynamic = "force-dynamic"`, SQL `expires_at > $now` predicate on every fetch, unit tests for boundary `now >= expires_at`. | Inaccurate system clock (mitigated by UTC DB/server sync). |
| `THR-17` | **Race Conditions (View Limit Bypass)** | P0+ | Parallel requests read `remaining_views = 1` simultaneously and serve twice | Single atomic `UPDATE ... WHERE remaining_views > 0 RETURNING ...` + DB `CHECK (remaining_views >= 0)` (`ADR-0004`). | None at PostgreSQL row-lock level. |
| `THR-18` | **Insecure Deletion** | P0–P3 | Deleted/expired/burned paste remains accessible in cache, search index, or backup indefinitely | `no-store` cache headers, immediate hard `DELETE` for burn-after-reading, periodic hard purge of expired rows, `search_vector` cleared/absent on E2EE. | Neon 6-hour PITR backup window retains historical snapshots for 6 hours (`SRC-14`)—document honestly in privacy policy. |
