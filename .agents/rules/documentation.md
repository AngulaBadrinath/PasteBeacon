---
trigger: model_decision
description: Apply whenever updating docs, README, traceability matrices, or research sources.
---

# Documentation & Traceability Rules

1. **Traceability Sync:** Keep `docs/requirements/requirements-traceability-matrix.md` and `docs/PROJECT-READINESS.md` synchronized with actual repository reality—never mark planned design as implemented code.
2. **External Claim Citations:** Every external competitor or pricing factual claim in `docs/` must include a verified primary source URL and access date in `docs/research/research-sources.md`.
3. **No Fabricated Metrics:** Never invent user counts, adoption percentages, or unmeasured performance benchmarks.
4. **README Completeness:** Keep root `README.md` accurate with project description, local setup instructions, persistence-layer explanation, standard install/start commands, and notable design decisions (`REQ-REPO-001`).
5. **Preserve Existing Comments:** Do not remove unrelated docstrings or architectural notes when editing files.
