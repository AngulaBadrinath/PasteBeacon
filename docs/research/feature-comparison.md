# Competitor Feature Comparison Matrix

**Research Date:** 2026-11-27  
**Sources:** Verified against primary documentation in [research-sources.md](file:///c:/PasteBeacon/docs/research/research-sources.md).

---

## 1. Capability Comparison Matrix

Legend: `Yes` = Documented native capability | `Partial` = Limited / tier-gated / workaround | `No` = Not natively supported | `P0`–`P5` = PasteBeacon planned release phase.

| Capability | Pastebin.com | GitHub Gists | PrivateBin | GitLab Snippets | Hastebin | MicroBin | PasteBeacon Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Unauthenticated Quick Paste** | Yes (with limits/ads) | No (auth required) | Yes | No (auth required) | Yes | Yes (configurable) | **Yes (P0)** |
| **Clean JSON REST API** | No (legacy form POST) | Yes (REST) | Partial (JSON API, encrypted blob) | Yes (REST) | Yes (minimal `/documents`) | Partial | **Yes (P0 core, P4 full)** |
| **Time-Based Expiry (TTL)** | Yes (fixed presets) | No | Yes (presets) | No | Partial (Redis only) | Yes | **Yes (P0 arbitrary `ttl_seconds`)** |
| **Max View-Count Limit** | No | No | Partial (Burn after reading = 1 view) | No | No | Partial (Burn after reading) | **Yes (P0 atomic `max_views >= 1`)** |
| **Combined TTL + View Limit** | No | No | Partial (TTL + burn) | No | No | Partial | **Yes (P0 first-trigger wins)** |
| **Deterministic Test Clock** | No | No | No | No | No | No | **Yes (P0 `TEST_MODE=1`)** |
| **Modern Code Editor (CM6/Monaco)** | Basic textarea | CodeMirror-based | Basic / Prism | Monaco-based | Basic textarea | Basic textarea | **Yes (P1 CodeMirror 6)** |
| **Syntax Highlighting & Lang Detect** | Yes | Yes | Yes | Yes | Yes (highlight.js) | Yes | **Yes (P1)** |
| **Markdown Preview** | No | Yes | Yes | Yes | No | Partial | **Yes (P1)** |
| **Raw Content Endpoint** | Yes (`/raw/{id}`) | Yes (`raw_url`) | No (client-encrypted) | Yes (`/raw`) | Yes (`/raw/{id}`) | Yes (`/raw/{slug}`) | **Yes (P1, blocked on encrypted)** |
| **Password Protection** | Partial | No | Yes (key derivation) | No | No | Yes | **Yes (P2 Argon2id)** |
| **True Private (RBAC/Owner)** | Partial (10 free cap) | No ("Secret" = unlisted) | No (link-based) | Yes | No | Partial | **Yes (P2)** |
| **Client-Side E2EE Option** | No | No | Yes (default) | No | No | Yes (optional) | **Yes (P3 opt-in)** |
| **Bot/Unfurler Burn Protection** | N/A | N/A | Yes (v1.7.0+ prompt) | N/A | N/A | No | **Yes (P3 confirmation gate)** |
| **Version History & Diffs** | No | Yes (Git commits) | No | Yes (Git commits) | No | No | **Yes (P3)** |
| **Personal Folders / Tags / Search** | Partial (PRO/folders) | Partial (Stars, search) | No | Partial (List/filter) | No | No | **Yes (P2)** |
| **Webhooks / IDE / Chat Integrations** | No | Partial (GitHub Apps/webhooks) | No | Partial (GitLab API) | No | No | **Yes (P4)** |
| **Optional Opt-In AI Assistance** | No | No (external Copilot) | No | No (Duo separate) | No | No | **Yes (P5 strict consent)** |
| **Zero-Cost Serverless Self-Host** | No (proprietary) | No (proprietary) | PHP/Docker host | Heavy Omnibus/Docker | Node + Redis/Disk | Rust binary + Disk | **Yes (Next.js + Neon Free Tier)** |

---

## 2. Capability Classification for Product Planning

### 2.1 Existing Common Capabilities (Table Stakes)
- Arbitrary text/code paste creation and shareable URLs.
- Syntax highlighting, line numbers, one-click copy, download, and raw-text retrieval.
- Basic expiration presets and unlisted sharing links.

### 2.2 Differentiating Capabilities
- **Atomic view-count enforcement + arbitrary `ttl_seconds`** combined cleanly in a serverless PostgreSQL transaction (`P0`).
- **Bot-safe burn-after-reading / view-limited HTML preview** so Slack/Discord/iMessage link unfurlers do not accidentally consume the single permitted view (`P1`/`P3`).
- **Honest security modes:** Server-managed private/TTL/view-limited pastes (P0–P2) alongside explicit, verifiable client-side WebCrypto E2EE mode (`P3`) without misleading "Secret = Private" terminology.
- **Developer Integration Hub (`P4`):** Scoped API tokens, CLI (`curl`/binary), VS Code extension, webhooks, and future MCP adapter.
- **Privacy-first opt-in AI (`P5`):** Secret pre-scan warning before any user-triggered LLM call, zero automatic transmission.

### 2.3 High Implementation Complexity (Defer Past P0)
- Full Git-backed multi-file repository storage per snippet (requires Gitaly/object storage; defer multi-file/versioning to relational `paste_versions` in P3 instead of raw Git repos).
- Real-time collaborative CRDT/OT multi-cursor editing (high complexity, low ROI for async snippet sharing; revisit only if team demand justifies it).
- Browser-side zero-knowledge encryption combined with server-side full-text search (mathematically conflicting without searchable encryption; keep E2EE pastes unindexed by design).

### 2.4 Questionable User Value (Avoid)
- Public "Trending / Live Stream of Random Pastes" feed (magnet for spam, leaked credentials, and abuse moderation burden).
- Heavy ad-tech monetization or aggressive CAPTCHA walls for legitimate API users.
- Mandatory account creation for simple ephemeral pastes.

### 2.5 Potential Privacy & Security Risks Observed in Competitors
- **Misleading "Secret" visibility (GitHub Gists):** Users paste tokens assuming privacy when URLs are publicly readable (`SRC-04`).
- **Crawler-triggered burn-after-reading exhaustion (pre-v1.7 PrivateBin):** Chat link previews consume the single view before the human recipient clicks (`SRC-05`).
- **Stored XSS in Markdown/HTML views:** Rendering user paste content via `dangerouslySetInnerHTML` or unsanitized HTML injection.
- **Non-atomic view counters:** Race conditions serving a `max_views = 1` paste twice under concurrent fetches.
- **Unbounded payloads / filesystem exhaustion (Hastebin default):** Lack of strict size validation and TTL cleanup.

### 2.6 Features PasteBeacon Can Implement More Effectively
1. **Concurrency-safe atomic SQL view enforcement** (`UPDATE ... WHERE ... RETURNING`) vs. fragile read-modify-write counters.
2. **Modular CodeMirror 6 editor (~30–50 KB gzipped)** lazy-loaded only on interactive views vs. 1.5–2 MB+ Monaco bundles (`SRC-12`, `SRC-13`).
3. **Clear, inspectable JSON + OpenAPI developer contract** vs. legacy Pastebin form-encoded keys (`SRC-01`).
4. **Secret-detection warning before sharing or AI submission** to prevent accidental credential leaks (`P5` / client-side regex pre-check).
