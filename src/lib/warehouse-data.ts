import type { SupabaseClient } from "@supabase/supabase-js";
import {
  activities,
  materials,
  projectMaterials,
  requestForms,
  stockForms,
  stockLedger,
  suppliers,
  warehouses
} from "./seed-data";
import type {
  Activity,
  FormStatus,
  Material,
  MemberInvite,
  MemberProfile,
  ProjectMaterial,
  RequestForm,
  StockDirection,
  StockForm,
  StockLedgerEntry,
  Supplier,
  Warehouse
} from "./types";

export interface WarehouseData {
  activities: Activity[];
  materials: Material[];
  projectMaterials: ProjectMaterial[];
  requestForms: RequestForm[];
  stockForms: StockForm[];
  stockLedger: StockLedgerEntry[];
  suppliers: Supplier[];
  warehouses: Warehouse[];
  members: MemberProfile[];
  invites: MemberInvite[];
}

export interface WarehouseDataState extends WarehouseData {
  source: "demo" | "supabase";
  error?: string;
}

type MaterialWarehouseRow = {
  warehouses: { code: string } | null;
};

type MaterialRow = {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  model: string | null;
  brand: string | null;
  spec: string | null;
  active: boolean;
  material_warehouses: MaterialWarehouseRow[];
};

type ProjectMaterialStatusRow = {
  material_code: string;
  contract_quantity: number | string;
  planned_quantity: number | string;
  requested_quantity: number | string;
  arrived_quantity: number | string;
  issued_quantity: number | string;
  returned_quantity: number | string;
  book_stock: number | string;
  actual_stock: number | string | null;
  remaining_to_request: number | string;
  remaining_to_arrive: number | string;
};

type RequestFormRow = {
  id: string;
  code: string;
  project_code: string;
  system_name: string | null;
  title: string;
  requester_name: string;
  requested_at: string;
  status: FormStatus;
  updated_at: string;
  request_items: { id: string }[];
};

type StockFormRow = {
  id: string;
  code: string;
  direction: StockDirection;
  title: string;
  happened_at: string;
  status: FormStatus;
  suppliers: { code: string } | null;
  stock_items: { id: string }[];
};

type StockLedgerRow = {
  id: string;
  happened_at: string;
  direction: StockDirection;
  quantity: number | string;
  note: string | null;
  materials: { code: string } | null;
  warehouses: { code: string } | null;
  stock_forms: { code: string } | null;
};

type SupplierRow = {
  code: string;
  supplier_group: string;
  name: string;
  label: string | null;
};

type WarehouseRow = {
  id: string;
  code: string;
  name: string;
  manager_code: string | null;
};

type ProfileRow = {
  id: string;
  email: string | null;
  display_name: string;
  role: MemberProfile["role"];
  created_at: string;
};

type InviteRow = {
  id: string;
  email: string;
  role: MemberInvite["role"];
  status: MemberInvite["status"];
  created_at: string;
};

export const demoWarehouseData: WarehouseDataState = {
  activities,
  materials,
  projectMaterials,
  requestForms,
  stockForms,
  stockLedger,
  suppliers,
  warehouses,
  members: [],
  invites: [],
  source: "demo"
};

