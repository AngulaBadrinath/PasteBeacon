# Cryptography Decisions

**Version:** 0.1.0 (Foundation)  
**Rule:** Zero custom cryptography. Use audited platform primitives (`node:crypto`, WebCrypto API, standard Argon2id).

---

| Use Case | Phase | Primitive / Algorithm | Rationale & Trust Boundary |
| :--- | :--- | :--- | :--- |
| **Paste IDs** | P0 | CSPRNG (`crypto.randomBytes` / `nanoid` URL-safe 12–16 chars) | `>= 72–96` bits entropy; prevents sequential ID guessing without leaking timestamps (unlike UUIDv1/ULID). |
| **Transport Security** | P0+ | TLS 1.2/1.3 + HSTS (Vercel managed HTTPS) | Protects payloads and future auth tokens in transit. |
| **Storage at Rest** | P0+ | Neon PostgreSQL disk/volume encryption | Managed cloud storage encryption at rest; server still reads plaintext for P0–P2 server-side features. |
| **Password Protection (Paste & User Auth)** | P2 | **Argon2id** (`@node-rs/argon2` or `argon2`, OWASP recommended parameters) | Memory-hard resistance against GPU/ASIC brute-forcing; unique 16-byte random salt per password. |
| **API Tokens & Share Link Tokens** | P3–P4 | 256-bit CSPRNG token stored as **SHA-256** hash in DB | Database read compromise cannot reconstruct usable bearer tokens. |
| **Webhook Signing** | P4 | **HMAC-SHA256** (`X-PasteBeacon-Signature`) | Constant-time verification (`crypto.timingSafeEqual`) + timestamp anti-replay window. |
| **Opt-In Client-Side E2EE** | P3 | Browser **WebCrypto AES-256-GCM** (256-bit key in `#fragment`, 96-bit random IV per encryption) | Matches PrivateBin's proven zero-knowledge transport boundary (`SRC-05`): `#fragment` never hits server. **Important:** Only claimed E2EE when this mode is active; honest caveat that users trust the server serving static JS (`SRC-06`). |
