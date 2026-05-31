"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { AppShell, type ViewKey } from "./app-shell";
import { Dashboard } from "./dashboard";
import {
  LedgerView,
  MaterialsView,
  RequestsView,
  SettingsView,
  StockView,
  type InviteInput,
  type MaterialInput,
  type RequestInput,
  type StockInput,
  type ViewActions
} from "./views";
import { getRolePermissions, roleLabels } from "@/lib/permissions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { MemberProfile, UserRole } from "@/lib/types";
import { demoWarehouseData, loadWarehouseData, type WarehouseDataState } from "@/lib/warehouse-data";

const projectCode = "2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC";

export function WarehouseApp() {
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [dataState, setDataState] = useState<WarehouseDataState>(demoWarehouseData);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [email, setEmail] = useState("");
  const [authMessage, setAuthMessage] = useState("Dang nhap de su dung du lieu live.");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const permissions = useMemo(() => getRolePermissions(profile?.role), [profile?.role]);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        void refreshLiveState(supabase, data.session, setProfile, setDataState, setAuthMessage);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        void refreshLiveState(supabase, nextSession, setProfile, setDataState, setAuthMessage);
      } else {
        setProfile(null);
        setDataState(demoWarehouseData);
        setAuthMessage("Dang nhap de su dung du lieu live.");
      }
    });

    return () => subscription.subscription.unsubscribe();
  }, [supabase]);

  async function handleSignIn() {
    if (!supabase || !email.trim()) {
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: window.location.origin,
        shouldCreateUser: true
      }
    });
    setIsSubmitting(false);
    setAuthMessage(error ? error.message : "Da gui link dang nhap vao email.");
  }

  async function handleSignOut() {
    await supabase?.auth.signOut();
  }

  async function refreshAfterAction(message: string) {
    if (!supabase || !session) {
      return;
    }

    await refreshLiveState(supabase, session, setProfile, setDataState, setAuthMessage);
    setAuthMessage(message);
  }

  async function runAction(message: string, work: () => Promise<void>) {
    if (!supabase || !session || !profile) {
      setAuthMessage("Ban can dang nhap de thao tac.");
      return;
    }

    setIsBusy(true);
    try {
      await work();
      await refreshAfterAction(message);
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Thao tac that bai.");
    } finally {
      setIsBusy(false);
    }
  }

  const actions: ViewActions = {
    addMaterial: (input) => runAction("Da them vat tu vao Supabase.", () => addMaterial(supabase!, input)),
    createRequest: (input) => runAction("Da gui phieu yeu cau cho duyet.", () => createRequest(supabase!, session!, profile!, input)),
    approveRequest: (id) => runAction("Da duyet phieu yeu cau.", () => approveRequest(supabase!, session!, id)),
    createStockForm: (input) => runAction("Da tao phieu nhap/xuat.", () => createStockForm(supabase!, session!, input)),
    approveStockForm: (id) => runAction("Da duyet phieu nhap/xuat.", () => approveStockForm(supabase!, session!, id)),
    recordStockForm: (id) => runAction("Da ghi nhan vao so kho.", () => recordStockForm(supabase!, session!, id)),
    inviteMember: (input) => runAction("Da tao loi moi thanh vien.", () => inviteMember(supabase!, session!, input)),
    updateMemberRole: (id, role) => runAction("Da cap nhat vai tro thanh vien.", () => updateMemberRole(supabase!, id, role))
  };

  if (!session) {
    return (
      <main className="login-screen">
        <section className="login-panel">
          <div className="brand login-brand">
            <div className="brand-mark">K</div>
            <div>
              <strong>Kho LiteOne</strong>
              <span>Cloud MVP</span>
            </div>
          </div>
          <h1>Dang nhap van hanh kho</h1>
          <p>User dau tien dang nhap se duoc gan vai tro admin. Cac user sau nen duoc admin moi va gan vai tro truoc.</p>
          <div className="login-form">
            <input
              aria-label="Email dang nhap"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="email cong ty"
              type="email"
              value={email}
            />
            <button className="primary-button" disabled={isSubmitting} onClick={handleSignIn}>
              {isSubmitting ? "Dang gui..." : "Gui link dang nhap"}
            </button>
          </div>
          <small>{authMessage}</small>
        </section>
      </main>
    );
  }

  return (
    <AppShell
      activeView={activeView}
      authEmail={session.user.email}
      authMessage={dataState.error ?? authMessage}
      authRole={profile?.role}
      onViewChange={setActiveView}
    >
      <section className="auth-strip">
        <span>{profile?.displayName ?? session.user.email}</span>
        <span className="role-chip">{profile ? roleLabels[profile.role] : "Dang tai vai tro"}</span>
        <small>{dataState.error ?? authMessage}</small>
        <button className="ghost-button" onClick={handleSignOut}>Dang xuat</button>
      </section>

      {activeView === "dashboard" ? <Dashboard data={dataState} /> : null}
      {activeView === "materials" ? (
        <MaterialsView actions={actions} busy={isBusy} data={dataState} permissions={permissions} />
      ) : null}
      {activeView === "requests" ? (
        <RequestsView actions={actions} busy={isBusy} data={dataState} permissions={permissions} />
      ) : null}
      {activeView === "stock" ? (
        <StockView actions={actions} busy={isBusy} data={dataState} permissions={permissions} />
      ) : null}
      {activeView === "ledger" ? <LedgerView data={dataState} /> : null}
      {activeView === "settings" ? (
        <SettingsView actions={actions} busy={isBusy} data={dataState} permissions={permissions} />
      ) : null}
    </AppShell>
  );
}

