# Warehouse Cloud MVP Design

## Goal

Build a cloud-ready web app that replaces daily Excel-based warehouse operations for construction-site material requests, stock in/out, inventory tracking, and operational alerts.

## Scope

The MVP covers one project-first workflow:

- Material catalog imported from existing Excel workbooks.
- Material request forms with approval states.
- Stock in/out forms with actual quantities.
- Stock ledger as the source of truth.
- Dashboard alerts for negative stock, materials still needed, materials not yet arrived, and pending approvals.
- Supabase-ready database schema, RLS policies, and client wiring.

Excel is used only for import/export. Daily operations happen in the app.

## Architecture

The app is a Next.js App Router project deployable to Vercel. It runs with local seed data by default so the team can test immediately, and it includes Supabase wiring for cloud deployment. Supabase will own Auth, PostgreSQL, RLS, and future file storage.

## Roles

- `admin`: manage all data and users.
- `manager`: approve, complete, or cancel forms.
- `warehouse`: create stock in/out transactions and confirm actual quantities.
- `requester`: create material requests.
- `viewer`: read dashboard and reports.

## Core Data Model

- `profiles`: user role and display name.
- `materials`: material catalog.
- `warehouses`: warehouse definitions.
- `suppliers`: suppliers and labor teams.
- `project_materials`: planned, requested, arrived, issued, and stock summary per material.
- `request_forms` and `request_items`: material request workflow.
- `stock_forms` and `stock_items`: stock in/out documents.
- `stock_ledger`: immutable transaction ledger used to calculate stock.
- `audit_logs`: change history.

## UI

The primary screen is a dense operations dashboard with sidebar navigation, KPI strip, alert table, inventory table, and approval/activity panel. The UI prioritizes scanning, filtering, and repeated action over marketing-style presentation.

## Validation Rules

- Material codes are unique.
- Request item quantity must be positive.
- Stock item actual quantity must be positive before confirmation.
- Stock can go negative only if a manager/admin override is later added; MVP highlights negative stock but does not hide it.
- Form status transitions are limited to draft/pending/approved/completed/cancelled.

## Testing

The MVP is verified through TypeScript build checks and a local browser run. Supabase SQL is provided as a migration file and can be applied once a Supabase project is available.
