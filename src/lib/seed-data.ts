import type {
  Activity,
  Material,
  ProjectMaterial,
  RequestForm,
  RequestItem,
  StockForm,
  StockLedgerEntry,
  Supplier,
  Warehouse
} from "./types";

export const warehouses: Warehouse[] = [
  { code: "K01", name: "Goertek", managerCode: "TL0095" },
  { code: "K02", name: "Huu Nghi", managerCode: "TL0073" },
  { code: "K04", name: "LiteOne Quang Ninh", managerCode: "TL0063" }
];

export const suppliers: Supplier[] = [
  { code: "NCC309", group: "NCC_Nhan cong", name: "Doi thi cong nha B03", label: "NCC309" },
  { code: "NCC314", group: "NCC_Nhan cong", name: "Doi ong xoan HDPE", label: "NCC314" },
  { code: "NCC396", group: "NCC_Nhan cong", name: "Doi ha tang HDPE", label: "NCC396" },
  { code: "NCC001", group: "NCC_Vat tu", name: "Cong ty TNHH Thuong mai Thep Thanh Tung", label: "THANH TUNG" }
];

export const materials: Material[] = [
  {
    id: "mat-vt2721",
    code: "VT2721",
    name: "Tu trung tam bao chay 1 Loop + kem ac quy",
    category: "TB_Thiet bi bao chay",
    unit: "Cai",
    model: "AW-FP300",
    brand: "ASENWARE/Trung Quoc",
    spec: "0",
    warehouses: ["K01", "K04"],
    active: true
  },
  {
    id: "mat-vt1105",
    code: "VT1105",
    name: "Cap dien chong chay Cu/Mica/XLPE/Fr-PVC 2x1.5mm2 0.6/1kV",
    category: "VTP_Vat tu phu",
    unit: "m",
    brand: "Vietnam",
    warehouses: ["K04"],
    active: true
  },
  {
    id: "mat-vt2520",
    code: "VT2520",
    name: "Hop noi day tu chong chay 80x80x50mm",
    category: "VT_Phu kien thep ren",
    unit: "Cai",
    brand: "Nam Thai/Vietnam",
    warehouses: ["K01", "K04"],
    active: true
  },
  {
    id: "mat-vt2204",
    code: "VT2204",
    name: "Ong den HDPE DN160",
    category: "VT_Ong HDPE & phu kien (He nuoc)",
    unit: "m",
    brand: "Tien Phong/Vietnam",
    spec: "PE100-PN16",
    warehouses: ["K04"],
    active: true
  },
  {
    id: "mat-vt2203",
    code: "VT2203",
    name: "Ong den HDPE DN200",
    category: "VT_Ong HDPE & phu kien (He nuoc)",
    unit: "m",
    brand: "Tien Phong/Vietnam",
    spec: "PE100-PN16",
    warehouses: ["K04"],
    active: true
  },
  {
    id: "mat-vt0131",
    code: "VT0131",
    name: "Van goc chua chay gang DN50",
    category: "TB_Van chua chay",
    unit: "Cai",
    model: "33-FCD-5090A",
    brand: "Tomoken/Vietnam",
    spec: "Ap suat 1.6Mpa",
    warehouses: ["K01", "K02", "K04"],
    active: true
  },
  {
    id: "mat-vt0034",
    code: "VT0034",
    name: "Binh ac quy 12V 12ah",
    category: "TB_Thiet bi bao chay",
    unit: "Cai",
    brand: "Vietnam",
    warehouses: ["K01", "K04"],
    active: true
  }
];

export const projectMaterials: ProjectMaterial[] = [
  {
    materialCode: "VT2721",
    contractQuantity: 0,
    plannedQuantity: 6,
    requestedQuantity: 6,
    arrivedQuantity: 3,
    issuedQuantity: 5,
    returnedQuantity: 0,
    bookStock: -2,
    remainingToRequest: 0,
    remainingToArrive: 3
  },
  {
    materialCode: "VT1105",
    contractQuantity: 0,
    plannedQuantity: 2800,
    requestedQuantity: 2800,
    arrivedQuantity: 900,
    issuedQuantity: 2800,
    returnedQuantity: 0,
    bookStock: -1900,
    remainingToRequest: 0,
    remainingToArrive: 1900
  },
  {
    materialCode: "VT2520",
    contractQuantity: 0,
    plannedQuantity: 900,
    requestedQuantity: 900,
    arrivedQuantity: 543,
    issuedQuantity: 900,
    returnedQuantity: 0,
    bookStock: -357,
    remainingToRequest: 0,
    remainingToArrive: 357
  },
  {
    materialCode: "VT2204",
    contractQuantity: 0,
    plannedQuantity: 42,
    requestedQuantity: 42,
    arrivedQuantity: 42,
    issuedQuantity: 42,
    returnedQuantity: 0,
    bookStock: 0,
    remainingToRequest: 0,
    remainingToArrive: 0
  },
  {
    materialCode: "VT2203",
    contractQuantity: 0,
    plannedQuantity: 12,
    requestedQuantity: 12,
    arrivedQuantity: 12,
    issuedQuantity: 12,
    returnedQuantity: 0,
    bookStock: 0,
    remainingToRequest: 0,
    remainingToArrive: 0
  },
  {
    materialCode: "VT0131",
    contractQuantity: 0,
    plannedQuantity: 160,
    requestedQuantity: 110,
    arrivedQuantity: 95,
    issuedQuantity: 72,
    returnedQuantity: 0,
    bookStock: 23,
    remainingToRequest: 50,
    remainingToArrive: 15
  },
  {
    materialCode: "VT0034",
    contractQuantity: 0,
    plannedQuantity: 40,
    requestedQuantity: 30,
    arrivedQuantity: 24,
    issuedQuantity: 18,
    returnedQuantity: 0,
    bookStock: 6,
    remainingToRequest: 10,
    remainingToArrive: 6
  }
];

