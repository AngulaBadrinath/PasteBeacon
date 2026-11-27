# Product Strategy

**Version:** 0.1.0 (Foundation)  
**Sources:** Grounded in [competitor-landscape.md](file:///c:/PasteBeacon/docs/research/competitor-landscape.md) and [product-opportunity-analysis.md](file:///c:/PasteBeacon/docs/research/product-opportunity-analysis.md).

---

## 1. Strategic Positioning

PasteBeacon bridges two underserved extremes in developer content sharing:
- **Simple pastebins** (Pastebin.com, Hastebin, dpaste) are fast to paste into, but suffer from ads, free-tier private limits, weak APIs, non-atomic limits, or absent workspace organization.
- **Git-backed snippet stores** (GitHub Gists, GitLab Snippets) offer durability and history, but lack ephemeral TTLs, view limits, password locks, and honest encryption—and force authentication even for transient shares.

**Positioning Statement:**  
*For solo developers and engineering teams who share code, logs, and sensitive snippets daily, PasteBeacon is a clean, API-first developer workstation that pairs precision ephemerality (TTL + atomic view limits) with modern CodeMirror editing, honest privacy modes, and seamless developer integrations—without clutter, ads, or forced operational overhead.*

---

## 2. Strategic Pillars

1. **Precision Ephemerality (Day 1 Wedge):** Every paste can enforce exact time-based TTL, atomic maximum views, or both—backed by transactional PostgreSQL guarantees and crawler-safe HTML viewing (`P1`+).
2. **Workstation Ergonomics Without Bloat:** Dark-first, high-contrast UI modeled on modern developer tools, powered by lazy-loaded CodeMirror 6 (~30–50 KB gzipped) rather than multi-megabyte IDE bundles.
3. **Radical Security Honesty:** Explicitly distinguish unlisted links, server-enforced private/password-protected pastes (Argon2id), and true zero-knowledge client-side WebCrypto E2EE (`#fragment` key). Never market unlisted links as "secret/private" (`SRC-04`).
4. **API-First & Composable Ecosystem:** Clean JSON contracts from P0 onward, evolving into OpenAPI-documented endpoints, scoped PATs, CLI piping, webhooks, and MCP integration.
5. **Solo-Maintainable Economics:** Modular monolith on Next.js App Router + Vercel + Neon PostgreSQL, designed to run reliably on free/low tiers (`$0/mo` baseline for P0–P2) with minimal external services.

---

## 3. Non-Goals (Deliberate Exclusions)

- **No public "Live Global Paste Firehose" feed:** Attracts spam, credential scraping, and DMCA/abuse overhead with minimal legitimate developer value.
- **No ad-supported monetization or hostile CAPTCHAs:** Destroys trust and breaks programmatic `curl`/CLI workflows.
- **No microservices during P0–P4:** A cleanly layered modular monolith delivers faster iteration, single-deployment atomicity, and zero inter-service latency.
- **No mandatory AI dependency:** Core paste creation, viewing, and sharing must work 100% offline from any LLM provider.
