---
trigger: model_decision
description: Apply whenever evaluating, proposing, or adding npm packages, cloud services, or external APIs.
---

# Cost & Dependency Rules

1. **No Speculative Paid Dependencies:** Do not require paid Redis, S3, Sentry/APM, or AI API subscriptions during P0–P3 (`docs/operations/cost-model.md`).
2. **Keep Baseline Self-Contained:** PasteBeacon P0–P2 must install, build, and run cleanly at `$0/month` on Vercel Hobby + Neon Free Tier.
3. **Small Dependency Footprint:** Prefer standard Node/Web APIs (`node:crypto`, WebCrypto, `fetch`) and existing framework capabilities before adding npm packages.
4. **Classify Before Installing:** Check `docs/operations/dependency-policy.md` before adding any new dependency and document its classification, lock-in, and bundle impact.
5. **Prune Preview Resources:** Keep Neon branching and CI usage within free-tier quotas (`10` branches, `1 GB` storage).
