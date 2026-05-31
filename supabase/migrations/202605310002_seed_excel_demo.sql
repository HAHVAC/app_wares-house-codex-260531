insert into public.warehouses (code, name, manager_code)
values
  ('K01', 'Goertek', 'TL0095'),
  ('K02', 'Huu Nghi', 'TL0073'),
  ('K04', 'LiteOne Quang Ninh', 'TL0063')
on conflict (code) do nothing;

insert into public.suppliers (code, supplier_group, name, label)
values
  ('NCC309', 'NCC_Nhan cong', 'Doi thi cong nha B03', 'NCC309'),
  ('NCC314', 'NCC_Nhan cong', 'Doi ong xoan HDPE', 'NCC314'),
  ('NCC396', 'NCC_Nhan cong', 'Doi ha tang HDPE', 'NCC396'),
  ('NCC001', 'NCC_Vat tu', 'Cong ty TNHH Thuong mai Thep Thanh Tung', 'THANH TUNG')
on conflict (code) do nothing;

insert into public.materials (code, name, category, unit, model, brand, spec)
values
  ('VT2721', 'Tu trung tam bao chay 1 Loop + kem ac quy', 'TB_Thiet bi bao chay', 'Cai', 'AW-FP300', 'ASENWARE/Trung Quoc', '0'),
  ('VT1105', 'Cap dien chong chay Cu/Mica/XLPE/Fr-PVC 2x1.5mm2 0.6/1kV', 'VTP_Vat tu phu', 'm', null, 'Vietnam', null),
  ('VT2520', 'Hop noi day tu chong chay 80x80x50mm', 'VT_Phu kien thep ren', 'Cai', null, 'Nam Thai/Vietnam', null),
  ('VT2204', 'Ong den HDPE DN160', 'VT_Ong HDPE & phu kien (He nuoc)', 'm', null, 'Tien Phong/Vietnam', 'PE100-PN16'),
  ('VT2203', 'Ong den HDPE DN200', 'VT_Ong HDPE & phu kien (He nuoc)', 'm', null, 'Tien Phong/Vietnam', 'PE100-PN16'),
  ('VT0131', 'Van goc chua chay gang DN50', 'TB_Van chua chay', 'Cai', '33-FCD-5090A', 'Tomoken/Vietnam', 'Ap suat 1.6Mpa'),
  ('VT0034', 'Binh ac quy 12V 12ah', 'TB_Thiet bi bao chay', 'Cai', null, 'Vietnam', null)
on conflict (code) do nothing;

insert into public.material_warehouses (material_id, warehouse_id)
select m.id, w.id
from public.materials m
join public.warehouses w on w.code = any (
  case m.code
    when 'VT2721' then array['K01', 'K04']
    when 'VT1105' then array['K04']
    when 'VT2520' then array['K01', 'K04']
    when 'VT2204' then array['K04']
    when 'VT2203' then array['K04']
    when 'VT0131' then array['K01', 'K02', 'K04']
    when 'VT0034' then array['K01', 'K04']
    else array[]::text[]
  end
)
on conflict do nothing;

insert into public.project_materials (
  project_code,
  material_id,
  contract_quantity,
  planned_quantity,
  requested_quantity,
  arrived_quantity,
  issued_quantity,
  returned_quantity
)
select
  '2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC',
  m.id,
  0,
  v.planned_quantity,
  v.requested_quantity,
  v.arrived_quantity,
  v.issued_quantity,
  0
from (
  values
    ('VT2721', 6::numeric, 6::numeric, 3::numeric, 5::numeric),
    ('VT1105', 2800::numeric, 2800::numeric, 900::numeric, 2800::numeric),
    ('VT2520', 900::numeric, 900::numeric, 543::numeric, 900::numeric),
    ('VT2204', 42::numeric, 42::numeric, 42::numeric, 42::numeric),
    ('VT2203', 12::numeric, 12::numeric, 12::numeric, 12::numeric),
    ('VT0131', 160::numeric, 110::numeric, 95::numeric, 72::numeric),
    ('VT0034', 40::numeric, 30::numeric, 24::numeric, 18::numeric)
) as v(code, planned_quantity, requested_quantity, arrived_quantity, issued_quantity)
join public.materials m on m.code = v.code
on conflict (project_code, material_id) do nothing;

