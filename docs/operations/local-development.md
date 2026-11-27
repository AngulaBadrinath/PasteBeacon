# Local Development Guide

**Version:** 0.2.0 (Prompt 02 — Scaffold & Database Foundation)  
**Platform Notes:** Commands below are verified for Windows 11 PowerShell inside the repository root.

---

## 1. Prerequisites
- **Node.js:** `22.x` (`v22.22.3` verified)
- **npm:** `11.x` (`11.2.0` verified)
- **PostgreSQL:** Neon PostgreSQL database URL (or local PostgreSQL instance) for runtime persistence & DB integration tests.

## 2. Initial Setup
1. Install dependencies:
   ```powershell
   npm install
   ```
2. Create local environment file from template:
   ```powershell
   Copy-Item .env.example .env.local
   ```
3. Edit `.env.local` and set `DATABASE_URL` to your Neon PostgreSQL connection string (`?sslmode=require`).

## 3. Database Migrations
- Generate migrations after schema edits:
  ```powershell
  npm run db:generate
  ```
- Apply migrations to your configured database:
  ```powershell
  npm run db:migrate
  ```

## 4. Running & Verifying Locally
- Start development server (serves on port `3000`):
  ```powershell
  npm run dev
  ```
- Run unit tests (no `DATABASE_URL` required):
  ```powershell
  npm run test
  ```
- Run live database integration tests (requires `DATABASE_URL`):
  ```powershell
  npm run test:db
  ```
- Typecheck, lint, and production build:
  ```powershell
  npm run typecheck
  npm run lint
  npm run build
  npm run start
  ```
