alter type public.user_role add value if not exists 'commander';
alter type public.user_role add value if not exists 'deputy_commander';
alter type public.user_role add value if not exists 'qs';
alter type public.user_role add value if not exists 'technical';

alter table public.profiles
  add column if not exists email text unique;

create table if not exists public.member_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role public.user_role not null default 'viewer',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'cancelled')),
  invited_by uuid references public.profiles(id),
  accepted_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  unique (email, status)
);

alter table public.member_invites enable row level security;

create or replace function app_private.current_user_role_text()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.role::text from public.profiles p where p.id = auth.uid()),
    'viewer'
  )
$$;

create or replace function app_private.has_any_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.current_user_role_text() = any(allowed_roles)
$$;

create or replace function app_private.can_manage_members()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.has_any_role(array['admin'])
$$;

create or replace function app_private.can_manage_materials()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.has_any_role(array['admin', 'commander', 'manager', 'qs'])
$$;

create or replace function app_private.can_create_requests()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.has_any_role(array['admin', 'commander', 'manager', 'deputy_commander', 'technical', 'requester'])
$$;

create or replace function app_private.can_create_stock_forms()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.has_any_role(array['admin', 'commander', 'manager', 'deputy_commander', 'technical', 'requester'])
$$;

create or replace function app_private.can_approve_forms()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.has_any_role(array['admin', 'commander', 'manager', 'deputy_commander'])
$$;

create or replace function app_private.can_record_stock()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app_private.has_any_role(array['admin', 'warehouse'])
$$;

grant execute on function app_private.current_user_role_text() to authenticated;
grant execute on function app_private.has_any_role(text[]) to authenticated;
grant execute on function app_private.can_manage_members() to authenticated;
grant execute on function app_private.can_manage_materials() to authenticated;
grant execute on function app_private.can_create_requests() to authenticated;
grant execute on function app_private.can_create_stock_forms() to authenticated;
grant execute on function app_private.can_approve_forms() to authenticated;
grant execute on function app_private.can_record_stock() to authenticated;

create or replace function app_private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  invited_role public.user_role;
  assigned_role public.user_role := 'viewer'::public.user_role;
  normalized_email text := lower(new.email);
  profile_name text;
begin
  select mi.role
  into invited_role
  from public.member_invites mi
  where lower(mi.email) = normalized_email
    and mi.status = 'pending'
  order by mi.created_at desc
  limit 1;

  if not exists (select 1 from public.profiles) then
    assigned_role := 'admin'::public.user_role;
  elsif invited_role is not null then
    assigned_role := invited_role;
  end if;

  profile_name := coalesce(
    nullif(new.raw_user_meta_data->>'display_name', ''),
    split_part(new.email, '@', 1),
    'Thanh vien'
  );

  insert into public.profiles (id, email, display_name, role)
  values (new.id, normalized_email, profile_name, assigned_role)
  on conflict (id) do update
    set email = excluded.email,
        display_name = coalesce(public.profiles.display_name, excluded.display_name),
        updated_at = now();

  update public.member_invites
  set status = 'accepted',
      accepted_by = new.id,
      accepted_at = now()
  where lower(email) = normalized_email
    and status = 'pending';

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
  after insert on auth.users
  for each row execute function app_private.handle_new_auth_user();

insert into public.profiles (id, email, display_name, role)
select
  au.id,
  lower(au.email),
  coalesce(nullif(au.raw_user_meta_data->>'display_name', ''), split_part(au.email, '@', 1), 'Thanh vien'),
  case
    when row_number() over (order by au.created_at) = 1 then 'admin'::public.user_role
    else coalesce(mi.role, 'viewer'::public.user_role)
  end
from auth.users au
left join public.member_invites mi
  on lower(mi.email) = lower(au.email)
  and mi.status = 'pending'
on conflict (id) do update
  set email = excluded.email,
      updated_at = now();

drop policy if exists "profiles read own or admin" on public.profiles;
drop policy if exists "profiles admin update" on public.profiles;
drop policy if exists "profiles admin read all or read own" on public.profiles;
drop policy if exists "profiles admin updates all" on public.profiles;
drop policy if exists "profiles users update own display" on public.profiles;

create policy "profiles admin read all or read own"
on public.profiles for select
to authenticated
using (id = auth.uid() or app_private.can_manage_members());

create policy "profiles admin updates all"
on public.profiles for update
to authenticated
using (app_private.can_manage_members())
with check (app_private.can_manage_members());

create policy "profiles users update own display"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid() and role::text = app_private.current_user_role_text());

drop policy if exists "member invites admin read" on public.member_invites;
drop policy if exists "member invites admin insert" on public.member_invites;
drop policy if exists "member invites admin update" on public.member_invites;
drop policy if exists "member invites admin delete" on public.member_invites;

create policy "member invites admin read"
on public.member_invites for select
to authenticated
using (app_private.can_manage_members());

create policy "member invites admin insert"
on public.member_invites for insert
to authenticated
with check (app_private.can_manage_members());

create policy "member invites admin update"
on public.member_invites for update
to authenticated
using (app_private.can_manage_members())
with check (app_private.can_manage_members());