insert into public.request_forms (code, project_code, system_name, title, requester_name, requested_at, status, updated_at)
values
  ('TA-LITEONE-YCVT-001', '2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC', 'Phong chay chua chay', 'Ong HDPE dat cho ha tang', 'Nguyen Duc Do', '2025-05-22', 'approved', '2025-09-04'),
  ('TA-LITEONE-YCVT-004', '2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC', 'Phong chay chua chay', 'Dau phun Sprinkler', 'Nguyen Duc Do', '2025-07-03', 'pending', '2025-07-15'),
  ('TA-LITEONE-YCVT-005', '2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC', 'Phong chay chua chay', 'Ong ghen D20 - Dekko', 'Nguyen Duc Do', '2025-07-06', 'approved', '2025-07-12')
on conflict (code) do nothing;

insert into public.request_items (request_form_id, material_id, requested_quantity, cumulative_issued_quantity, remaining_quantity, required_date, status)
select rf.id, m.id, v.requested_quantity, v.cumulative_issued_quantity, v.remaining_quantity, v.required_date::date, 'approved'
from (
  values
    ('TA-LITEONE-YCVT-001', 'VT2204', 42::numeric, 42::numeric, 0::numeric, '2025-06-04'),
    ('TA-LITEONE-YCVT-001', 'VT2203', 12::numeric, 12::numeric, 0::numeric, '2025-06-04'),
    ('TA-LITEONE-YCVT-005', 'VT2520', 900::numeric, 900::numeric, 0::numeric, '2025-07-07')
) as v(request_code, material_code, requested_quantity, cumulative_issued_quantity, remaining_quantity, required_date)
join public.request_forms rf on rf.code = v.request_code
join public.materials m on m.code = v.material_code;

insert into public.stock_forms (code, direction, supplier_id, title, happened_at, status)
select v.code, v.direction::public.stock_direction, s.id, v.title, v.happened_at::date, v.status::public.form_status
from (
  values
    ('PX-NCC314-001', 'out', 'NCC314', 'Ong xoan HDPE dat cho am san', '2025-06-04', 'approved'),
    ('PX-NCC309-001', 'out', 'NCC309', 'Thi cong tha ty nha B03 truc X7-X10/Y1-Y3', '2025-07-18', 'approved'),
    ('PX-NCC396-001', 'out', 'NCC396', 'Ong HDPE va phu kien dat cho am san', '2025-06-04', 'cancelled'),
    ('PN-K04-018', 'in', 'NCC001', 'Nhap van chua chay', '2025-07-12', 'approved')
) as v(code, direction, supplier_code, title, happened_at, status)
left join public.suppliers s on s.code = v.supplier_code
on conflict (code) do nothing;

insert into public.stock_items (stock_form_id, material_id, warehouse_id, actual_quantity)
select sf.id, m.id, w.id, v.quantity
from (
  values
    ('PX-NCC314-001', 'VT2204', 'K04', 42::numeric),
    ('PX-NCC314-001', 'VT2203', 'K04', 12::numeric),
    ('PN-K04-018', 'VT0131', 'K04', 95::numeric),
    ('PX-NCC309-001', 'VT0131', 'K04', 72::numeric)
) as v(form_code, material_code, warehouse_code, quantity)
join public.stock_forms sf on sf.code = v.form_code
join public.materials m on m.code = v.material_code
join public.warehouses w on w.code = v.warehouse_code;

insert into public.stock_ledger (happened_at, stock_form_id, material_id, warehouse_id, direction, quantity, note)
select v.happened_at::timestamptz, sf.id, m.id, w.id, v.direction::public.stock_direction, v.quantity, v.note
from (
  values
    ('2025-06-04', 'PX-NCC314-001', 'VT2204', 'K04', 'out', 42::numeric, 'Xuat theo phieu da duyet'),
    ('2025-06-04', 'PX-NCC314-001', 'VT2203', 'K04', 'out', 12::numeric, null),
    ('2025-07-12', 'PN-K04-018', 'VT0131', 'K04', 'in', 95::numeric, 'Nhap van chua chay'),
    ('2025-07-18', 'PX-NCC309-001', 'VT0131', 'K04', 'out', 72::numeric, null)
) as v(happened_at, form_code, material_code, warehouse_code, direction, quantity, note)
join public.stock_forms sf on sf.code = v.form_code
join public.materials m on m.code = v.material_code
join public.warehouses w on w.code = v.warehouse_code;
