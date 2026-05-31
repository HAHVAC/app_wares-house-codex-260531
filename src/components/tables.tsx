import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, CheckCircle2 } from "lucide-react";
import type { InventoryRow, } from "@/lib/warehouse-metrics";
import type { RequestForm, StockForm } from "@/lib/types";
import { formatNumber, getDirectionLabel, getStatusLabel } from "@/lib/warehouse-metrics";

export function AlertTable({ rows }: { rows: InventoryRow[] }) {
  return (
    <section className="panel table-panel">
      <div className="panel-header">
        <div>
          <h2>Canh bao vat tu</h2>
          <p>Uu tien xu ly cac ma am ton, chua ve hoac con phai de xuat.</p>
        </div>
        <button className="ghost-button">Xuat Excel</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ma vat tu</th>
              <th>Ten vat tu</th>
              <th>Nhom</th>
              <th>Ton so sach</th>
              <th>Can de xuat</th>
              <th>Chua ve</th>
              <th>Thao tac</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ material, summary }) => (
              <tr key={material.code}>
                <td className="code-cell">{material.code}</td>
                <td>
                  <div className="material-name">{material.name}</div>
                  <span className="muted">{material.brand}</span>
                </td>
                <td>{material.category}</td>
                <td className={summary.bookStock < 0 ? "danger-text" : ""}>
                  {formatNumber(summary.bookStock)} {material.unit}
                </td>
                <td>{formatNumber(summary.remainingToRequest)}</td>
                <td>{formatNumber(summary.remainingToArrive)}</td>
                <td>
                  <button className="row-action">
                    <AlertTriangle size={14} />
                    Xu ly
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function InventoryTable({ rows }: { rows: InventoryRow[] }) {
  return (
    <section className="panel table-panel">
      <div className="panel-header compact">
        <h2>Vat tu dang theo doi</h2>
        <div className="segmented">
          <button className="selected">Tat ca</button>
          <button>Am ton</button>
          <button>Chua ve</button>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ma vat tu</th>
              <th>Ten vat tu</th>
              <th>DVT</th>
              <th>Da de xuat</th>
              <th>Thuc ve</th>
              <th>Thuc xuat</th>
              <th>Ton</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ material, summary }) => (
              <tr key={material.code}>
                <td className="code-cell">{material.code}</td>
                <td>
                  <div className="material-name">{material.name}</div>
                  <span className="muted">{material.model || material.spec || "Chua co quy cach"}</span>
                </td>
                <td>{material.unit}</td>
                <td>{formatNumber(summary.requestedQuantity)}</td>
                <td>{formatNumber(summary.arrivedQuantity)}</td>
                <td>{formatNumber(summary.issuedQuantity)}</td>
                <td className={summary.bookStock < 0 ? "danger-text" : "success-text"}>
                  {formatNumber(summary.bookStock)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ApprovalPanel({
  requests,
  stockForms
}: {
  requests: RequestForm[];
  stockForms: StockForm[];
}) {
  return (
    <aside className="right-column">
      <section className="panel">
        <div className="panel-header compact">
          <h2>Cho duyet</h2>
          <span className="count-badge">{requests.length}</span>
        </div>
        <div className="approval-list">
          {requests.map((request) => (
            <article className="approval-item" key={request.id}>
              <div>
                <strong>{request.code}</strong>
                <p>{request.title}</p>
              </div>
              <span className="status pending">{getStatusLabel(request.status)}</span>
            </article>
          ))}
          {requests.length === 0 ? <p className="empty-text">Khong co phieu cho duyet.</p> : null}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header compact">
          <h2>Phieu gan day</h2>
        </div>
        <div className="document-list">
          {stockForms.map((form) => {
            const Icon = form.direction === "in" ? ArrowDownToLine : ArrowUpFromLine;
            return (
              <article className="document-item" key={form.id}>
                <div className="document-icon">
                  <Icon size={16} />
                </div>
                <div>
                  <strong>{form.code}</strong>
                  <p>{getDirectionLabel(form.direction)} - {form.title}</p>
                </div>
                <CheckCircle2 className="document-ok" size={16} />
              </article>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