export async function loadWarehouseData(client: SupabaseClient): Promise<WarehouseDataState> {
  const [
    materialsResult,
    projectMaterialsResult,
    requestsResult,
    stockFormsResult,
    ledgerResult,
    suppliersResult,
    warehousesResult,
    profilesResult,
    invitesResult
  ] = await Promise.all([
    client
      .from("materials")
      .select("id, code, name, category, unit, model, brand, spec, active, material_warehouses(warehouses(code))")
      .order("code", { ascending: true })
      .limit(2000),
    client
      .from("project_material_status")
      .select("material_code, contract_quantity, planned_quantity, requested_quantity, arrived_quantity, issued_quantity, returned_quantity, book_stock, actual_stock, remaining_to_request, remaining_to_arrive")
      .limit(5000),
    client
      .from("request_forms")
      .select("id, code, project_code, system_name, title, requester_name, requested_at, status, updated_at, request_items(id)")
      .order("requested_at", { ascending: false })
      .limit(100),
    client
      .from("stock_forms")
      .select("id, code, direction, title, happened_at, status, suppliers(code), stock_items(id)")
      .order("happened_at", { ascending: false })
      .limit(100),
    client
      .from("stock_ledger")
      .select("id, happened_at, direction, quantity, note, materials(code), warehouses(code), stock_forms(code)")
      .order("happened_at", { ascending: false })
      .limit(200),
    client.from("suppliers").select("code, supplier_group, name, label").order("code", { ascending: true }).limit(1000),
    client.from("warehouses").select("id, code, name, manager_code").order("code", { ascending: true }).limit(100),
    client.from("profiles").select("id, email, display_name, role, created_at").order("created_at", { ascending: false }).limit(200),
    client.from("member_invites").select("id, email, role, status, created_at").order("created_at", { ascending: false }).limit(200)
  ]);

  const firstError = [
    materialsResult.error,
    projectMaterialsResult.error,
    requestsResult.error,
    stockFormsResult.error,
    ledgerResult.error,
    suppliersResult.error,
    warehousesResult.error,
    profilesResult.error,
    invitesResult.error
  ].find(Boolean);

  if (firstError) {
    return {
      ...demoWarehouseData,
      error: firstError.message
    };
  }

  const liveMaterials = ((materialsResult.data ?? []) as unknown as MaterialRow[]).map<Material>((material) => ({
    id: material.id,
    code: material.code,
    name: material.name,
    category: material.category,
    unit: material.unit,
    model: material.model ?? undefined,
    brand: material.brand ?? undefined,
    spec: material.spec ?? undefined,
    warehouses: material.material_warehouses.flatMap((row) => row.warehouses?.code ?? []),
    active: material.active
  }));

  if (liveMaterials.length === 0) {
    return {
      ...demoWarehouseData,
      error: "Supabase chua co du lieu vat tu, dang hien thi demo Excel."
    };
  }

  const liveProjectMaterials = ((projectMaterialsResult.data ?? []) as ProjectMaterialStatusRow[]).map<ProjectMaterial>(
    (row) => ({
      materialCode: row.material_code,
      contractQuantity: toNumber(row.contract_quantity),
      plannedQuantity: toNumber(row.planned_quantity),
      requestedQuantity: toNumber(row.requested_quantity),
      arrivedQuantity: toNumber(row.arrived_quantity),
      issuedQuantity: toNumber(row.issued_quantity),
      returnedQuantity: toNumber(row.returned_quantity),
      bookStock: toNumber(row.book_stock),
      actualStock: row.actual_stock === null ? undefined : toNumber(row.actual_stock),
      remainingToRequest: toNumber(row.remaining_to_request),
      remainingToArrive: toNumber(row.remaining_to_arrive)
    })
  );

  const liveRequests = ((requestsResult.data ?? []) as RequestFormRow[]).map<RequestForm>((form) => ({
    id: form.id,
    code: form.code,
    project: form.project_code,
    system: form.system_name ?? "-",
    title: form.title,
    requester: form.requester_name,
    requestedAt: form.requested_at,
    status: form.status,
    itemCount: form.request_items.length,
    updatedAt: form.updated_at.slice(0, 10)
  }));

  const liveStockForms = ((stockFormsResult.data ?? []) as unknown as StockFormRow[]).map<StockForm>((form) => ({
    id: form.id,
    code: form.code,
    direction: form.direction,
    supplierCode: form.suppliers?.code ?? "-",
    title: form.title,
    happenedAt: form.happened_at,
    status: form.status,
    itemCount: form.stock_items.length,
    owner: "Supabase"
  }));

  const liveLedger = ((ledgerResult.data ?? []) as unknown as StockLedgerRow[]).map<StockLedgerEntry>((entry) => ({
    id: entry.id,
    happenedAt: entry.happened_at.slice(0, 10),
    formCode: entry.stock_forms?.code ?? "-",
    materialCode: entry.materials?.code ?? "-",
    warehouseCode: entry.warehouses?.code ?? "-",
    direction: entry.direction,
    quantity: toNumber(entry.quantity),
    actor: "Supabase",
    note: entry.note ?? undefined
  }));

  const liveSuppliers = ((suppliersResult.data ?? []) as SupplierRow[]).map<Supplier>((supplier) => ({
    code: supplier.code,
    group: supplier.supplier_group,
    name: supplier.name,
    label: supplier.label ?? supplier.code
  }));

  const liveWarehouses = ((warehousesResult.data ?? []) as WarehouseRow[]).map<Warehouse>((warehouse) => ({
    id: warehouse.id,
    code: warehouse.code,
    name: warehouse.name,
    managerCode: warehouse.manager_code ?? "-"
  }));

  const liveMembers = ((profilesResult.data ?? []) as ProfileRow[]).map<MemberProfile>((profile) => ({
    id: profile.id,
    email: profile.email ?? undefined,
    displayName: profile.display_name,
    role: profile.role,
    createdAt: profile.created_at.slice(0, 10)
  }));

  const liveInvites = ((invitesResult.data ?? []) as InviteRow[]).map<MemberInvite>((invite) => ({
    id: invite.id,
    email: invite.email,
    role: invite.role,
    status: invite.status,
    createdAt: invite.created_at.slice(0, 10)
  }));

  return {
    activities: [
      {
        id: "live-activity",
        at: new Date().toLocaleString("vi-VN"),
        actor: "Supabase",
        message: "Da tai du lieu truc tiep tu project app_wares-house-codex-260531.",
        severity: "success"
      }
    ],
    materials: liveMaterials,
    projectMaterials: liveProjectMaterials,
    requestForms: liveRequests,
    stockForms: liveStockForms,
    stockLedger: liveLedger,
    suppliers: liveSuppliers,
    warehouses: liveWarehouses,
    members: liveMembers,
    invites: liveInvites,
    source: "supabase"
  };
}

function toNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}
