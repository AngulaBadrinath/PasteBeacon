# Privacy Policy & Data Minimization Design

**Version:** 0.1.0 (Foundation)

---

## 1. Core Privacy Principles
1. **Data Minimization:** Anonymous P0 paste creation collects **zero** user accounts, emails, or tracking cookies.
2. **No Analytics / Ad Trackers:** Zero third-party ad pixels or behavioral trackers in P0–P3.
3. **No Secret Content Logging:** Server logs record operational metadata (timestamp, route, HTTP status, paste ID, duration) — **never** paste content, passwords, or `#fragment` keys.
4. **Honest Retention Disclosures:**
   - Expired or view-exhausted pastes become immediately inaccessible (`404`) and are scheduled for hard deletion (`P6` cron / purge).
   - Neon PostgreSQL retains short-window PITR snapshots (6 hours on Free Tier, `SRC-14`) for disaster recovery—disclosed transparently rather than claiming instant physical erasure across storage snapshots.
5. **Search Engine Exclusion:** `/p/*` responses include `<meta name="robots" content="noindex, nofollow">` and `X-Robots-Tag: noindex, nofollow`, plus `robots.txt` disallows `/p/` and `/api/`.
6. **Optional AI Privacy (`ADR-0011`):** AI never runs automatically; users see exact payload scope and provider retention notes before consenting.
