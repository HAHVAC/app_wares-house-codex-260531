create index if not exists idx_member_invites_invited_by on public.member_invites (invited_by);
create index if not exists idx_member_invites_accepted_by on public.member_invites (accepted_by);

drop policy if exists "admin manages reference warehouses" on public.warehouses;
create policy "admin inserts warehouses"
on public.warehouses for insert
to authenticated
with check (app_private.can_manage_members());

create policy "admin updates warehouses"
on public.warehouses for update
to authenticated
using (app_private.can_manage_members())
with check (app_private.can_manage_members());

create policy "admin deletes warehouses"
on public.warehouses for delete
to authenticated
using (app_private.can_manage_members());

drop policy if exists "admin manages suppliers" on public.suppliers;
create policy "admin inserts suppliers"
on public.suppliers for insert
to authenticated
with check (app_private.can_manage_members());

create policy "admin updates suppliers"
on public.suppliers for update
to authenticated
using (app_private.can_manage_members())
with check (app_private.can_manage_members());

create policy "admin deletes suppliers"
on public.suppliers for delete
to authenticated
using (app_private.can_manage_members());

drop policy if exists "materials managers write" on public.materials;
create policy "materials managers insert"
on public.materials for insert
to authenticated
with check (app_private.can_manage_materials());

create policy "materials managers update"
on public.materials for update
to authenticated
using (app_private.can_manage_materials())
with check (app_private.can_manage_materials());

create policy "materials managers delete"
on public.materials for delete
to authenticated
using (app_private.can_manage_materials());

drop policy if exists "material warehouses managers write" on public.material_warehouses;
create policy "material warehouses managers insert"
on public.material_warehouses for insert
to authenticated
with check (app_private.can_manage_materials());

create policy "material warehouses managers update"
on public.material_warehouses for update
to authenticated
using (app_private.can_manage_materials())
with check (app_private.can_manage_materials());

create policy "material warehouses managers delete"
on public.material_warehouses for delete
to authenticated
using (app_private.can_manage_materials());

drop policy if exists "project materials managers write" on public.project_materials;
drop policy if exists "project materials warehouse quantity update" on public.project_materials;
create policy "project materials managers insert"
on public.project_materials for insert
to authenticated
with check (app_private.can_manage_materials());

create policy "project materials managers delete"
on public.project_materials for delete
to authenticated
using (app_private.can_manage_materials());

create policy "project materials update by role"
on public.project_materials for update
to authenticated
using (app_private.can_manage_materials() or app_private.can_record_stock())
with check (app_private.can_manage_materials() or app_private.can_record_stock());

drop policy if exists "profiles admin read all or read own" on public.profiles;
drop policy if exists "profiles admin updates all" on public.profiles;
drop policy if exists "profiles users update own display" on public.profiles;
create policy "profiles admin read all or read own"
on public.profiles for select
to authenticated
using (id = (select auth.uid()) or app_private.can_manage_members());

create policy "profiles update by role"
on public.profiles for update
to authenticated
using (app_private.can_manage_members() or id = (select auth.uid()))
with check (
  app_private.can_manage_members()
  or (id = (select auth.uid()) and role::text = app_private.current_user_role_text())
);

drop policy if exists "requesters update draft or pending forms" on public.request_forms;
drop policy if exists "request approvers update forms" on public.request_forms;
create policy "request forms update by workflow role"
on public.request_forms for update
to authenticated
using (
  app_private.can_approve_forms()
  or (
    app_private.can_create_requests()
    and status in ('draft', 'pending')
    and (created_by = (select auth.uid()) or app_private.can_manage_members())
  )
)
with check (
  app_private.can_approve_forms()
  or (
    app_private.can_create_requests()
    and status in ('draft', 'pending')
  )
);

drop policy if exists "request creators update items" on public.request_items;
drop policy if exists "request approvers update items" on public.request_items;
create policy "request items update by workflow role"
on public.request_items for update
to authenticated
using (
  app_private.can_approve_forms()
  or (app_private.can_create_requests() and status in ('draft', 'pending'))
)
with check (
  app_private.can_approve_forms()
  or (app_private.can_create_requests() and status in ('draft', 'pending'))
);

drop policy if exists "stock creators update pending forms" on public.stock_forms;
drop policy if exists "stock approvers update forms" on public.stock_forms;
drop policy if exists "warehouse completes approved forms" on public.stock_forms;
create policy "stock forms update by workflow role"
on public.stock_forms for update
to authenticated
using (
  app_private.can_approve_forms()
  or (
    app_private.can_create_stock_forms()
    and status in ('draft', 'pending')
    and (owner_id = (select auth.uid()) or app_private.can_manage_members())
  )
  or (app_private.can_record_stock() and status = 'approved')
)
with check (
  app_private.can_approve_forms()
  or (
    app_private.can_create_stock_forms()
    and status in ('draft', 'pending')
  )
  or (app_private.can_record_stock() and status = 'completed')
);
