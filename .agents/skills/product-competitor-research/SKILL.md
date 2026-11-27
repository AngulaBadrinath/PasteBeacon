---
name: product-competitor-research
description: Conducts source-cited competitor and infrastructure research using primary documentation without fabricating market metrics. Use when evaluating new features, pricing limits, or competitive differentiation.
---

# Product Competitor Research

## Purpose
Evaluate competing snippet/paste platforms and cloud providers using verifiable primary documentation, separating factual capabilities from marketing claims.

## When to Invoke
- Investigating a new product capability (`P1`–`P6`) or updating competitor benchmarks.
- Re-checking vendor free-tier quotas (Vercel, Neon, Upstash).

## Inputs Required
- Target competitors or platform services and evaluation criteria.
- [research-sources.md](../../../docs/research/research-sources.md).

## Step-by-Step Workflow
1. Query primary vendor documentation, API specs, and open-source repositories.
2. Distinguish transport encryption, storage encryption at rest, server-enforced ACLs, and genuine zero-knowledge client-side E2EE.
3. Record exact canonical URLs and access dates in `docs/research/research-sources.md`.
4. Rank opportunities qualitatively across User Value, Differentiation, Dev Effort, Op Cost, Security, and Maintainability.

## Verification Checklist
- [ ] Every external factual claim cites a verified `SRC-*` URL and date.
- [ ] Zero invented customer counts, market share percentages, or synthetic benchmarks.

## Failure Conditions
- Relying on marketing blurbs to claim "encrypted/private" behavior without checking key-management reality.

## Expected Output
Updated entries in `docs/research/*` with citations and ranked opportunity recommendations.
