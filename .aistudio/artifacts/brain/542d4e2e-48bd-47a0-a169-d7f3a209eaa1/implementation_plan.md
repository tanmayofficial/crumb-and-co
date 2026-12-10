# Crumb & Co. — Supabase Shared Pooler Connection & One-Command Setup

Configure the backend to automatically prefer `DATABASE_URL` whenever it is set—supporting your Supabase Shared Pooler (`port 6543` with TLS) seamlessly on Render, local development, or AI Studio Secrets while preserving automatic fallback to AI Studio Cloud SQL when `DATABASE_URL` is blank—and add a one-command database bootstrap and cake seeding script.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Your preferences are locked in below. Review the plan and click **Proceed** to apply these changes.

- **Confirmed Decision 1 (Connection Priority)**: Prefer `DATABASE_URL` automatically whenever it is set; fall back cleanly to structured `SQL_*` (Cloud SQL Unix socket on port `5432`) whenever `DATABASE_URL` is unset or empty.
- **Confirmed Decision 2 (Database Initialization)**: Provide both an idempotent one-command setup/seed script (`npm run db:setup`) and step-by-step Supabase SQL Editor instructions to create the tables and load all 10 eggless cakes.
- **Confirmed Decision 3 (CLI Scope)**: Skip the optional `npx skills add supabase/agent-skills` CLI tool and keep changes focused strictly on the app and deployment guide.

---

## 1. Overview & Core Concept

- **What It Does**: Eliminates manual code changes when moving between AI Studio's built-in Cloud SQL preview and your live Supabase Shared Pooler (`aws-1-ap-northeast-1.pooler.supabase.com:6543`), and gives you a single safe command to initialize tables and seed all 10 cakes on a fresh Supabase database.
- **Target Audience / Persona**: The store developer/owner connecting a newly created Supabase project from a local machine, Render Web Service, or AI Studio Secrets.
- **Key Value**: Zero-friction database switching with one environment variable (`DATABASE_URL`) and repeatable, idempotent database setup.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  - *Storefront Customers*: No visual changes required—the storefront, guest checkout drawer, UPI QR payment modal, and read-only **My Orders** tracker work identically against either Cloud SQL or Supabase.
  - *Developer / Baker Setup Flow*:
    1. Set `DATABASE_URL` in `.env` (locally), Render Environment Variables, or AI Studio Secrets (with special password characters percent-encoded).
    2. Run `npm run db:setup` once (or paste the two SQL files into Supabase SQL Editor) to create `cakes`, `orders`, and `order_items` and load all 10 cakes.
    3. Start or restart the server—the pool automatically connects via `DATABASE_URL` over TLS to Supabase port `6543`.
- **Interactive Feedback & Motion**:
  - The setup script logs clear, non-sensitive progress (target connection mode, tables verified, and `10 cakes ready`) without ever printing passwords or connection URIs.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: `DATABASE_URL` First, Cloud SQL `SQL_*` Automatic Fallback**
  - *Chosen Approach*: Check `process.env.DATABASE_URL` first when initializing the PostgreSQL pool; if empty, use `SQL_HOST` / `SQL_USER` / `SQL_PASSWORD` / `SQL_DB_NAME` (pinning port `5432` without TLS for Cloud SQL Unix sockets).
  - *Why*: Lets you switch this AI Studio preview or Render to Supabase simply by setting `DATABASE_URL`, while guaranteeing the AI Studio preview continues working automatically on Cloud SQL if `DATABASE_URL` is not configured.
  - *Alternatives Considered*: Keeping `SQL_HOST` highest priority (which prevents `DATABASE_URL` from taking effect in AI Studio because Cloud SQL always injects `SQL_HOST`).
- **Decision 2: Supabase Shared Pooler (Port `6543`) Compatibility**
  - *Chosen Approach*: Configure `node-postgres` (`pg.Pool`) with TLS enabled automatically for remote `DATABASE_URL` hosts, conservative pool sizing suitable for Supabase's free shared pooler, and unnamed parameterized queries compatible with PgBouncer transaction pooling on port `6543`.
  - *Why*: Supabase's free Shared Pooler on port `6543` requires SSL and IPv4-friendly pooling, and works reliably with Render's free tier without IPv6 connection issues.
  - *Alternatives Considered*: Direct connection on port `5432` (often IPv6-only on Supabase free tier, which fails on Render free instances).
- **Decision 3: Idempotent One-Command Setup Script**
  - *Chosen Approach*: Add an `npm run db:setup` script that runs the idempotent schema creation (`CREATE TABLE IF NOT EXISTS`, indexes, and `updated_at` trigger) followed by parameterized upserts (`ON CONFLICT (slug) DO UPDATE`) for all 10 eggless cakes.
  - *Why*: Safe to run once or multiple times without duplicating cakes or wiping existing customer orders.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Database Routing & Bootstrap Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Application / Setup Entry Point                      │
│   Express API Server  ·  Unified Dev Server  ·  npm run db:setup        │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     PostgreSQL Pool Resolver                            │
│                                                                         │
│  Is DATABASE_URL set (non-empty)?                                       │
│    ├─ YES ──▶ Connect via DATABASE_URL                                  │
│    │          • Remote host (Supabase pooler :6543) → TLS enabled       │
│    │          • Localhost / 127.0.0.1               → TLS off           │
│    │          • Unnamed parameterized queries (PgBouncer safe)          │
│    │                                                                    │
│    └─ NO  ──▶ Fallback to structured SQL_* variables                    │
│               • Unix socket (/app/cloudsql/...) → Port 5432, TLS off    │
│               • External TCP SQL_HOST           → SQL_PORT + SQL_SSL    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│            PostgreSQL Database (Supabase or Cloud SQL)                  │
│   Tables: cakes (10 eggless items) · orders · order_items               │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Schema & Seed Parity**: `npm run db:setup` uses the exact same schema (`cakes`, `orders`, `order_items`, indexes, and `updated_at` trigger) and 10-cake catalog data already used in the app, guaranteeing identical cake IDs, weights, style options, and INR pricing on both Cloud SQL and Supabase.
- **Zero Destructive Mutations**: The setup script never drops tables or clears `orders`; re-running it only ensures tables exist and refreshes catalog items cleanly.

### Interactive Component & State Mapping

- **No Frontend Regression**: All existing API contracts (`GET /api/health`, `GET /api/cakes`, `POST /api/orders`, `POST /api/orders/:orderCode/confirm-payment`, `GET /api/orders?phone=...`) remain unchanged and immediately serve data from whichever PostgreSQL backend is active.
- **Updated Deployment Guide**: Update the free deployment instructions to highlight Supabase's Shared Pooler (port `6543`), password percent-encoding reminder, `npm run db:setup`, and exact Render + Vercel environment settings.

### Security & Integrity Safeguards

- **Credentials Stay Strictly in Environment Variables**: Neither the database password nor any real Supabase connection string is ever stored in source files, `.env.example`, or documentation; all examples use safe placeholders.
- **No Secret Leakage in Logs**: Both the database pool and `npm run db:setup` log only sanitized status messages (connection mode and row counts) and never print `DATABASE_URL` or passwords.
- **Parameterized Queries & Option A Integrity**: All cake upserts and runtime queries use parameterized statements, and order status transitions to `READY` remain restricted to direct database access.
