import type { WarehouseData } from "@/lib/warehouse-data";
import { formatNumber, getDirectionLabel, getStatusLabel, joinInventory } from "@/lib/warehouse-metrics";

export function MaterialsView({ data }: { data: WarehouseData }) {
  const inventory = joinInventory(data.materials, data.projectMaterials);

  return (
    <main className="view-stack">
      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Danh muc vat tu</h2>
            <p>Tra cuu danh muc tu demo Excel hoac du lieu Supabase sau khi dang nhap.</p>
          </div>
          <button className="ghost-button">Import Excel</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ma vat tu</th>
                <th>Ten vat tu</th>
                <th>Nhom</th>
                <th>DVT</th>
                <th>Kho</th>
                <th>Ton so sach</th>
                <th>Trang thai</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(({ material, summary }) => (
                <tr key={material.code}>
                  <td className="code-cell">{material.code}</td>
                  <td>
                    <div className="material-name">{material.name}</div>
                    <span className="muted">{material.brand}</span>
                  </td>
                  <td>{material.category}</td>
                  <td>{material.unit}</td>
                  <td>{material.warehouses.join(", ")}</td>
                  <td className={summary.bookStock < 0 ? "danger-text" : "success-text"}>
                    {formatNumber(summary.bookStock)}
                  </td>
                  <td><span className="status approved">Dang dung</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function RequestsView({ data }: { data: WarehouseData }) {
  return (
    <main className="view-stack">
      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Phieu yeu cau vat tu</h2>
            <p>Trang thai duyet duoc chuan hoa de thay lich su cap nhat trong Excel.</p>
          </div>
          <button className="primary-button">Lap YCVT</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>So phieu</th>
                <th>Noi dung</th>
                <th>Nguoi de xuat</th>
                <th>Ngay de xuat</th>
                <th>So dong</th>
                <th>Trang thai</th>
              </tr>
            </thead>
            <tbody>
              {data.requestForms.map((form) => (
                <tr key={form.id}>
                  <td className="code-cell">{form.code}</td>
                  <td>
                    <div className="material-name">{form.title}</div>
                    <span className="muted">{form.project}</span>
                  </td>
                  <td>{form.requester}</td>
                  <td>{form.requestedAt}</td>
                  <td>{form.itemCount}</td>
                  <td><span className={`status ${form.status}`}>{getStatusLabel(form.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function StockView({ data }: { data: WarehouseData }) {
  return (
    <main className="view-stack">
      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Phieu nhap / xuat</h2>
            <p>Kho xac nhan so luong thuc te truoc khi ghi vao so kho.</p>
          </div>
          <button className="primary-button">Tao phieu NX</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>So phieu</th>
                <th>Loai</th>
                <th>Noi dung</th>
                <th>NCC / To doi</th>
                <th>Ngay</th>
                <th>So dong</th>
                <th>Trang thai</th>
              </tr>
            </thead>
            <tbody>
              {data.stockForms.map((form) => (
                <tr key={form.id}>
                  <td className="code-cell">{form.code}</td>
                  <td>{getDirectionLabel(form.direction)}</td>
                  <td>{form.title}</td>
                  <td>{form.supplierCode}</td>
                  <td>{form.happenedAt}</td>
                  <td>{form.itemCount}</td>
                  <td><span className={`status ${form.status}`}>{getStatusLabel(form.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function LedgerView({ data }: { data: WarehouseData }) {
  return (
    <main className="view-stack">
      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>So kho</h2>
            <p>Giao dich nhap xuat bat bien, dung de tinh ton va truy vet sai lech.</p>
          </div>
          <button className="ghost-button">Xuat so kho</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ngay</th>
                <th>Phieu</th>
                <th>Ma vat tu</th>
                <th>Kho</th>
                <th>Loai</th>
                <th>So luong</th>
                <th>Nguoi thao tac</th>
              </tr>
            </thead>
            <tbody>
              {data.stockLedger.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.happenedAt}</td>
                  <td className="code-cell">{entry.formCode}</td>
                  <td>{entry.materialCode}</td>
                  <td>{entry.warehouseCode}</td>
                  <td>{getDirectionLabel(entry.direction)}</td>
                  <td>{formatNumber(entry.quantity)}</td>
                  <td>{entry.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function SettingsView({ data }: { data: WarehouseData }) {
  return (
    <main className="settings-grid">
      <section className="panel">
        <div className="panel-header compact">
          <h2>Kho</h2>
        </div>
        <div className="simple-list">
          {data.warehouses.map((warehouse) => (
            <article key={warehouse.code}>
              <strong>{warehouse.code}</strong>
              <span>{warehouse.name} - {warehouse.managerCode}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="panel-header compact">
          <h2>Nha cung cap / To doi</h2>
        </div>
        <div className="simple-list">
          {data.suppliers.map((supplier) => (
            <article key={supplier.code}>
              <strong>{supplier.code}</strong>
              <span>{supplier.name}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="panel-header compact">
          <h2>Cloud</h2>
        </div>
        <div className="config-copy">
          <p>Supabase env: <strong>NEXT_PUBLIC_SUPABASE_URL</strong>, <strong>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</strong></p>
          <p>Deploy target: Vercel. Daily operations should use app data, Excel only for import/export.</p>
        </div>
      </section>
    </main>
  );
}
