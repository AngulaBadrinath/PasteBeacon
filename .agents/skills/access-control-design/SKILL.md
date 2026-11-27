---
name: access-control-design
description: Designs authentication, RBAC, Argon2id password locks, scoped API tokens, and opt-in client-side E2EE access boundaries for P2–P4 features. Use when implementing private pastes, workspaces, or tokens.
---

# Access Control Design

## Purpose
Enforce least-privilege authorization across anonymous, password-protected, private user-owned, workspace RBAC, and zero-knowledge E2EE modes without breaking P0.

## When to Invoke
- Implementing P2 user auth, private/password pastes, P3 workspace roles, or P4 scoped PATs.

## Inputs Required
- [data-model.md](../../../docs/architecture/data-model.md) and [cryptography-decisions.md](../../../docs/security/cryptography-decisions.md).

## Step-by-Step Workflow
1. Clearly separate visibility modes (`public`, `unlisted`, `private`, `password`, `e2ee`).
2. Enforce ownership/RBAC checks inside `src/services/` and SQL `WHERE` clauses (`owner_id` / `workspace_members.role`), never solely in UI components.
3. Hash user and paste passwords with Argon2id + per-record random salt; store PATs and share tokens as SHA-256 hashes.
4. Pair cookie-authenticated mutations with CSRF origin validation and `HttpOnly`/`Secure`/`SameSite=Lax` flags.
5. Keep P0 unauthenticated anonymous paste creation and retrieval intact.

## Verification Checklist
- [ ] Cross-user IDOR tests fail cleanly with `403`/`404`.
- [ ] Password brute-force protection and Argon2id verification tested.
- [ ] Plaintext PATs are never stored or logged after initial creation.

## Failure Conditions
- UI-only auth checks, plaintext/MD5/SHA-1 passwords, or claiming E2EE on server-decryptable pastes.

## Expected Output
Service-layer authorization policies and passing RBAC/IDOR security tests.
