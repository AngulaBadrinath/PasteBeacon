# Security Requirements

**Version:** 0.1.0 (Foundation)

---

## Mandatory Security Controls

| ID | Control | Phase | Verification Method |
| :--- | :--- | :--- | :--- |
| `SEC-01` | Zero unescaped HTML rendering (`dangerouslySetInnerHTML` forbidden on raw user text; strict allowlist sanitizer for P1 Markdown) | P0+ | Static lint check + Playwright XSS test (`TC-P0-16`) |
| `SEC-02` | Security response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `CSP`) | P0+ | Automated HTTP header assertions |
| `SEC-03` | Parameterized Drizzle SQL queries across 100% of DB access | P0+ | Code audit + SQLi test payloads (`TC-P0-23`) |
| `SEC-04` | CSPRNG paste IDs (`>= 72` bits entropy) | P0+ | Unit test verifying ID alphabet, length, and `crypto` source (`TC-P0-25`) |
| `SEC-05` | Strict Zod payload validation + `1 MB` max content byte limit | P0+ | Negative API contract tests (`TC-P0-13`, `TC-P0-14`) |
| `SEC-06` | `TEST_MODE=1` isolation (`x-test-now-ms` honored ONLY when `process.env.TEST_MODE === '1'` and ONLY for expiry) | P0+ | Unit & integration tests with `TEST_MODE` unset vs `'1'` |
| `SEC-07` | Zero secrets in git, logs, or client bundles (`NEXT_PUBLIC_*` never holds credentials) | P0+ | Secret scan + log inspection |
| `SEC-08` | Argon2id password hashing + CSRF protection on cookie-authenticated routes | P2+ | Auth & CSRF security test suite |
| `SEC-09` | Opt-in WebCrypto AES-256-GCM `#key` E2EE (ciphertext only on server) | P3+ | Network trace inspection confirming key never leaves browser |
| `SEC-10` | Explicit AI transmission consent & secret pre-scan | P5 | E2E consent gate verification |
