import { AlertOctagon, ClipboardCheck, Clock3, PackageMinus, Truck } from "lucide-react";
import type { WarehouseData } from "@/lib/warehouse-data";
import { getDashboardMetrics, joinInventory } from "@/lib/warehouse-metrics";
import { AlertTable, ApprovalPanel, InventoryTable } from "./tables";

const kpiIcons = [AlertOctagon, PackageMinus, Truck, ClipboardCheck, Clock3];

export function Dashboard({ data }: { data: WarehouseData }) {
  const inventory = joinInventory(data.materials, data.projectMaterials);
  const metrics = getDashboardMetrics(inventory, data.requestForms, data.stockForms);
  const alertRows = Array.from(
    new Map(
      [...metrics.negativeStock, ...metrics.remainingToRequest, ...metrics.remainingToArrive].map((row) => [
        row.material.code,
        row
      ])
    ).values()
  ).slice(0, 6);

  const kpis = [
    { label: "Am ton", value: metrics.negativeStockCount, tone: "danger" },
    { label: "Can de xuat", value: metrics.remainingToRequestCount, tone: "warning" },
    { label: "Chua ve", value: metrics.remainingToArriveCount, tone: "warning" },
    { label: "Cho duyet", value: metrics.pendingRequestCount, tone: "neutral" },
    { label: "Phieu da duyet", value: metrics.approvedStockFormCount, tone: "success" }
  ];

  return (
    <main className="dashboard-grid">
      <section className="kpi-grid" aria-label="Warehouse metrics">
        {kpis.map((kpi, index) => {
          const Icon = kpiIcons[index];
          return (
            <article className={`kpi-card ${kpi.tone}`} key={kpi.label}>
              <div className="kpi-icon">
                <Icon size={18} />
              </div>
              <div>
                <span>{kpi.label}</span>
                <strong>{kpi.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <div className="main-column">
        <AlertTable rows={alertRows} />
        <InventoryTable rows={inventory} />
      </div>

      <ApprovalPanel requests={metrics.pendingRequests} stockForms={data.stockForms} />

      <section className="panel activity-panel">
        <div className="panel-header compact">
          <h2>Lich su cap nhat</h2>
        </div>
        <div className="activity-list">
          {data.activities.map((activity) => (
            <article className={`activity-item ${activity.severity}`} key={activity.id}>
              <span>{activity.at}</span>
              <strong>{activity.actor}</strong>
              <p>{activity.message}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
