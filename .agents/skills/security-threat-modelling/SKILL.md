---
name: security-threat-modelling
description: Conducts STRIDE threat modeling, trust-boundary review, and security checklist verification for new features or architectural changes. Use before implementing auth, encryption, webhooks, AI, or API changes.
---

# Security Threat Modelling

## Purpose
Identify security vulnerabilities, privacy leaks, and trust-boundary gaps before code is written.

## When to Invoke
- Designing or modifying authentication, visibility controls, encryption, webhooks, file uploads, or AI endpoints.
- Auditing PRs against [threat-model.md](../../../docs/security/threat-model.md).

## Inputs Required
- Proposed feature architecture, data flow diagram, and affected endpoints/tables.

## Step-by-Step Workflow
1. Map all trust boundaries (untrusted client, app server, database, external providers).
2. Enumerate STRIDE threats (Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation of Privilege).
3. Check PasteBeacon invariants: no secret logging, no SSRF on outbound URLs, no IDOR on owned resources, no misleading E2EE claims.
4. Define concrete mitigations, residual risks, and mandatory security test cases.

## Verification Checklist
- [ ] All trust boundaries and failure modes documented in `docs/security/threat-model.md`.
- [ ] Every `HIGH`/`CRITICAL` threat has an automated test case mapped.

## Failure Conditions
- Inventing custom crypto, omitting residual risk disclosure, or leaving IDOR/SSRF paths unmitigated.

## Expected Output
Updated threat matrix entries and actionable security gate requirements.
