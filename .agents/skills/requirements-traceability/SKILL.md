---
name: requirements-traceability
description: Maintains bidirectional traceability between PasteBeacon requirements, ADRs, implementation modules, and executed test evidence. Use when scoping features, updating the traceability matrix, or verifying release readiness.
---

# Requirements Traceability

## Purpose
Ensure every PasteBeacon requirement (`REQ-*`) is grounded in an authoritative source, mapped to design decisions, linked to code and tests, and never marked verified without executed evidence.

## When to Invoke
- Adding, modifying, or reviewing P0 or roadmap requirements.
- Completing an implementation milestone and updating verification status.
- Auditing whether scope creep violates P0 contracts.

## Inputs Required
- Target requirement or PR diff.
- [assignment-requirements.md](../../../docs/requirements/assignment-requirements.md) and [requirements-traceability-matrix.md](../../../docs/requirements/requirements-traceability-matrix.md).

## Step-by-Step Workflow
1. Identify the authoritative requirement source (PDF assignment, PRD, or approved ADR) and assign or confirm its unique `REQ-*` ID.
2. Verify priority (`P0` overrides `P1`–`P6`) and check [open-questions.md](../../../docs/requirements/open-questions.md) for unresolved ambiguities.
3. Map the requirement to its governing ADR, planned/actual source files, and test IDs (`TC-*`).
4. Only update status from `Planned` -> `Implemented` -> `Verified` after reading actual code and observing passing post-edit test output.

## Verification Checklist
- [ ] Every requirement has unique ID, source, priority, ADR, component, test ID, and factual status.
- [ ] Zero unverified requirements are marked `Verified`.
- [ ] P0 routes and schemas remain unbroken.

## Failure Conditions
- Marking a requirement `Implemented` or `Verified` based solely on documentation or prior runs.
- Introducing P1+ changes that break P0 contracts.

## Expected Output
Updated traceability rows in `docs/requirements/requirements-traceability-matrix.md` and explicit gap/readiness summary.
