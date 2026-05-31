# Warehouse Cloud MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a cloud-ready warehouse operations MVP that replaces daily Excel workflows.

**Architecture:** Create a Next.js App Router app with local seed data for immediate testing and Supabase-ready schema/client modules for cloud deployment. Keep data helpers separate from UI components so the app can switch from seed data to live Supabase queries later.

**Tech Stack:** Next.js, React, TypeScript, Supabase, CSS modules/global CSS, lucide-react.

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `next.config.mjs`
- Create: `tsconfig.json`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

- [x] Create a Next.js app shell with TypeScript.
- [x] Add app metadata and global styling.
- [x] Add a dashboard entry page.

### Task 2: Domain Data and Calculations

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/seed-data.ts`
- Create: `src/lib/warehouse-metrics.ts`

- [x] Define domain types for materials, requests, stock forms, and ledger entries.
- [x] Add seed data based on the Excel files.
- [x] Add metric helpers for stock alerts and dashboard totals.

### Task 3: Dashboard UI

**Files:**
- Create: `src/components/app-shell.tsx`
- Create: `src/components/dashboard.tsx`
- Create: `src/components/tables.tsx`
- Modify: `src/app/page.tsx`

- [x] Build the app shell, sidebar, KPI strip, alert table, inventory table, and approval panel.
- [x] Use compact operational styling and responsive layout.

### Task 4: Supabase Readiness

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `supabase/migrations/202605310001_warehouse_mvp.sql`
- Create: `.env.example`
- Create: `README.md`

- [x] Add Supabase browser client setup.
- [x] Add database schema and RLS policies.
- [x] Document environment variables, install, dev, build, and deploy flow.

### Task 5: Verification

**Commands:**
- `npm install`
- `npm run build`
- `npm run dev`

- [ ] Install dependencies.
- [ ] Run production build.
- [ ] Start local dev server for manual testing.
