# Incident Response Runbook

**Version:** 0.1.0 (Foundation)

---

## Severity Levels
- **SEV-1 (Total Outage / Data Breach):** `/api/healthz` failing, `POST`/`GET` returning 5xx globally, XSS vulnerability discovered, or credential leak.
- **SEV-2 (Degraded Performance / Partial Failure):** Neon cold-start timeouts, elevated 4xx/5xx rate on specific route, abuse spike exhausting quota.
- **SEV-3 (Non-Blocking UI/Edge Bug):** Visual layout regression, non-critical P1+ enhancement defect.

## Triage & Containment Steps
1. **Check `/api/healthz` & Vercel Logs:** Confirm whether failure is app code, Vercel build, or Neon DB connectivity.
2. **Rollback Bad Deploy:** Use Vercel instant rollback to previous passing deployment.
3. **Database Recovery (Neon):** If destructive data corruption occurred, inspect Neon branch history (6-hour window on Free Tier, `SRC-14`) and restore to pre-incident timestamp.
4. **Credential Rotation:** If any secret (`DATABASE_URL`, future `SESSION_SECRET`, PATs) is suspected exposed, rotate immediately in Neon/Vercel and revoke affected tokens.
5. **Abuse / XSS Incident:** Disable offending paste ID via DB update/delete, patch sanitizer/CSP, add regression test in `tests/security/`, and document post-mortem.
