# ADR-0012: Cost-Conscious Infrastructure Strategy

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** DevOps & Platform Engineer

## Context
PasteBeacon is developed by a solo developer for assessment and long-term portfolio/product growth. Recurring fixed SaaS bills must remain `$0/month` during P0–P2.

## Decision
Operate P0–P2 entirely on **Vercel Hobby (`$0`) + Neon PostgreSQL Free Tier (`$0`) + GitHub Public Actions (`$0`)**. Defer Upstash Redis, S3 object storage, Sentry, and AI APIs until P4–P6 workload metrics justify them.

## Alternatives Considered
- **Always-on RDS / Managed Redis / Dedicated VPS from Day 1:** Adds `$15–$50+/month` fixed overhead and ops patching burden before product validation.

## Consequences & Trade-Offs
- **Positive:** `$0/month` recurring burn; zero credit card required (`SRC-14`, `SRC-15`).
- **Trade-Off:** Vercel Hobby is strictly non-commercial (`SRC-15`), and Neon Free Tier auto-suspends after 5 minutes (`SRC-14`) and caps at 10 branches / 1 GB storage. Both are cleanly upgradable or portable to Docker + PostgreSQL without code rewrites.
