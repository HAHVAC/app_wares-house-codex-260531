"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import type { RolePermissions } from "@/lib/permissions";
import { assignableRoles, roleLabels } from "@/lib/permissions";
import type { UserRole } from "@/lib/types";
import type { WarehouseData } from "@/lib/warehouse-data";
import { formatNumber, getDirectionLabel, getStatusLabel, joinInventory } from "@/lib/warehouse-metrics";

export interface MaterialInput {
  code: string;
  name: string;
  category: string;
  unit: string;
  brand: string;
  model: string;
  spec: string;
  warehouseCode: string;
  plannedQuantity: number;
}

export interface RequestInput {
  title: string;
  systemName: string;
  materialCode: string;
  quantity: number;
  requiredDate: string;
}

export interface StockInput {
  title: string;
  direction: "in" | "out" | "return";
  materialCode: string;
  warehouseCode: string;
  supplierCode: string;
  quantity: number;
  happenedAt: string;
}

export interface InviteInput {
  email: string;
  role: UserRole;
}

export interface ViewActions {
  addMaterial: (input: MaterialInput) => Promise<void>;
  createRequest: (input: RequestInput) => Promise<void>;
  approveRequest: (id: string) => Promise<void>;
  createStockForm: (input: StockInput) => Promise<void>;
  approveStockForm: (id: string) => Promise<void>;
  recordStockForm: (id: string) => Promise<void>;
  inviteMember: (input: InviteInput) => Promise<void>;
  updateMemberRole: (id: string, role: UserRole) => Promise<void>;
}