create policy "member invites admin delete"
on public.member_invites for delete
to authenticated
using (app_private.can_manage_members());

drop policy if exists "admin manages materials" on public.materials;
drop policy if exists "materials managers write" on public.materials;
drop policy if exists "material warehouses managers write" on public.material_warehouses;
drop policy if exists "project materials managers write" on public.project_materials;
drop policy if exists "project materials warehouse quantity update" on public.project_materials;

create policy "materials managers write"
on public.materials for all
to authenticated
using (app_private.can_manage_materials())
with check (app_private.can_manage_materials());

create policy "material warehouses managers write"
on public.material_warehouses for all
to authenticated
using (app_private.can_manage_materials())
with check (app_private.can_manage_materials());

create policy "project materials managers write"
on public.project_materials for all
to authenticated
using (app_private.can_manage_materials())
with check (app_private.can_manage_materials());

create policy "project materials warehouse quantity update"
on public.project_materials for update
to authenticated
using (app_private.can_record_stock())
with check (app_private.can_record_stock());

drop policy if exists "requesters create forms" on public.request_forms;
drop policy if exists "requesters update draft or pending forms" on public.request_forms;
drop policy if exists "request approvers update forms" on public.request_forms;
drop policy if exists "requesters create items" on public.request_items;
drop policy if exists "request creators update items" on public.request_items;
drop policy if exists "request approvers update items" on public.request_items;

create policy "requesters create forms"
on public.request_forms for insert
to authenticated
with check (app_private.can_create_requests());

create policy "requesters update draft or pending forms"
on public.request_forms for update
to authenticated
using (
  app_private.can_create_requests()
  and status in ('draft', 'pending')
  and (created_by = auth.uid() or app_private.can_manage_members())
)
with check (
  app_private.can_create_requests()
  and status in ('draft', 'pending')
);

create policy "request approvers update forms"
on public.request_forms for update
to authenticated
using (app_private.can_approve_forms())
with check (app_private.can_approve_forms());

create policy "requesters create items"
on public.request_items for insert
to authenticated
with check (app_private.can_create_requests());

create policy "request creators update items"
on public.request_items for update
to authenticated
using (app_private.can_create_requests() and status in ('draft', 'pending'))
with check (app_private.can_create_requests() and status in ('draft', 'pending'));

create policy "request approvers update items"
on public.request_items for update
to authenticated
using (app_private.can_approve_forms())
with check (app_private.can_approve_forms());

drop policy if exists "warehouse creates stock forms" on public.stock_forms;
drop policy if exists "warehouse updates stock forms" on public.stock_forms;
drop policy if exists "stock creators create forms" on public.stock_forms;
drop policy if exists "stock creators update pending forms" on public.stock_forms;
drop policy if exists "stock approvers update forms" on public.stock_forms;
drop policy if exists "warehouse completes approved forms" on public.stock_forms;
drop policy if exists "warehouse creates stock items" on public.stock_items;
drop policy if exists "stock creators create items" on public.stock_items;
drop policy if exists "warehouse updates stock items" on public.stock_items;
drop policy if exists "warehouse creates ledger" on public.stock_ledger;
drop policy if exists "warehouse records approved ledger" on public.stock_ledger;

create policy "stock creators create forms"
on public.stock_forms for insert
to authenticated
with check (app_private.can_create_stock_forms());

create policy "stock creators update pending forms"
on public.stock_forms for update
to authenticated
using (
  app_private.can_create_stock_forms()
  and status in ('draft', 'pending')
  and (owner_id = auth.uid() or app_private.can_manage_members())
)
with check (
  app_private.can_create_stock_forms()
  and status in ('draft', 'pending')
);

create policy "stock approvers update forms"
on public.stock_forms for update
to authenticated
using (app_private.can_approve_forms())
with check (app_private.can_approve_forms());

create policy "warehouse completes approved forms"
on public.stock_forms for update
to authenticated
using (app_private.can_record_stock() and status = 'approved')
with check (app_private.can_record_stock() and status = 'completed');

create policy "stock creators create items"
on public.stock_items for insert
to authenticated
with check (app_private.can_create_stock_forms());

create policy "warehouse updates stock items"
on public.stock_items for update
to authenticated
using (app_private.can_record_stock())
with check (app_private.can_record_stock());

create policy "warehouse records approved ledger"
on public.stock_ledger for insert
to authenticated
with check (
  app_private.can_record_stock()
  and exists (
    select 1
    from public.stock_forms sf
    where sf.id = stock_form_id
      and sf.status in ('approved', 'completed')
  )
);

drop policy if exists "system writes audit logs" on public.audit_logs;
create policy "system writes audit logs"
on public.audit_logs for insert
to authenticated
with check (
  app_private.can_manage_members()
  or app_private.can_manage_materials()
  or app_private.can_create_requests()
  or app_private.can_create_stock_forms()
  or app_private.can_approve_forms()
  or app_private.can_record_stock()
);

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage on schema public to authenticated;
grant select on public.project_material_status to authenticated;

create index if not exists idx_profiles_email on public.profiles (email);
create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_member_invites_email_status on public.member_invites (lower(email), status);