export const requestForms: RequestForm[] = [
  {
    id: "req-001",
    code: "TA-LITEONE-YCVT-001",
    project: "2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC",
    system: "Phong chay chua chay",
    title: "Ong HDPE dat cho ha tang",
    requester: "Nguyen Duc Do",
    requestedAt: "2025-05-22",
    status: "approved",
    itemCount: 40,
    updatedAt: "2025-09-04"
  },
  {
    id: "req-004",
    code: "TA-LITEONE-YCVT-004",
    project: "2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC",
    system: "Phong chay chua chay",
    title: "Dau phun Sprinkler",
    requester: "Nguyen Duc Do",
    requestedAt: "2025-07-03",
    status: "pending",
    itemCount: 6,
    updatedAt: "2025-07-15"
  },
  {
    id: "req-005",
    code: "TA-LITEONE-YCVT-005",
    project: "2505-LITE-ON QUANG NINH GIAI DOAN 1-PCCC",
    system: "Phong chay chua chay",
    title: "Ong ghen D20 - Dekko",
    requester: "Nguyen Duc Do",
    requestedAt: "2025-07-06",
    status: "approved",
    itemCount: 15,
    updatedAt: "2025-07-12"
  }
];

export const requestItems: RequestItem[] = [
  {
    id: "ri-vt2204",
    requestCode: "TA-LITEONE-YCVT-001",
    materialCode: "VT2204",
    requestedQuantity: 42,
    cumulativeIssuedQuantity: 42,
    remainingQuantity: 0,
    requiredDate: "2025-06-04",
    status: "approved"
  },
  {
    id: "ri-vt2203",
    requestCode: "TA-LITEONE-YCVT-001",
    materialCode: "VT2203",
    requestedQuantity: 12,
    cumulativeIssuedQuantity: 12,
    remainingQuantity: 0,
    requiredDate: "2025-06-04",
    status: "approved"
  },
  {
    id: "ri-vt2520",
    requestCode: "TA-LITEONE-YCVT-005",
    materialCode: "VT2520",
    requestedQuantity: 900,
    cumulativeIssuedQuantity: 900,
    remainingQuantity: 0,
    requiredDate: "2025-07-07",
    status: "approved"
  }
];

export const stockForms: StockForm[] = [
  {
    id: "sf-001",
    code: "PX-NCC314-001",
    direction: "out",
    supplierCode: "NCC314",
    title: "Ong xoan HDPE dat cho am san",
    happenedAt: "2025-06-04",
    status: "approved",
    itemCount: 2,
    owner: "TL0063"
  },
  {
    id: "sf-002",
    code: "PX-NCC309-001",
    direction: "out",
    supplierCode: "NCC309",
    title: "Thi cong tha ty nha B03 truc X7-X10/Y1-Y3",
    happenedAt: "2025-07-18",
    status: "approved",
    itemCount: 8,
    owner: "TL0087"
  },
  {
    id: "sf-003",
    code: "PX-NCC396-001",
    direction: "out",
    supplierCode: "NCC396",
    title: "Ong HDPE va phu kien dat cho am san",
    happenedAt: "2025-06-04",
    status: "cancelled",
    itemCount: 9,
    owner: "TL0063"
  }
];

export const stockLedger: StockLedgerEntry[] = [
  {
    id: "ledger-001",
    happenedAt: "2025-06-04",
    formCode: "PX-NCC314-001",
    materialCode: "VT2204",
    warehouseCode: "K04",
    direction: "out",
    quantity: 42,
    actor: "TL0063",
    note: "Xuat theo phieu da duyet"
  },
  {
    id: "ledger-002",
    happenedAt: "2025-06-04",
    formCode: "PX-NCC314-001",
    materialCode: "VT2203",
    warehouseCode: "K04",
    direction: "out",
    quantity: 12,
    actor: "TL0063"
  },
  {
    id: "ledger-003",
    happenedAt: "2025-07-12",
    formCode: "PN-K04-018",
    materialCode: "VT0131",
    warehouseCode: "K04",
    direction: "in",
    quantity: 95,
    actor: "TL0063",
    note: "Nhap van chua chay"
  },
  {
    id: "ledger-004",
    happenedAt: "2025-07-18",
    formCode: "PX-NCC309-001",
    materialCode: "VT0131",
    warehouseCode: "K04",
    direction: "out",
    quantity: 72,
    actor: "TL0087"
  }
];

export const activities: Activity[] = [
  {
    id: "act-001",
    at: "2025-09-04 14:51",
    actor: "Nguyen Duc Do",
    message: "Da duyet TA-LITEONE-YCVT-001",
    severity: "success"
  },
  {
    id: "act-002",
    at: "2025-08-18 07:33",
    actor: "Cao Duy Khanh",
    message: "Duyet PX-NCC314-001",
    severity: "success"
  },
  {
    id: "act-003",
    at: "2025-07-15 11:29",
    actor: "Nguyen Duc Do",
    message: "YCVT-004 dang cho duyet lai",
    severity: "warning"
  }
];
