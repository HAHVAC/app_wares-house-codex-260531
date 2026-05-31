# Warehouse Cloud MVP

Cloud-ready MVP to replace daily Excel operations for construction warehouse workflows.

## What Is Implemented

- Next.js dashboard shell for warehouse operations.
- Seed data derived from the current Excel workbooks.
- KPI alerts for negative stock, materials still needed, materials not yet arrived, and pending approvals.
- Material inventory table.
- Request approval and recent stock document panels.
- Supabase client wiring with magic-link sign-in.
- Live Supabase adapter for the `app_wares-house-codex-260531` schema.
- Auth profile bootstrap: the first signed-in user becomes `admin`; invited users inherit the invited role.
- Member management for admin, including role assignment.
- Role-gated live operations for material creation, material requests, stock forms, approvals, and warehouse ledger recording.
- Supabase hardening migration for the existing database.
- Production deployment on Vercel.

## Production

```text
https://warehouse-cloud-mvp.vercel.app
```

## Local Development

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

The app works without Supabase credentials using local seed data. The deployed app is configured with the public Supabase URL and publishable key for `app_wares-house-codex-260531`.

## Supabase Setup

1. Use Supabase project `app_wares-house-codex-260531`.
2. Apply `supabase/migrations/202605310001_warehouse_mvp.sql`.
3. Copy `.env.example` to `.env.local`.
4. Set:

```text
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

Never expose the Supabase service role key in the browser.

## Deploy To Vercel

This workspace is linked to Vercel project `warehouse-cloud-mvp`.

```powershell
npx vercel deploy --prod --scope hahvacs-projects
```

## Excel Migration Path

The existing workbooks stay as import sources:

- `TL-Data vat tu, thiet bi.xlsx`: catalog, groups, warehouses.
- `TA-LiteOne-Quan ly kho-2025.05.17.xlsx`: project materials, requests, stock forms, stock detail, suppliers.

Recommended import order:

1. Warehouses.
2. Suppliers.
3. Materials.
4. Project material quantities.
5. Request forms and request items.
6. Stock forms and stock items.
7. Stock ledger entries.

## Next Implementation Steps

- Import live Excel data into the existing Supabase schema.
- Add print/PDF templates for approved documents.
- Add project/site assignments once there are multiple active construction sites.
