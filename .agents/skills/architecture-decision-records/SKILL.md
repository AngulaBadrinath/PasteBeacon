---
name: architecture-decision-records
description: Authors and updates Architecture Decision Records (ADRs) documenting context, alternatives, trade-offs, security, and operational impact. Use when making or revising significant technical decisions.
---

# Architecture Decision Records

## Purpose
Keep every major PasteBeacon architectural, database, security, and dependency choice transparent, auditable, and reversible.

## When to Invoke
- Selecting or changing a core framework, storage engine, cryptography primitive, auth model, or paid dependency.
- Resolving an open architectural question (`OQ-*`).

## Inputs Required
- Decision topic, constraints, candidate alternatives, and cost/security implications.
- Existing ADRs under `docs/decisions/`.

## Step-by-Step Workflow
1. Check existing `docs/decisions/ADR-*.md` to ensure no conflicting active decision exists.
2. Draft the next sequential `ADR-NNNN-<slug>.md` including: Status, Date, Owner, Context, Decision, Alternatives Considered, Consequences & Trade-Offs, Security Implications, and Operational Implications.
3. Set Status to `Proposed` until validated by implementation/tests, then promote to `Accepted`.
4. Link the ADR from affected architecture docs and the traceability matrix.

## Verification Checklist
- [ ] Alternatives and trade-offs are honestly evaluated.
- [ ] Security and cost impacts are explicitly addressed.
- [ ] Unvalidated decisions are not marked permanently accepted.

## Failure Conditions
- Making silent architectural shifts in code without updating or superseding the relevant ADR.

## Expected Output
A complete `docs/decisions/ADR-NNNN-*.md` file linked in project documentation.
