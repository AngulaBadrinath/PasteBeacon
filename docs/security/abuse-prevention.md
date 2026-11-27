# Abuse Prevention Strategy

**Version:** 0.1.0 (Foundation)

---

## 1. Threat Vectors
Public pastebins attract credential dumps, phishing HTML/links, automated spam floods, and storage exhaustion attacks.

## 2. Layered Controls (P0 -> P6)
- **P0 (Zero-Cost Built-Ins):**
  - Strict `1 MB` max payload cap (`content` UTF-8 bytes) preventing single-request DB bloat.
  - Strict integer bounds and JSON schema validation.
  - `noindex, nofollow` + `robots.txt` preventing PasteBeacon from becoming a search-indexed spam/credential dump site.
  - `X-Content-Type-Options: nosniff` + CSP preventing browser MIME-sniffing of uploaded scripts.
- **P1–P3:**
  - Client-side regex/entropy warning when user pastes common API keys (`AKIA...`, `ghp_...`, `sk-...`, private key headers) — warns *the user* before saving without breaking arbitrary-text P0 tests.
  - Bot/unfurler confirmation gate on burn-after-reading HTML views.
- **P4–P6:**
  - Sliding-window rate limiting (`429 Too Many Requests` + `Retry-After`) per IP and API token (`Upstash Redis` optional adapter).
  - Scheduled retention cleanup purging expired/exhausted rows so free/low-tier storage stays bounded.
  - Abuse report endpoint / admin takedown audit workflow (`P6`).
