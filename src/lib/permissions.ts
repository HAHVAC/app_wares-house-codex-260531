import type { UserRole } from "./types";

export interface RolePermissions {
  canManageMembers: boolean;
  canManageMaterials: boolean;
  canCreateRequests: boolean;
  canCreateStockForms: boolean;
  canApproveForms: boolean;
  canRecordStock: boolean;
}

export const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  commander: "Chi huy truong",
  deputy_commander: "Chi huy pho",
  qs: "QS",
  technical: "Can bo ky thuat",
  warehouse: "Thu kho",
  manager: "Chi huy truong",
  requester: "Can bo ky thuat",
  viewer: "Chi xem"
};

export const assignableRoles: UserRole[] = [
  "admin",
  "commander",
  "deputy_commander",
  "qs",
  "technical",
  "warehouse",
  "viewer"
];

export function getRolePermissions(role: UserRole | undefined): RolePermissions {
  return {
    canManageMembers: role === "admin",
    canManageMaterials: hasRole(role, ["admin", "commander", "manager", "qs"]),
    canCreateRequests: hasRole(role, ["admin", "commander", "manager", "deputy_commander", "technical", "requester"]),
    canCreateStockForms: hasRole(role, ["admin", "commander", "manager", "deputy_commander", "technical", "requester"]),
    canApproveForms: hasRole(role, ["admin", "commander", "manager", "deputy_commander"]),
    canRecordStock: hasRole(role, ["admin", "warehouse"])
  };
}

function hasRole(role: UserRole | undefined, allowed: UserRole[]): boolean {
  return Boolean(role && allowed.includes(role));
}
