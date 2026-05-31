"use client";

import {
  Boxes,
  ClipboardList,
  FileClock,
  LayoutDashboard,
  PackageCheck,
  Search,
  Settings,
  Warehouse
} from "lucide-react";
import type { ReactNode } from "react";
import { roleLabels } from "@/lib/permissions";
import type { UserRole } from "@/lib/types";

export type ViewKey = "dashboard" | "materials" | "requests" | "stock" | "ledger" | "settings";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "materials", label: "Vat tu", icon: Boxes },
  { id: "requests", label: "Yeu cau vat tu", icon: ClipboardList },
  { id: "stock", label: "Nhap / Xuat", icon: PackageCheck },
  { id: "ledger", label: "So kho", icon: FileClock },
  { id: "settings", label: "Cau hinh", icon: Settings }
] satisfies Array<{ id: ViewKey; label: string; icon: typeof LayoutDashboard }>;

const viewCopy: Record<ViewKey, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Dieu hanh vat tu, phieu yeu cau va nhap xuat kho trong ngay."
  },
  materials: {
    title: "Vat tu",
    subtitle: "Tra cuu danh muc, ton kho, nhom hang va kho dang ap dung."
  },
  requests: {
    title: "Yeu cau vat tu",
    subtitle: "Lap, theo doi va duyet phieu yeu cau vat tu cho cong truong."
  },
  stock: {
    title: "Nhap / Xuat",
    subtitle: "Xac nhan phieu nhap, xuat va so luong thuc te tai kho."
  },
  ledger: {
    title: "So kho",
    subtitle: "Truy vet moi giao dich nhap xuat theo vat tu, kho va nguoi thao tac."
  },
  settings: {
    title: "Cau hinh",
    subtitle: "Thiet lap kho, NCC, vai tro va thong tin cloud."
  }
};

export function AppShell({
  activeView,
  onViewChange,
  authEmail,
  authMessage,
  authRole,
  children
}: {
  activeView: ViewKey;
  onViewChange: (view: ViewKey) => void;
  authEmail?: string;
  authMessage?: string;
  authRole?: UserRole;
  children: ReactNode;
}) {
  const copy = viewCopy[activeView];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Warehouse size={18} />
          </div>
          <div>
            <strong>Kho LiteOne</strong>
            <span>Cloud MVP</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`nav-item ${activeView === item.id ? "active" : ""}`}
                key={item.label}
                onClick={() => onViewChange(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div>
            <h1>{copy.title}</h1>
            <p>{copy.subtitle}</p>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} />
              <input placeholder="Tim ma vat tu, phieu, NCC" />
            </label>
            <div className="cloud-status" title={authMessage ?? "Trang thai ket noi cloud"}>
              <span className={authEmail ? "status-dot online" : "status-dot"} />
              <strong>{authRole ? roleLabels[authRole] : authEmail ? "Supabase live" : "Demo Excel"}</strong>
            </div>
            <button className="primary-button" onClick={() => onViewChange("requests")}>
              Tao phieu
            </button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
