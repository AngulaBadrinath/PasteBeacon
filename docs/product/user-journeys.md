# User Journeys

**Version:** 0.1.0 (Foundation)

---

## Journey 1: Ephemeral Snippet Share (P0 Core Flow)
1. **Entry:** User lands on `/` (Create Paste workstation).
2. **Input:** User pastes text/code into the main editor area, optionally sets **TTL** (e.g., `60` seconds or preset) and/or **Max Views** (e.g., `5`).
3. **Submit:** User clicks **Create Paste** (`Ctrl/Cmd + Enter` shortcut in P1). Client sends `POST /api/pastes`.
4. **Feedback:**
   - On validation error (`4xx`): Inline field-level error message displays without clearing user's typed content.
   - On `2xx`: Screen transitions/updates to **Paste Creation Success** showing the canonical `/p/<id>` URL, one-click **Copy URL**, active constraint summary, and **Open Paste** / **Create Another** actions.
5. **View (Recipient):** Recipient opens `/p/<id>` in browser (returns `200` safe HTML) or fetches `GET /api/pastes/:id` (returns `200` JSON with `content`, `remaining_views`, `expires_at`).
6. **Exhaustion/Expiry:** Once TTL elapses or `max_views` reaches `0`, subsequent fetches return `404` with a clean **Unavailable / Expired Paste** screen (or `404` JSON on `/api/pastes/:id`).

*Design Note on `GET /p/:id` vs. `GET /api/pastes/:id` View Counting:* See [assignment-requirements.md](file:///c:/PasteBeacon/docs/requirements/assignment-requirements.md) and [open-questions.md](file:///c:/PasteBeacon/docs/requirements/open-questions.md) (`OQ-001`) for exact view-counting rules between HTML and API routes.

---

## Journey 2: Programmatic `curl` / CI Log Upload (P0 / P4)
1. Developer or CI script sends `POST /api/pastes` with `Content-Type: application/json` (`{"content": "...", "ttl_seconds": 3600, "max_views": 10}`).
2. API validates via Zod, inserts into PostgreSQL, returns `201`/`200` JSON `{"id": "...", "url": "https://<host>/p/<id>"}`.
3. Consumer fetches `GET /api/pastes/:id` -> receives JSON `{"content": "...", "remaining_views": 9, "expires_at": "..."}`.

---

## Journey 3: Authenticated Workspace & Collection Organization (P2)
1. User signs in -> lands on **User Dashboard** showing recent pastes, active expirations, and quick-create button.
2. User assigns a paste to a **Collection** (e.g., `Infra / Incident Runbooks`) and attaches **Tags** (`postgres`, `k8s`).
3. User later searches via keyboard shortcut (`/`) across titles, tags, and non-encrypted paste content.

---

## Journey 4: Zero-Knowledge Burn-After-Reading Secret Share (P3)
1. Sender enables **Client-Side E2EE** + **Burn After Reading**.
2. Browser generates random 256-bit key, encrypts content via WebCrypto AES-256-GCM, sends only ciphertext to server, and appends `#<base64url-key>` to the local share URL (fragment never hits server).
3. Recipient clicks link -> sees a **Reveal Secret** confirmation button (preventing chat link unfurlers from burning the secret).
4. Recipient clicks **Reveal** -> browser fetches ciphertext (server deletes row atomically), decrypts locally in browser, and renders safely.

---

## Journey 5: Opt-In AI Code Explanation (P5)
1. User views a non-E2EE paste and clicks **Explain Code** (explicitly user-triggered).
2. UI displays a **Privacy & Transmission Preview** modal identifying the AI provider, data-retention policy, and any regex-detected potential secrets.
3. User confirms -> backend proxies only the approved snippet to the configured AI adapter and streams an explanation without altering the original paste.