async function refreshLiveState(
  supabase: SupabaseClient,
  session: Session,
  setProfile: (profile: MemberProfile | null) => void,
  setDataState: (data: WarehouseDataState) => void,
  setAuthMessage: (message: string) => void
) {
  setAuthMessage("Dang tai du lieu Supabase...");
  const [currentProfile, liveData] = await Promise.all([
    loadCurrentProfile(supabase, session.user.id),
    loadWarehouseData(supabase)
  ]);

  setProfile(currentProfile);
  setDataState(liveData);
  setAuthMessage(
    liveData.source === "supabase"
      ? "Dang dung du lieu live tu Supabase."
      : "Chua doc duoc du lieu live, dang hien thi demo Excel."
  );
}

async function loadCurrentProfile(client: SupabaseClient, userId: string): Promise<MemberProfile | null> {
  const { data, error } = await client
    .from("profiles")
    .select("id, email, display_name, role, created_at")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    email: data.email ?? undefined,
    displayName: data.display_name,
    role: data.role,
    createdAt: String(data.created_at).slice(0, 10)
  };
}

async function addMaterial(client: SupabaseClient, input: MaterialInput) {
  const code = input.code.trim().toUpperCase();
  const { data: material, error } = await client
    .from("materials")
    .insert({
      code,
      name: input.name.trim(),
      category: input.category.trim(),
      unit: input.unit.trim(),
      brand: emptyToNull(input.brand),
      model: emptyToNull(input.model),
      spec: emptyToNull(input.spec)
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const warehouse = input.warehouseCode ? await getWarehouseByCode(client, input.warehouseCode) : null;
  if (warehouse) {
    const { error: warehouseError } = await client.from("material_warehouses").insert({
      material_id: material.id,
      warehouse_id: warehouse.id
    });
    if (warehouseError) throw new Error(warehouseError.message);
  }

  const { error: projectError } = await client.from("project_materials").insert({
    project_code: projectCode,
    material_id: material.id,
    planned_quantity: input.plannedQuantity || 0
  });
  if (projectError) throw new Error(projectError.message);
}

async function createRequest(client: SupabaseClient, session: Session, profile: MemberProfile, input: RequestInput) {
  const material = await getMaterialByCode(client, input.materialCode);
  const code = makeCode("YCVT");
  const { data: form, error } = await client
    .from("request_forms")
    .insert({
      code,
      project_code: projectCode,
      system_name: emptyToNull(input.systemName),
      title: input.title.trim(),
      requester_name: profile.displayName || session.user.email || "Nguoi dung",
      requested_at: new Date().toISOString().slice(0, 10),
      status: "pending",
      created_by: session.user.id
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const { error: itemError } = await client.from("request_items").insert({
    request_form_id: form.id,
    material_id: material.id,
    requested_quantity: input.quantity,
    remaining_quantity: input.quantity,
    required_date: input.requiredDate,
    status: "pending"
  });
  if (itemError) throw new Error(itemError.message);
}

async function approveRequest(client: SupabaseClient, session: Session, id: string) {
  const { error } = await client
    .from("request_forms")
    .update({
      status: "approved",
      approved_by: session.user.id,
      approved_at: new Date().toISOString()
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  const { error: itemError } = await client.from("request_items").update({ status: "approved" }).eq("request_form_id", id);
  if (itemError) throw new Error(itemError.message);
}

async function createStockForm(client: SupabaseClient, session: Session, input: StockInput) {
  const [material, warehouse, supplier] = await Promise.all([
    getMaterialByCode(client, input.materialCode),
    getWarehouseByCode(client, input.warehouseCode),
    input.supplierCode ? getSupplierByCode(client, input.supplierCode) : Promise.resolve(null)
  ]);
  const code = makeCode(input.direction === "in" ? "PN" : input.direction === "return" ? "PT" : "PX");
  const initialStatus = input.direction === "out" ? "pending" : "approved";
  const { data: form, error } = await client
    .from("stock_forms")
    .insert({
      code,
      direction: input.direction,
      supplier_id: supplier?.id ?? null,
      title: input.title.trim(),
      happened_at: input.happenedAt,
      status: initialStatus,
      owner_id: session.user.id
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const { error: itemError } = await client.from("stock_items").insert({
    stock_form_id: form.id,
    material_id: material.id,
    warehouse_id: warehouse.id,
    planned_quantity: input.quantity,
    actual_quantity: input.quantity
  });
  if (itemError) throw new Error(itemError.message);
}

async function approveStockForm(client: SupabaseClient, session: Session, id: string) {
  const { error } = await client
    .from("stock_forms")
    .update({
      status: "approved",
      approved_by: session.user.id,
      approved_at: new Date().toISOString()
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

async function recordStockForm(client: SupabaseClient, session: Session, id: string) {
  const { data: form, error } = await client
    .from("stock_forms")
    .select("id, direction, status, stock_items(id, material_id, warehouse_id, actual_quantity)")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  if (form.status !== "approved") throw new Error("Chi ghi so phieu da duyet.");

  const { count, error: countError } = await client
    .from("stock_ledger")
    .select("id", { count: "exact", head: true })
    .eq("stock_form_id", id);
  if (countError) throw new Error(countError.message);
  if ((count ?? 0) > 0) throw new Error("Phieu nay da co giao dich so kho.");

  const items = (form.stock_items ?? []) as Array<{
    material_id: string;
    warehouse_id: string;
    actual_quantity: number | string;
  }>;

  const { error: ledgerError } = await client.from("stock_ledger").insert(
    items.map((item) => ({
      stock_form_id: id,
      material_id: item.material_id,
      warehouse_id: item.warehouse_id,
      direction: form.direction,
      quantity: Number(item.actual_quantity),
      actor_id: session.user.id,
      note: "Ghi nhan tu app cloud"
    }))
  );
  if (ledgerError) throw new Error(ledgerError.message);

  for (const item of items) {
    await updateProjectMaterialQuantity(client, item.material_id, form.direction, Number(item.actual_quantity));
  }

  const { error: updateError } = await client.from("stock_forms").update({ status: "completed" }).eq("id", id);
  if (updateError) throw new Error(updateError.message);
}

async function inviteMember(client: SupabaseClient, session: Session, input: InviteInput) {
  const { error } = await client.from("member_invites").insert({
    email: input.email.trim().toLowerCase(),
    role: input.role,
    invited_by: session.user.id
  });
  if (error) throw new Error(error.message);
}

async function updateMemberRole(client: SupabaseClient, id: string, role: UserRole) {
  const { error } = await client.from("profiles").update({ role, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

async function updateProjectMaterialQuantity(
  client: SupabaseClient,
  materialId: string,
  direction: "in" | "out" | "return",
  quantity: number
) {
  const { data, error } = await client
    .from("project_materials")
    .select("id, arrived_quantity, issued_quantity, returned_quantity")
    .eq("project_code", projectCode)
    .eq("material_id", materialId)
    .maybeSingle();
  if (error || !data) return;

  const field =
    direction === "in" ? "arrived_quantity" : direction === "out" ? "issued_quantity" : "returned_quantity";
  const currentValue = Number(data[field] ?? 0);
  await client.from("project_materials").update({ [field]: currentValue + quantity }).eq("id", data.id);
}

async function getMaterialByCode(client: SupabaseClient, code: string): Promise<{ id: string }> {
  const { data, error } = await client.from("materials").select("id").eq("code", code).single();
  if (error || !data) throw new Error(error?.message ?? "Khong tim thay vat tu.");
  return data;
}

async function getWarehouseByCode(client: SupabaseClient, code: string): Promise<{ id: string }> {
  const { data, error } = await client.from("warehouses").select("id").eq("code", code).single();
  if (error || !data) throw new Error(error?.message ?? "Khong tim thay kho.");
  return data;
}

async function getSupplierByCode(client: SupabaseClient, code: string): Promise<{ id: string } | null> {
  const { data, error } = await client.from("suppliers").select("id").eq("code", code).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

function emptyToNull(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function makeCode(prefix: string) {
  const now = new Date();
  const date = now.toISOString().slice(2, 10).replaceAll("-", "");
  const suffix = String(now.getTime()).slice(-5);
  return `${prefix}-${date}-${suffix}`;
}
