# Data Model & Schema Evolution

**Version:** 0.1.0 (Foundation)  
**Database Engine:** PostgreSQL (Neon Serverless) + Drizzle ORM  
**Decision Reference:** [ADR-0003](file:///c:/PasteBeacon/docs/decisions/ADR-0003-postgresql-primary-storage.md), [ADR-0004](file:///c:/PasteBeacon/docs/decisions/ADR-0004-atomic-view-consumption.md)

---

## 1. P0 Schema (Implemented in Phase 1 — Minimal & Exact)

In P0, we create **only** the `pastes` table (plus Drizzle's internal migration ledger or bootstrap check). Zero speculative empty tables are created during P0.

### Table: `pastes`

| Column | PostgreSQL Type | Constraints | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | `text` | `PRIMARY KEY` | Cryptographically random URL-safe NanoID (12–16 chars, `>= 72`–`96` bits entropy) |
| `content` | `text` | `NOT NULL`, `CHECK (char_length(btrim(content)) > 0)` | Raw arbitrary UTF-8 paste text (whitespace-only rejected at validation; original chars preserved) |
| `ttl_seconds` | `integer` | `NULLABLE`, `CHECK (ttl_seconds IS NULL OR ttl_seconds >= 1)` | Original requested TTL in seconds (nullable if unlimited) |
| `max_views` | `integer` | `NULLABLE`, `CHECK (max_views IS NULL OR max_views >= 1)` | Original configured view limit (nullable if unlimited) |
| `remaining_views` | `integer` | `NULLABLE`, `CHECK (remaining_views IS NULL OR remaining_views >= 0)` | Atomic countdown of remaining permitted views (`NULL` = unlimited) |
| `expires_at` | `timestamptz` | `NULLABLE` | Exact UTC expiration timestamp (`created_at + ttl_seconds * interval '1 second'`) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Creation UTC timestamp |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Last mutation UTC timestamp |

### Indexes (P0)
- Primary key B-tree index on `pastes (id)` (supports sub-millisecond point lookups and row-level locking during atomic `UPDATE`).
- Partial index `idx_pastes_expires_at ON pastes (expires_at) WHERE expires_at IS NOT NULL` (accelerates future P6 scheduled expired-paste cleanup without indexing permanent rows).

---

## 2. P1 Schema Extensions (Non-Breaking Additive Columns)

Added via additive `ALTER TABLE pastes ADD COLUMN ...` migrations:
- `title` (`varchar(200)`, nullable)
- `language` (`varchar(64)`, nullable, default `'plaintext'`)
- `syntax_mode` (`varchar(32)`, `'plain' | 'code' | 'markdown'`, default `'plain'`)
- `content_sha256` (`char(64)`, nullable — integrity fingerprint)

---

## 3. P2–P6 Roadmap Entities (Designed Now, Provisioned Later)

```mermaid
erDiagram
    users ||--o{ sessions : owns
    users ||--o{ pastes : authors
    users ||--o{ collections : organizes
    users ||--o{ api_tokens : issues
    users ||--o{ workspace_members : joins
    workspaces ||--o{ workspace_members : has
    workspaces ||--o{ collections : contains
    workspaces ||--o{ webhook_subscriptions : configures
    collections ||--o{ pastes : groups
    pastes ||--o{ paste_tags : tagged_with
    tags ||--o{ paste_tags : labels
    pastes ||--o{ paste_versions : revisions
    pastes ||--o{ share_links : grants
    workspaces ||--o{ audit_events : logs
```

### Entity Summary (P2–P6)
- **P2 (Personal Workspace & Auth):**
  - `users` (`id` UUID PK, `email` unique, `password_hash` Argon2id, `display_name`, `created_at`)
  - `sessions` (`id`, `user_id` FK `ON DELETE CASCADE`, `token_hash`, `expires_at`)
  - `user_preferences` (`user_id` PK/FK, `theme`, `editor_font_size`, `tab_size`, `word_wrap`, `ai_enabled`)
  - `collections` (`id` UUID PK, `owner_id` FK, `workspace_id` nullable FK, `name`, `parent_id` self-FK)
  - `tags` & `paste_tags` (many-to-many join with composite PK `(paste_id, tag_id)`)
  - `pastes` additive columns: `owner_id` (FK `ON DELETE SET NULL`), `collection_id` (FK `ON DELETE SET NULL`), `visibility` (`'public' | 'unlisted' | 'private' | 'password'`), `password_hash` (Argon2id, nullable), `deleted_at` (soft-delete timestamp for trash/restore), `search_vector` (`tsvector` GIN-indexed for non-encrypted pastes).
- **P3 (Secure Sharing & Collaboration):**
  - `pastes` additive columns: `is_e2ee` (`boolean DEFAULT false`), `encryption_algo` (`varchar(32)`), `burn_after_reading` (`boolean DEFAULT false`)
  - `paste_versions` (`id` UUID PK, `paste_id` FK `ON DELETE CASCADE`, `version_number` int, `content`, `created_by`, `created_at`, unique `(paste_id, version_number)`)
  - `share_links` (`id`, `paste_id` FK, `token_hash`, `revoked_at`, `expires_at`, `max_views`, `remaining_views`)
  - `workspaces` & `workspace_members` (`workspace_id`, `user_id`, `role`: `'owner' | 'admin' | 'editor' | 'viewer'`)
  - `audit_events` (`id`, `workspace_id`, `actor_id`, `action`, `target_type`, `target_id`, `metadata_json`, `created_at`)
- **P4–P6 (Integrations & Ops):**
  - `api_tokens` (`id`, `user_id`, `name`, `token_prefix`, `token_hash`, `scopes` text[], `last_used_at`, `expires_at`, `revoked_at`)
  - `integration_connections` (`id`, `user_id`/`workspace_id`, `provider`, `encrypted_credentials`, `status`)
  - `webhook_subscriptions` (`id`, `workspace_id`, `url`, `secret_hmac_encrypted`, `events` text[], `active`)
  - `usage_records` (`id`, `scope_id`, `period`, `paste_count`, `storage_bytes`, `ai_requests`)

---

## 4. Data Retention, Deletion & Timestamp Invariants

- **Timestamps:** Store all timestamps as `TIMESTAMPTZ` (UTC). Format API timestamps with `.toISOString()` (`YYYY-MM-DDTHH:mm:ss.sssZ`).
- **Soft vs. Hard Deletion:**
  - *Ephemeral/Burn/View-Exhausted Anonymous Pastes (P0/P3):* Physically unavailable immediately on expiry/exhaustion; hard-purged asynchronously by retention cleanup (`DELETE FROM pastes WHERE expires_at < now() - interval '1 day' OR remaining_views = 0`).
  - *Owned Workspace Pastes (P2+):* Soft-delete via `deleted_at` for 30-day Trash recovery, followed by irreversible hard `DELETE` (with `ON DELETE CASCADE` to versions/tags/share_links) on user "Delete Permanently" or retention expiration.
- **No Unencrypted Search on E2EE Pastes:** When `is_e2ee = true`, `search_vector` remains `NULL` and ciphertext is never indexed.
