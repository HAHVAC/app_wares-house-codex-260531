export type UserRole =
  | "admin"
  | "commander"
  | "deputy_commander"
  | "qs"
  | "technical"
  | "warehouse"
  | "manager"
  | "requester"
  | "viewer";

export type FormStatus = "draft" | "pending" | "approved" | "completed" | "cancelled";

export type StockDirection = "in" | "out" | "return";

export interface Material {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  model?: string;
  brand?: string;
  spec?: string;
  warehouses: string[];
  active: boolean;
}

export interface ProjectMaterial {
  materialCode: string;
  contractQuantity: number;
  plannedQuantity: number;
  requestedQuantity: number;
  arrivedQuantity: number;
  issuedQuantity: number;
  returnedQuantity: number;
  bookStock: number;
  actualStock?: number;
  remainingToRequest: number;
  remainingToArrive: number;
}

export interface RequestForm {
  id: string;
  code: string;
  project: string;
  system: string;
  title: string;
  requester: string;
  requestedAt: string;
  status: FormStatus;
  itemCount: number;
  updatedAt: string;
}

export interface RequestItem {
  id: string;
  requestCode: string;
  materialCode: string;
  requestedQuantity: number;
  cumulativeIssuedQuantity: number;
  remainingQuantity: number;
  requiredDate: string;
  supplierCode?: string;
  status: FormStatus;
}

export interface StockForm {
  id: string;
  code: string;
  direction: StockDirection;
  supplierCode: string;
  title: string;
  happenedAt: string;
  status: FormStatus;
  itemCount: number;
  owner: string;
}

export interface StockLedgerEntry {
  id: string;
  happenedAt: string;
  formCode: string;
  materialCode: string;
  warehouseCode: string;
  direction: StockDirection;
  quantity: number;
  actor: string;
  note?: string;
}

export interface Supplier {
  code: string;
  group: string;
  name: string;
  label: string;
}

export interface Warehouse {
  id?: string;
  code: string;
  name: string;
  managerCode: string;
}

export interface Activity {
  id: string;
  at: string;
  actor: string;
  message: string;
  severity: "info" | "warning" | "success";
}

export interface MemberProfile {
  id: string;
  email?: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export interface MemberInvite {
  id: string;
  email: string;
  role: UserRole;
  status: "pending" | "accepted" | "cancelled";
  createdAt: string;
}