export function MaterialsView({
  data,
  permissions,
  actions,
  busy
}: {
  data: WarehouseData;
  permissions: RolePermissions;
  actions: ViewActions;
  busy: boolean;
}) {
  const inventory = joinInventory(data.materials, data.projectMaterials);
  const [form, setForm] = useState<MaterialInput>({
    code: "",
    name: "",
    category: "",
    unit: "",
    brand: "",
    model: "",
    spec: "",
    warehouseCode: data.warehouses[0]?.code ?? "",
    plannedQuantity: 0
  });

  async function submitMaterial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await actions.addMaterial(form);
    setForm((current) => ({
      ...current,
      code: "",
      name: "",
      brand: "",
      model: "",
      spec: "",
      plannedQuantity: 0
    }));
  }

  return (
    <main className="view-stack">
      {permissions.canManageMaterials ? (
        <section className="panel">
          <div className="panel-header compact">
            <h2>Them vat tu</h2>
          </div>
          <form className="form-grid" onSubmit={submitMaterial}>
            <input required placeholder="Ma vat tu" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} />
            <input required placeholder="Ten vat tu" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <input required placeholder="Nhom" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            <input required placeholder="DVT" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} />
            <input placeholder="Hang" value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} />
            <input placeholder="Model" value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} />
            <select value={form.warehouseCode} onChange={(event) => setForm({ ...form, warehouseCode: event.target.value })}>
              {data.warehouses.map((warehouse) => (
                <option key={warehouse.code} value={warehouse.code}>{warehouse.code} - {warehouse.name}</option>
              ))}
            </select>
            <input min="0" placeholder="Khoi luong ke hoach" type="number" value={form.plannedQuantity} onChange={(event) => setForm({ ...form, plannedQuantity: Number(event.target.value) })} />
            <input className="span-2" placeholder="Quy cach" value={form.spec} onChange={(event) => setForm({ ...form, spec: event.target.value })} />
            <button className="primary-button" disabled={busy} type="submit">Luu vat tu</button>
          </form>
        </section>
      ) : null}

      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Danh muc vat tu</h2>
            <p>Du lieu live tu Supabase, them moi theo quyen admin/chi huy truong/QS.</p>
          </div>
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
                  <td><span className="status approved">{material.active ? "Dang dung" : "Ngung dung"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function RequestsView({
  data,
  permissions,
  actions,
  busy
}: {
  data: WarehouseData;
  permissions: RolePermissions;
  actions: ViewActions;
  busy: boolean;
}) {
  const [form, setForm] = useState<RequestInput>({
    title: "",
    systemName: "Phong chay chua chay",
    materialCode: data.materials[0]?.code ?? "",
    quantity: 1,
    requiredDate: new Date().toISOString().slice(0, 10)
  });

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await actions.createRequest(form);
    setForm((current) => ({ ...current, title: "", quantity: 1 }));
  }

  return (
    <main className="view-stack">
      {permissions.canCreateRequests ? (
        <section className="panel">
          <div className="panel-header compact">
            <h2>Lap phieu yeu cau vat tu</h2>
          </div>
          <form className="form-grid" onSubmit={submitRequest}>
            <input required className="span-2" placeholder="Noi dung yeu cau" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            <input placeholder="He thong" value={form.systemName} onChange={(event) => setForm({ ...form, systemName: event.target.value })} />
            <select value={form.materialCode} onChange={(event) => setForm({ ...form, materialCode: event.target.value })}>
              {data.materials.map((material) => (
                <option key={material.code} value={material.code}>{material.code} - {material.name}</option>
              ))}
            </select>
            <input required min="0.001" step="0.001" type="number" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
            <input required type="date" value={form.requiredDate} onChange={(event) => setForm({ ...form, requiredDate: event.target.value })} />
            <button className="primary-button" disabled={busy} type="submit">Gui cho duyet</button>
          </form>
        </section>
      ) : null}

      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Phieu yeu cau vat tu</h2>
            <p>Can bo ky thuat/chi huy lap phieu; chi huy truong/pho duyet.</p>
          </div>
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
                <th>Thao tac</th>
              </tr>
            </thead>
            <tbody>
              {data.requestForms.map((formRow) => (
                <tr key={formRow.id}>
                  <td className="code-cell">{formRow.code}</td>
                  <td>
                    <div className="material-name">{formRow.title}</div>
                    <span className="muted">{formRow.project}</span>
                  </td>
                  <td>{formRow.requester}</td>
                  <td>{formRow.requestedAt}</td>
                  <td>{formRow.itemCount}</td>
                  <td><span className={`status ${formRow.status}`}>{getStatusLabel(formRow.status)}</span></td>
                  <td>
                    {permissions.canApproveForms && formRow.status === "pending" ? (
                      <button className="row-action approve" disabled={busy} onClick={() => actions.approveRequest(formRow.id)}>Duyet</button>
                    ) : (
                      <span className="muted">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function StockView({
  data,
  permissions,
  actions,
  busy
}: {
  data: WarehouseData;
  permissions: RolePermissions;
  actions: ViewActions;
  busy: boolean;
}) {
  const [form, setForm] = useState<StockInput>({
    title: "",
    direction: "out",
    materialCode: data.materials[0]?.code ?? "",
    warehouseCode: data.warehouses[0]?.code ?? "",
    supplierCode: data.suppliers[0]?.code ?? "",
    quantity: 1,
    happenedAt: new Date().toISOString().slice(0, 10)
  });

  async function submitStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await actions.createStockForm(form);
    setForm((current) => ({ ...current, title: "", quantity: 1 }));
  }

  return (
    <main className="view-stack">
      {permissions.canCreateStockForms ? (
        <section className="panel">
          <div className="panel-header compact">
            <h2>Tao phieu nhap / xuat</h2>
          </div>
          <form className="form-grid" onSubmit={submitStock}>
            <input required className="span-2" placeholder="Noi dung phieu" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            <select value={form.direction} onChange={(event) => setForm({ ...form, direction: event.target.value as StockInput["direction"] })}>
              <option value="out">Xuat</option>
              <option value="in">Nhap</option>
              <option value="return">Nhap tra</option>
            </select>
            <select value={form.materialCode} onChange={(event) => setForm({ ...form, materialCode: event.target.value })}>
              {data.materials.map((material) => (
                <option key={material.code} value={material.code}>{material.code} - {material.name}</option>
              ))}
            </select>
            <select value={form.warehouseCode} onChange={(event) => setForm({ ...form, warehouseCode: event.target.value })}>
              {data.warehouses.map((warehouse) => (
                <option key={warehouse.code} value={warehouse.code}>{warehouse.code} - {warehouse.name}</option>
              ))}
            </select>
            <select value={form.supplierCode} onChange={(event) => setForm({ ...form, supplierCode: event.target.value })}>
              {data.suppliers.map((supplier) => (
                <option key={supplier.code} value={supplier.code}>{supplier.code} - {supplier.name}</option>
              ))}
            </select>
            <input required min="0.001" step="0.001" type="number" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
            <input required type="date" value={form.happenedAt} onChange={(event) => setForm({ ...form, happenedAt: event.target.value })} />
            <button className="primary-button" disabled={busy} type="submit">Luu phieu</button>
          </form>
        </section>
      ) : null}

      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Phieu nhap / xuat</h2>
            <p>Phieu xuat can duyet; thu kho ghi nhan thuc xuat vao so kho.</p>
          </div>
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
                <th>Thao tac</th>
              </tr>
            </thead>
            <tbody>
              {data.stockForms.map((formRow) => (
                <tr key={formRow.id}>
                  <td className="code-cell">{formRow.code}</td>
                  <td>{getDirectionLabel(formRow.direction)}</td>
                  <td>{formRow.title}</td>
                  <td>{formRow.supplierCode}</td>
                  <td>{formRow.happenedAt}</td>
                  <td>{formRow.itemCount}</td>
                  <td><span className={`status ${formRow.status}`}>{getStatusLabel(formRow.status)}</span></td>
                  <td className="action-cell">
                    {permissions.canApproveForms && formRow.status === "pending" ? (
                      <button className="row-action approve" disabled={busy} onClick={() => actions.approveStockForm(formRow.id)}>Duyet</button>
                    ) : null}
                    {permissions.canRecordStock && formRow.status === "approved" ? (
                      <button className="row-action approve" disabled={busy} onClick={() => actions.recordStockForm(formRow.id)}>Ghi so</button>
                    ) : null}
                    {formRow.status !== "pending" && formRow.status !== "approved" ? <span className="muted">-</span> : null}
                  </td>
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

export function SettingsView({
  data,
  permissions,
  actions,
  busy
}: {
  data: WarehouseData;
  permissions: RolePermissions;
  actions: ViewActions;
  busy: boolean;
}) {
  const [invite, setInvite] = useState<InviteInput>({ email: "", role: "technical" });
  const pendingInvites = useMemo(() => data.invites.filter((item) => item.status === "pending"), [data.invites]);

  async function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await actions.inviteMember(invite);
    setInvite((current) => ({ ...current, email: "" }));
  }

  return (
    <main className="settings-grid">
      {permissions.canManageMembers ? (
        <section className="panel settings-wide">
          <div className="panel-header compact">
            <h2>Thanh vien va vai tro</h2>
          </div>
          <form className="form-grid compact-form" onSubmit={submitInvite}>
            <input required type="email" placeholder="email thanh vien moi" value={invite.email} onChange={(event) => setInvite({ ...invite, email: event.target.value })} />
            <select value={invite.role} onChange={(event) => setInvite({ ...invite, role: event.target.value as UserRole })}>
              {assignableRoles.map((role) => (
                <option key={role} value={role}>{roleLabels[role]}</option>
              ))}
            </select>
            <button className="primary-button" disabled={busy} type="submit">Moi thanh vien</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Ten</th>
                  <th>Vai tro</th>
                  <th>Ngay tao</th>
                </tr>
              </thead>
              <tbody>
                {data.members.map((member) => (
                  <tr key={member.id}>
                    <td>{member.email ?? "-"}</td>
                    <td>{member.displayName}</td>
                    <td>
                      <select className="inline-select" value={member.role} onChange={(event) => actions.updateMemberRole(member.id, event.target.value as UserRole)}>
                        {assignableRoles.map((role) => (
                          <option key={role} value={role}>{roleLabels[role]}</option>
                        ))}
                      </select>
                    </td>
                    <td>{member.createdAt}</td>
                  </tr>
                ))}
                {data.members.length === 0 ? (
                  <tr>
                    <td colSpan={4}>Chua co thanh vien. User dang nhap dau tien se la admin.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          {pendingInvites.length > 0 ? (
            <div className="simple-list">
              {pendingInvites.map((item) => (
                <article key={item.id}>
                  <strong>{item.email}</strong>
                  <span>Dang cho dang nhap - {roleLabels[item.role]}</span>
                </article>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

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
          <h2>Phan quyen</h2>
        </div>
        <div className="config-copy">
          <p>Admin: tat ca thao tac.</p>
          <p>Chi huy truong/QS: them vat tu.</p>
          <p>Can bo ky thuat/chi huy: lap YCVT va phieu xuat.</p>
          <p>Chi huy truong/pho: duyet YCVT va phieu xuat.</p>
          <p>Thu kho: ghi nhan thuc xuat vao so kho.</p>
        </div>
      </section>
    </main>
  );
}
