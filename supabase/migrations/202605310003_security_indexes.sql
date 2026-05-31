drop policy if exists "system writes audit logs" on public.audit_logs;
create policy "system writes audit logs"
on public.audit_logs for insert
to authenticated
with check (app_private.current_user_role() in ('admin', 'manager'));

create index if not exists idx_material_warehouses_warehouse on public.material_warehouses (warehouse_id);
create index if not exists idx_project_materials_material on public.project_materials (material_id);
create index if not exists idx_request_forms_created_by on public.request_forms (created_by);
create index if not exists idx_request_forms_approved_by on public.request_forms (approved_by);
create index if not exists idx_request_items_request_form on public.request_items (request_form_id);
create index if not exists idx_request_items_material on public.request_items (material_id);
create index if not exists idx_request_items_supplier on public.request_items (supplier_id);
create index if not exists idx_stock_forms_supplier on public.stock_forms (supplier_id);
create index if not exists idx_stock_forms_owner on public.stock_forms (owner_id);
create index if not exists idx_stock_forms_approved_by on public.stock_forms (approved_by);
create index if not exists idx_stock_items_stock_form on public.stock_items (stock_form_id);
create index if not exists idx_stock_items_request_item on public.stock_items (request_item_id);
create index if not exists idx_stock_items_material on public.stock_items (material_id);
create index if not exists idx_stock_items_warehouse on public.stock_items (warehouse_id);
create index if not exists idx_stock_ledger_stock_form on public.stock_ledger (stock_form_id);
create index if not exists idx_stock_ledger_actor on public.stock_ledger (actor_id);
create index if not exists idx_audit_logs_actor on public.audit_logs (actor_id);
