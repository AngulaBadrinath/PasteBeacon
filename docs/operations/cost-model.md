# Cost & Infrastructure Model

**Version:** 0.1.0 (Foundation)  
**Sources:** Verified pricing & limits in [research-sources.md](file:///c:/PasteBeacon/docs/research/research-sources.md) (`SRC-14`, `SRC-15`, `SRC-16`).

---

## 1. P0–P2 Baseline Cost Profile (`$0 / month`)

| Service | Plan | Verified Limits (`2026-11-27`) | Monthly Cost | Notes & Watchouts |
| :--- | :--- | :--- | :--- | :--- |
| **Vercel** | Hobby (`SRC-15`) | 1M invocations/mo, 4 CPU-hrs, 360 GB-hrs memory, 100 GB Fast Data Transfer, 10 GB Fast Origin Transfer, 100 deploys/day, 300s Fluid Compute max duration | **$0** | Strictly non-commercial personal/assessment use (`SRC-15`). |
| **Neon PostgreSQL** | Free Tier (`SRC-14`) | 1 GB storage/project, 100 CU-hrs/mo (up to 2 CU), 5-min scale-to-zero, 10 branches, 5 GB egress, 6h restore history | **$0** | Prune stale CI preview branches so 10-branch cap is not exceeded. |
| **GitHub & Actions** | Free (Public Repo) | Unlimited Actions minutes for public repositories | **$0** | Standard runner for CI/Playwright gates. |
| **Total P0–P2** | — | — | **$0 / month** | Zero credit card required. |

---

## 2. Optional Future Scaling Costs (P4–P6 Only When Justified)

| Service | When Needed | Pricing Model (`SRC-15`, `SRC-16`) | Alternative Without Paid SaaS |
| :--- | :--- | :--- | :--- |
| **Vercel Pro** | Commercialization or team seats | Paid monthly per seat + usage | Self-host Next.js via Docker (`P6`). |
| **Neon Launch / Scale** | `> 1 GB` storage, `> 100 CU-hrs/mo`, or `> 6h` PITR | Usage-based compute & storage | Self-hosted PostgreSQL / Supabase / RDS. |
| **Upstash Redis** | High-traffic distributed rate-limiting / caching (`P4`/`P6`) | Free: 250 MB, 500k cmds/mo (`$0`); PAYG `$0.20 / 100k cmds`; Fixed from `$10/mo` | PostgreSQL rate-limit table or Vercel WAF basic rules. |
| **AI Providers (P5)** | Opt-in AI features | Per-token API billing | **User BYOK** or local Ollama (`$0` platform cost). |

---

## 3. Vendor Lock-In Mitigation
- Next.js App Router + Drizzle ORM + standard PostgreSQL SQL can move cleanly from Vercel + Neon to any Node.js container host (Fly.io, Railway, AWS ECS, self-hosted Docker) + standard PostgreSQL without rewriting business logic.
