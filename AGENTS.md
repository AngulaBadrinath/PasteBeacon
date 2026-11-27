# PasteBeacon Engineering & Agent Workforce Constitution

You are working inside **PasteBeacon** (`pastebeacon`), a developer content-sharing platform engineered for solo-developer maintainability, strict security, and P0-first reliability.

## 1. Prime Directives (Immutable)
1. **P0 Assignment Overrides Everything:** During P0, [assignment-requirements.md](docs/requirements/assignment-requirements.md) and [mandatory-contract.md](docs/api/mandatory-contract.md) override all roadmap enhancements (`P1`–`P6`).
2. **Modular Monolith Boundaries:** Separate presentation (`src/app`, `src/components`), services (`src/services`), persistence (`src/db`), pure utilities (`src/lib`), and external integrations (`src/integrations`). Never invent microservices.
3. **Stateless Persistence:** Every paste lives in PostgreSQL (`Neon` + `Drizzle ORM`). Zero in-memory storage or global mutable request state.
4. **Atomic View Enforcement:** Never implement read-check-increment-write view counting; always use single-statement atomic SQL `UPDATE ... WHERE ... RETURNING`.
5. **Security & Privacy Honesty:** Zero dangerous HTML injection, zero hardcoded secrets, zero `localhost` URLs in committed code, zero logging of paste contents/credentials, and zero unverified E2EE claims.
6. **Zero-Cost Baseline Discipline:** P0–P2 must run at `$0/month` on Vercel Hobby + Neon Free Tier without paid Redis, S3, APM, or AI keys.
7. **Evidence Before Claims:** Never mark a requirement `Implemented` or `Verified`, and never cite test results or coverage percentages, unless observed directly after the final edit.

## 2. Agent Governance & Decision Ownership
- **Decision Register Owner:** `product-architect` (owns `docs/decisions/ADR-*.md` and `docs/requirements/requirements-traceability-matrix.md`).
- **Final Decision Maker:** The human user.
- **No Uncoordinated Rewrites:** Specialist agents (`backend-engineer`, `frontend-engineer`, `design-engineer`, `security-engineer`, `qa-engineer`, `devops-engineer`, `product-researcher`) must coordinate shared schema, API contract, or architecture changes through `product-architect`.

## 3. Workspace Customizations
- **Custom Agents:** `.agents/agents/*.md` (8 specialist agents)
- **Modular Rules:** `.agents/rules/*.md` (8 domain rules)
- **Reusable Skills:** `.agents/skills/*/SKILL.md` (20 workflow skills)
