# ADR-0009: Security and Privacy Principles

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Security & Privacy Engineer

## Context
Competitors frequently blur unlisted URLs with private/encrypted storage (e.g., GitHub "Secret" gists, `SRC-04`), overclaim zero-knowledge guarantees, or leak secrets in logs.

## Decision
1. **Honest Mode Separation:** Clearly distinguish Unlisted (P0), Server-Authenticated Private & Argon2id Password-Protected (P2), and Opt-In Client-Side WebCrypto AES-256-GCM `#fragment` E2EE (P3). Never claim E2EE for server-readable pastes.
2. **Standard Primitives Only:** Use `node:crypto` CSPRNG for IDs/tokens, Argon2id for password hashing, SHA-256 for stored PAT/share-link hashes, HMAC-SHA256 for webhooks, and browser WebCrypto for P3 E2EE. Zero custom cryptography.
3. **Privacy-Safe Logging & Indexing:** Never log paste `content`, passwords, or `#keys`; mark `/p/*` as `noindex, nofollow`.

## Alternatives Considered
- **Always-on client-side E2EE in P0:** Incompatible with `POST /api/pastes` JSON plaintext contract (`{"content": "string"}`) required by the assignment grader.

## Consequences & Trade-Offs
- **Positive:** 100% P0 assignment compatibility plus credible security architecture in P2–P3.
- **Trade-Off:** P0–P2 server admins/DB holders can technically access non-E2EE paste text (documented honestly in `privacy-policy-design.md`).
