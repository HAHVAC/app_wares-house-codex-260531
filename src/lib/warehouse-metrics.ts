import type { Material, ProjectMaterial, RequestForm, StockForm } from "./types";

export interface InventoryRow {
  material: Material;
  summary: ProjectMaterial;
}

export function joinInventory(materials: Material[], summaries: ProjectMaterial[]): InventoryRow[] {
  return summaries
    .map((summary) => {
      const material = materials.find((item) => item.code === summary.materialCode);
      return material ? { material, summary } : null;
    })
    .filter((row): row is InventoryRow => Boolean(row));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2
  }).format(value);
}

export function getDashboardMetrics(
  inventory: InventoryRow[],
  requestForms: RequestForm[],
  stockForms: StockForm[]
) {
  const negativeStock = inventory.filter((row) => row.summary.bookStock < 0);
  const remainingToRequest = inventory.filter((row) => row.summary.remainingToRequest > 0);
  const remainingToArrive = inventory.filter((row) => row.summary.remainingToArrive > 0);
  const pendingRequests = requestForms.filter((form) => form.status === "pending");
  const approvedStockForms = stockForms.filter((form) => form.status === "approved");

  return {
    negativeStockCount: negativeStock.length,
    remainingToRequestCount: remainingToRequest.length,
    remainingToArriveCount: remainingToArrive.length,
    pendingRequestCount: pendingRequests.length,
    approvedStockFormCount: approvedStockForms.length,
    negativeStock,
    remainingToRequest,
    remainingToArrive,
    pendingRequests
  };
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: "Nhap nhap",
    pending: "Cho duyet",
    approved: "Da duyet",
    completed: "Hoan thanh",
    cancelled: "Huy"
  };

  return labels[status] ?? status;
}

export function getDirectionLabel(direction: string): string {
  const labels: Record<string, string> = {
    in: "Nhap",
    out: "Xuat",
    return: "Nhap tra"
  };

  return labels[direction] ?? direction;
}
