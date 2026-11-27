---
trigger: always_on
description: Enforces XSS prevention, secret hygiene, safe logging, and honest cryptography boundaries across PasteBeacon.
---

# Security & Privacy Rules

1. **No Dangerous HTML Rendering:** Never use `dangerouslySetInnerHTML`, `innerHTML`, or unescaped string interpolation to render untrusted paste content. Render plain text as escaped React text nodes; sanitize P1 Markdown strictly with `rehype-sanitize`.
2. **No Secrets in Source Control:** Never commit `.env` files, database passwords, API tokens, or credentials. Keep server secrets out of `NEXT_PUBLIC_*` variables.
3. **Do Not Log Sensitive User Content:** Never log paste `content`, passwords, session cookies, PATs, or URL `#fragment` keys in application logs or error payloads.
4. **Security Headers:** Enforce `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `X-Robots-Tag: noindex, nofollow`, and strict CSP on paste pages.
5. **Standard Cryptography Only:** Never invent custom crypto. Use `node:crypto` CSPRNG for IDs/tokens, Argon2id for passwords, SHA-256 for stored PATs, HMAC-SHA256 for webhooks, and browser WebCrypto for P3 opt-in E2EE.
6. **Honest Privacy Claims:** Never claim end-to-end encryption for server-readable pastes. AI features in P5 must be opt-in, user-triggered, and consent-gated.
