"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { AppShell, type ViewKey } from "./app-shell";
import { Dashboard } from "./dashboard";
import { LedgerView, MaterialsView, RequestsView, SettingsView, StockView } from "./views";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoWarehouseData, loadWarehouseData, type WarehouseDataState } from "@/lib/warehouse-data";

export function WarehouseApp() {
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [dataState, setDataState] = useState<WarehouseDataState>(demoWarehouseData);
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [authMessage, setAuthMessage] = useState("Dang hien thi demo tu Excel.");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        void refreshWarehouseData(supabase, setDataState, setAuthMessage);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        void refreshWarehouseData(supabase, setDataState, setAuthMessage);
      } else {
        setDataState(demoWarehouseData);
        setAuthMessage("Dang hien thi demo tu Excel.");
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
      email: email.trim(),
      options: {
        emailRedirectTo: window.location.origin
      }
    });
    setIsSubmitting(false);
    setAuthMessage(error ? error.message : "Da gui link dang nhap vao email.");
  }

  async function handleSignOut() {
    await supabase?.auth.signOut();
  }

  return (
    <AppShell
      activeView={activeView}
      authEmail={session?.user.email}
      authMessage={dataState.error ?? authMessage}
      onViewChange={setActiveView}
    >
      <section className="auth-strip">
        {session ? (
          <>
            <span>{session.user.email}</span>
            <button className="ghost-button" onClick={handleSignOut}>Dang xuat</button>
          </>
        ) : (
          <>
            <input
              aria-label="Email dang nhap Supabase"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="email de vao du lieu live"
              type="email"
              value={email}
            />
            <button className="ghost-button" disabled={isSubmitting} onClick={handleSignIn}>
              {isSubmitting ? "Dang gui..." : "Gui link dang nhap"}
            </button>
          </>
        )}
        <small>{dataState.error ?? authMessage}</small>
      </section>

      {activeView === "dashboard" ? <Dashboard data={dataState} /> : null}
      {activeView === "materials" ? <MaterialsView data={dataState} /> : null}
      {activeView === "requests" ? <RequestsView data={dataState} /> : null}
      {activeView === "stock" ? <StockView data={dataState} /> : null}
      {activeView === "ledger" ? <LedgerView data={dataState} /> : null}
      {activeView === "settings" ? <SettingsView data={dataState} /> : null}
    </AppShell>
  );
}

async function refreshWarehouseData(
  supabase: SupabaseClient,
  setDataState: (data: WarehouseDataState) => void,
  setAuthMessage: (message: string) => void
) {
  setAuthMessage("Dang tai du lieu Supabase...");
  const liveData = await loadWarehouseData(supabase);
  setDataState(liveData);
  setAuthMessage(
    liveData.source === "supabase"
      ? "Dang dung du lieu live tu Supabase."
      : "Chua doc duoc du lieu live, dang hien thi demo Excel."
  );
}
