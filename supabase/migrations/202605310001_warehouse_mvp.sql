create extension if not exists "pgcrypto";

create schema if not exists app_private;

create type public.user_role as enum ('admin', 'manager', 'warehouse', 'requester', 'viewer');
create type public.form_status as enum ('draft', 'pending', 'approved', 'completed', 'cancelled');
create type public.stock_direction as enum ('in', 'out', 'return');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role public.user_role not null default 'viewer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.warehouses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  manager_code text,
  note text,
  created_at timestamptz not null default now()
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  supplier_group text not null,
  name text not null,
  label text,
  phone text,
  email text,
  note text,
  created_at timestamptz not null default now()
);

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category text not null,
  unit text not null,
  model text,
  brand text,
  spec text,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.material_warehouses (
  material_id uuid not null references public.materials(id) on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  primary key (material_id, warehouse_id)
);

create table public.project_materials (
  id uuid primary key default gen_random_uuid(),
  project_code text not null,
  material_id uuid not null references public.materials(id),
  contract_quantity numeric(14, 3) not null default 0,
  planned_quantity numeric(14, 3) not null default 0,
  requested_quantity numeric(14, 3) not null default 0,
  arrived_quantity numeric(14, 3) not null default 0,
  issued_quantity numeric(14, 3) not null default 0,
  returned_quantity numeric(14, 3) not null default 0,
  actual_stock numeric(14, 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_code, material_id)
);

create table public.request_forms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  project_code text not null,
  system_name text,
  title text not null,
  requester_name text not null,
  requested_at date not null default current_date,
  status public.form_status not null default 'draft',
  created_by uuid references public.profiles(id),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.request_items (
  id uuid primary key default gen_random_uuid(),
  request_form_id uuid not null references public.request_forms(id) on delete cascade,
  material_id uuid not null references public.materials(id),
  requested_quantity numeric(14, 3) not null check (requested_quantity > 0),
  cumulative_issued_quantity numeric(14, 3) not null default 0,
  remaining_quantity numeric(14, 3) not null default 0,
  required_date date,
  supplier_id uuid references public.suppliers(id),
  note text,
  status public.form_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.stock_forms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  direction public.stock_direction not null,
  supplier_id uuid references public.suppliers(id),
  title text not null,
  happened_at date not null default current_date,
  status public.form_status not null default 'draft',
  owner_id uuid references public.profiles(id),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stock_items (
  id uuid primary key default gen_random_uuid(),
  stock_form_id uuid not null references public.stock_forms(id) on delete cascade,
  request_item_id uuid references public.request_items(id),
  material_id uuid not null references public.materials(id),
  warehouse_id uuid not null references public.warehouses(id),
  planned_quantity numeric(14, 3) not null default 0,
  actual_quantity numeric(14, 3) not null check (actual_quantity >= 0),
  note text,
  created_at timestamptz not null default now()
);

create table public.stock_ledger (
  id uuid primary key default gen_random_uuid(),
  happened_at timestamptz not null default now(),
  stock_form_id uuid references public.stock_forms(id),
  material_id uuid not null references public.materials(id),
  warehouse_id uuid not null references public.warehouses(id),
  direction public.stock_direction not null,
  quantity numeric(14, 3) not null check (quantity > 0),
  actor_id uuid references public.profiles(id),
  note text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid,
  action text not null,
  actor_id uuid references public.profiles(id),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create view public.project_material_status
with (security_invoker = true)
as
select
  pm.id,
  pm.project_code,
  m.code as material_code,
  m.name as material_name,
  m.category,
  m.unit,
  pm.contract_quantity,
  pm.planned_quantity,
  pm.requested_quantity,
  pm.arrived_quantity,
  pm.issued_quantity,
  pm.returned_quantity,
  (pm.arrived_quantity - pm.issued_quantity + pm.returned_quantity) as book_stock,
  pm.actual_stock,
  greatest(pm.planned_quantity - pm.requested_quantity, 0) as remaining_to_request,
  greatest(pm.requested_quantity - pm.arrived_quantity, 0) as remaining_to_arrive
from public.project_materials pm
join public.materials m on m.id = pm.material_id;

create or replace function app_private.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.role from public.profiles p where p.id = auth.uid()),
    'viewer'::public.user_role
  )
$$;

grant usage on schema app_private to authenticated;
grant execute on function app_private.current_user_role() to authenticated;

