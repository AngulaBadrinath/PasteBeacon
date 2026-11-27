# Secure Content Lifecycle

**Version:** 0.1.0 (Foundation)

---

## Lifecycle States

```mermaid
stateDiagram-v2
    [*] --> Active: POST /api/pastes (validated, CSPRNG ID)
    Active --> Active: GET /api/pastes/:id (atomic remaining_views - 1 > 0, now < expires_at)
    Active --> Exhausted: Final permitted view (remaining_views reaches 0)
    Active --> Expired: Current time >= expires_at
    Active --> Burned: P3 burn-after-reading confirmed fetch (immediate DELETE)
    Active --> SoftDeleted: P2 owner moves to Trash (deleted_at set)
    SoftDeleted --> Active: P2 owner restores within 30d
    Exhausted --> Purged: Hard DELETE (retention cleanup)
    Expired --> Purged: Hard DELETE (retention cleanup)
    SoftDeleted --> Purged: Hard DELETE (permanent delete / 30d expiry)
    Burned --> [*]
    Purged --> [*]
```

## State Guarantees
- **Creation:** Content length checked (`1 <= bytes <= 1,048,576`); ID generated via CSPRNG; `expires_at` computed in UTC.
- **Serving:** `Cache-Control: no-store` prevents downstream proxies/CDNs from caching content after exhaustion or expiry.
- **Unavailable Transition:** Transitions from `Active` to `Exhausted` or `Expired` are atomic and irreversible in P0.
- **Purge:** Hard `DELETE` removes row (and cascades `paste_versions`, `paste_tags`, `share_links` in P2–P3).