alter table public.profiles enable row level security;
alter table public.warehouses enable row level security;
alter table public.suppliers enable row level security;
alter table public.materials enable row level security;
alter table public.material_warehouses enable row level security;
alter table public.project_materials enable row level security;
alter table public.request_forms enable row level security;
alter table public.request_items enable row level security;
alter table public.stock_forms enable row level security;
alter table public.stock_items enable row level security;
alter table public.stock_ledger enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles read own or admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or app_private.current_user_role() = 'admin');

create policy "profiles admin update"
on public.profiles for update
to authenticated
using (app_private.current_user_role() = 'admin')
with check (app_private.current_user_role() = 'admin');

create policy "reference data readable"
on public.warehouses for select
to authenticated
using (true);

create policy "suppliers readable"
on public.suppliers for select
to authenticated
using (true);

create policy "materials readable"
on public.materials for select
to authenticated
using (true);

create policy "material warehouses readable"
on public.material_warehouses for select
to authenticated
using (true);

create policy "project materials readable"
on public.project_materials for select
to authenticated
using (true);

create policy "request forms readable"
on public.request_forms for select
to authenticated
using (true);

create policy "request items readable"
on public.request_items for select
to authenticated
using (true);

create policy "stock forms readable"
on public.stock_forms for select
to authenticated
using (true);

create policy "stock items readable"
on public.stock_items for select
to authenticated
using (true);

create policy "stock ledger readable"
on public.stock_ledger for select
to authenticated
using (true);

create policy "audit logs readable by managers"
on public.audit_logs for select
to authenticated
using (app_private.current_user_role() in ('admin', 'manager'));

create policy "admin manages reference warehouses"
on public.warehouses for all
to authenticated
using (app_private.current_user_role() = 'admin')
with check (app_private.current_user_role() = 'admin');

create policy "admin manages suppliers"
on public.suppliers for all
to authenticated
using (app_private.current_user_role() = 'admin')
with check (app_private.current_user_role() = 'admin');

create policy "admin manages materials"
on public.materials for all
to authenticated
using (app_private.current_user_role() = 'admin')
with check (app_private.current_user_role() = 'admin');

create policy "requesters create forms"
on public.request_forms for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager', 'requester'));

create policy "requesters update draft or pending forms"
on public.request_forms for update
to authenticated
using (app_private.current_user_role() in ('admin', 'manager', 'requester'))
with check (app_private.current_user_role() in ('admin', 'manager', 'requester'));

create policy "requesters create items"
on public.request_items for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager', 'requester'));

create policy "warehouse creates stock forms"
on public.stock_forms for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager', 'warehouse'));

create policy "warehouse updates stock forms"
on public.stock_forms for update
to authenticated
using (app_private.current_user_role() in ('admin', 'manager', 'warehouse'))
with check (app_private.current_user_role() in ('admin', 'manager', 'warehouse'));

create policy "warehouse creates stock items"
on public.stock_items for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager', 'warehouse'));

create policy "warehouse creates ledger"
on public.stock_ledger for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager', 'warehouse'));

create policy "system writes audit logs"
on public.audit_logs for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager'));

create index idx_materials_code on public.materials (code);
create index idx_materials_category on public.materials (category);
create index idx_material_warehouses_warehouse on public.material_warehouses (warehouse_id);
create index idx_project_materials_material on public.project_materials (material_id);
create index idx_request_forms_status on public.request_forms (status);
create index idx_request_forms_created_by on public.request_forms (created_by);
create index idx_request_forms_approved_by on public.request_forms (approved_by);
create index idx_request_items_request_form on public.request_items (request_form_id);
create index idx_request_items_material on public.request_items (material_id);
create index idx_request_items_supplier on public.request_items (supplier_id);
create index idx_stock_forms_status on public.stock_forms (status);
create index idx_stock_forms_supplier on public.stock_forms (supplier_id);
create index idx_stock_forms_owner on public.stock_forms (owner_id);
create index idx_stock_forms_approved_by on public.stock_forms (approved_by);
create index idx_stock_items_stock_form on public.stock_items (stock_form_id);
create index idx_stock_items_request_item on public.stock_items (request_item_id);
create index idx_stock_items_material on public.stock_items (material_id);
create index idx_stock_items_warehouse on public.stock_items (warehouse_id);
create index idx_stock_ledger_material on public.stock_ledger (material_id);
create index idx_stock_ledger_warehouse on public.stock_ledger (warehouse_id);
create index idx_stock_ledger_stock_form on public.stock_ledger (stock_form_id);
create index idx_stock_ledger_actor on public.stock_ledger (actor_id);
create index idx_audit_logs_actor on public.audit_logs (actor_id);
