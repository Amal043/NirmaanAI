const DEMO_STORAGE_KEY = 'nirmaan_demo_session_v1';

export type AudienceType = 'homeowners' | 'contractors';

export interface DemoSessionState {
  active: boolean;
  planName: string;
  audience: AudienceType;
  role: string;
  activatedAt: string;
}

/**
 * Stores only non-PII demo activation metadata locally.
 * Passwords, names, phone numbers, and emails are never persisted in localStorage.
 */
export function saveDemoSession(session: DemoSessionState): void {
  try {
    const safePayload: DemoSessionState = {
      active: Boolean(session.active),
      planName: session.planName.slice(0, 60),
      audience: session.audience === 'contractors' ? 'contractors' : 'homeowners',
      role: session.role.slice(0, 40),
      activatedAt: session.activatedAt,
    };
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

export function getDemoSession(): DemoSessionState | null {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'active' in parsed &&
      'planName' in parsed &&
      'audience' in parsed &&
      'role' in parsed &&
      'activatedAt' in parsed
    ) {
      const candidate = parsed as DemoSessionState;
      if (typeof candidate.active === 'boolean' && typeof candidate.planName === 'string') {
        return candidate;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  try {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // Ignore gracefully
  }
}

const BLUEPRINT_STORAGE_KEY = 'nirmaan_blueprint_state_v1';

export const CONSTRUCTION_STAGES = [
  'Foundation',
  'Brickwork',
  'Electrical & Plumbing',
  'Plastering',
  'Putty & Paint',
  'Flooring & Tiles',
  'Completed',
] as const;

export type ConstructionStage = (typeof CONSTRUCTION_STAGES)[number];

export type ZoneStatus = 'completed' | 'in-progress' | 'delayed' | 'not-started';

export type MeasurementUnit = 'sqft' | 'sqm' | 'sqyd' | 'hectare' | 'acre';

export const MEASUREMENT_UNITS: Array<{
  id: MeasurementUnit;
  label: string;
  shortLabel: string;
  perSqFtFactor: number;
}> = [
  { id: 'sqft', label: 'Square Feet (Sq. Ft)', shortLabel: 'Sq. Ft', perSqFtFactor: 1 },
  { id: 'sqm', label: 'Square Meter (Sq. m)', shortLabel: 'Sq. m', perSqFtFactor: 0.092903 },
  { id: 'sqyd', label: 'Square Yards (Gaj)', shortLabel: 'Gaj', perSqFtFactor: 0.111111 },
  { id: 'hectare', label: 'Hectare (Ha)', shortLabel: 'Ha', perSqFtFactor: 0.0000092903 },
  { id: 'acre', label: 'Acre', shortLabel: 'Acre', perSqFtFactor: 0.0000229568 },
];

export function formatAreaFromSqFt(
  areaSqFt: number | undefined,
  unit: MeasurementUnit,
): string {
  const safeSqFt = typeof areaSqFt === 'number' && areaSqFt > 0 ? areaSqFt : 150;
  const meta =
    MEASUREMENT_UNITS.find((u) => u.id === unit) ?? MEASUREMENT_UNITS[0];
  const converted = safeSqFt * meta.perSqFtFactor;
  const decimals = unit === 'hectare' || unit === 'acre' ? 4 : unit === 'sqft' ? 0 : 1;
  return `${converted.toFixed(decimals)} ${meta.shortLabel}`;
}

export function toSqFt(valueInUnit: number, unit: MeasurementUnit): number {
  const meta =
    MEASUREMENT_UNITS.find((u) => u.id === unit) ?? MEASUREMENT_UNITS[0];
  if (meta.perSqFtFactor <= 0) return valueInUnit;
  return Math.max(1, Math.round(valueInUnit / meta.perSqFtFactor));
}

export interface CaptureLogEntry {
  id: string;
  capturedAtIst: string;
  gpsLabel: string;
  sha256Hash: string;
  claimedStage: ConstructionStage;
  detectedStage: string;
  completionPercent: number;
  recommendedStatus: 'completed' | 'in_progress' | 'delayed';
  mismatchAlert: boolean;
  confidenceScore: number;
  aiSummary: string;
  source: 'live-gemini' | 'simulated-ai';
}

export interface BlueprintZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  areaSqFt?: number;
  stage: ConstructionStage;
  status: ZoneStatus;
  progress: number;
  latestCapture?: CaptureLogEntry;
  captureHashes?: string[];
}

export type BlueprintMode = 'empty' | 'sample' | 'custom';

export interface BlueprintProjectState {
  mode: BlueprintMode;
  unit?: MeasurementUnit;
  customFileName?: string;
  zones: BlueprintZone[];
  updatedAt: string;
}

export const SAMPLE_3BHK_ZONES: BlueprintZone[] = [
  {
    id: 'zone-living-hall',
    name: 'Living Hall',
    x: 5,
    y: 7,
    width: 48,
    height: 45,
    areaSqFt: 319,
    stage: 'Flooring & Tiles',
    status: 'completed',
    progress: 100,
  },
  {
    id: 'zone-kitchen',
    name: 'Kitchen',
    x: 55,
    y: 7,
    width: 40,
    height: 35,
    areaSqFt: 154,
    stage: 'Plastering',
    status: 'in-progress',
    progress: 75,
  },
  {
    id: 'zone-master-bedroom',
    name: 'Master Bedroom',
    x: 5,
    y: 55,
    width: 42,
    height: 38,
    areaSqFt: 208,
    stage: 'Putty & Paint',
    status: 'completed',
    progress: 100,
  },
  {
    id: 'zone-bathroom',
    name: 'Bathroom',
    x: 49,
    y: 55,
    width: 24,
    height: 38,
    areaSqFt: 85,
    stage: 'Electrical & Plumbing',
    status: 'delayed',
    progress: 40,
  },
  {
    id: 'zone-balcony',
    name: 'Balcony',
    x: 75,
    y: 44,
    width: 20,
    height: 49,
    areaSqFt: 112,
    stage: 'Brickwork',
    status: 'in-progress',
    progress: 60,
  },
];

function isValidZone(item: unknown): item is BlueprintZone {
  if (typeof item !== 'object' || item === null) return false;
  const z = item as Record<string, unknown>;
  return (
    typeof z.id === 'string' &&
    typeof z.name === 'string' &&
    typeof z.x === 'number' &&
    typeof z.y === 'number' &&
    typeof z.width === 'number' &&
    typeof z.height === 'number' &&
    typeof z.stage === 'string' &&
    typeof z.status === 'string' &&
    typeof z.progress === 'number'
  );
}

export function saveBlueprintState(state: BlueprintProjectState): void {
  try {
    const safeZones = state.zones.slice(0, 50).map((z) => ({
      ...z,
      name: z.name.slice(0, 40),
      progress: Math.max(0, Math.min(100, Math.round(z.progress))),
      captureHashes: Array.isArray(z.captureHashes)
        ? z.captureHashes.slice(-20)
        : undefined,
    }));
    const payload: BlueprintProjectState = {
      mode: state.mode,
      unit: state.unit ?? 'sqft',
      customFileName: state.customFileName?.slice(0, 100),
      zones: safeZones,
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(BLUEPRINT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

export function getBlueprintState(): BlueprintProjectState | null {
  try {
    const raw = window.localStorage.getItem(BLUEPRINT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      (candidate.mode === 'empty' ||
        candidate.mode === 'sample' ||
        candidate.mode === 'custom') &&
      Array.isArray(candidate.zones) &&
      candidate.zones.every(isValidZone) &&
      typeof candidate.updatedAt === 'string'
    ) {
      return {
        mode: candidate.mode,
        unit:
          candidate.unit === 'sqft' ||
          candidate.unit === 'sqm' ||
          candidate.unit === 'sqyd' ||
          candidate.unit === 'hectare' ||
          candidate.unit === 'acre'
            ? candidate.unit
            : 'sqft',
        customFileName:
          typeof candidate.customFileName === 'string'
            ? candidate.customFileName
            : undefined,
        zones: candidate.zones,
        updatedAt: candidate.updatedAt,
      };
    }
    return null;
  } catch {
    return null;
  }
}

// ==========================================
// Phase 4: Material Stock & Theft Guard
// ==========================================

export type MaterialId = 'cement' | 'steel' | 'sand' | 'bricks' | 'tiles';

export interface MaterialItem {
  id: MaterialId;
  name: string;
  unit: string;
  openingStock: number;
  receivedToday: number;
  usedToday: number;
  lowStockThreshold: number;
}

export interface ChallanLogEntry {
  id: string;
  materialId: MaterialId;
  materialName: string;
  supplierName: string;
  quantity: number;
  unit: string;
  loggedAtIst: string;
  hasChallanPhoto: boolean;
}

export interface MaterialStockState {
  items: MaterialItem[];
  challans: ChallanLogEntry[];
  updatedAt: string;
}

export const INITIAL_MATERIAL_STATE: MaterialStockState = {
  items: [
    {
      id: 'cement',
      name: 'Cement (50kg Bags)',
      unit: 'Bags',
      openingStock: 60,
      receivedToday: 20,
      usedToday: 10,
      lowStockThreshold: 25,
    },
    {
      id: 'steel',
      name: 'TMT Steel',
      unit: 'kg',
      openingStock: 1200,
      receivedToday: 0,
      usedToday: 180,
      lowStockThreshold: 300,
    },
    {
      id: 'sand',
      name: 'River Sand',
      unit: 'cft',
      openingStock: 450,
      receivedToday: 100,
      usedToday: 65,
      lowStockThreshold: 150,
    },
    {
      id: 'bricks',
      name: 'Red Bricks',
      unit: 'Nos',
      openingStock: 4000,
      receivedToday: 0,
      usedToday: 650,
      lowStockThreshold: 1000,
    },
    {
      id: 'tiles',
      name: 'Floor Tiles',
      unit: 'Boxes',
      openingStock: 85,
      receivedToday: 15,
      usedToday: 8,
      lowStockThreshold: 20,
    },
  ],
  challans: [
    {
      id: 'ch-init-1',
      materialId: 'cement',
      materialName: 'Cement (50kg Bags)',
      supplierName: 'Shree Balaji Traders',
      quantity: 20,
      unit: 'Bags',
      loggedAtIst: '10:15 AM IST',
      hasChallanPhoto: true,
    },
    {
      id: 'ch-init-2',
      materialId: 'sand',
      materialName: 'River Sand',
      supplierName: 'Narmada Aggregates',
      quantity: 100,
      unit: 'cft',
      loggedAtIst: '11:40 AM IST',
      hasChallanPhoto: true,
    },
  ],
  updatedAt: new Date().toISOString(),
};

export interface CementMismatchAnalysis {
  isMismatch: boolean;
  loggedBags: number;
  expectedMin: number;
  expectedMax: number;
  activeZoneCount: number;
}

export function computeCementMismatch(
  cementUsedToday: number,
  zones: BlueprintZone[],
): CementMismatchAnalysis {
  const activeZones = zones.filter((z) => z.status !== 'not-started');

  let expectedMin = 0;
  let expectedMax = 0;

  if (activeZones.length === 0) {
    expectedMin = 6;
    expectedMax = 12;
  } else {
    for (const z of activeZones) {
      if (z.stage === 'Plastering') {
        expectedMin += 4;
        expectedMax += 6;
      } else if (z.stage === 'Brickwork' || z.stage === 'Foundation') {
        expectedMin += 10;
        expectedMax += 14;
      } else if (z.stage === 'Flooring & Tiles' || z.stage === 'Completed') {
        expectedMin += 6;
        expectedMax += 10;
      } else {
        expectedMin += 1;
        expectedMax += 3;
      }
    }
  }

  const threshold = Math.round(expectedMax * 1.25);
  return {
    isMismatch: cementUsedToday > threshold,
    loggedBags: cementUsedToday,
    expectedMin,
    expectedMax,
    activeZoneCount: activeZones.length,
  };
}

const MATERIAL_STORAGE_KEY = 'nirmaan_materials_state_v1';

export function saveMaterialState(state: MaterialStockState): void {
  try {
    const safePayload: MaterialStockState = {
      items: state.items.slice(0, 10),
      challans: state.challans.slice(0, 30),
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(
      MATERIAL_STORAGE_KEY,
      JSON.stringify(safePayload),
    );
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getMaterialState(): MaterialStockState | null {
  try {
    const raw = window.localStorage.getItem(MATERIAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      Array.isArray(candidate.items) &&
      Array.isArray(candidate.challans) &&
      typeof candidate.updatedAt === 'string'
    ) {
      return candidate as unknown as MaterialStockState;
    }
    return null;
  } catch {
    return null;
  }
}

// ==========================================
// Phase 4: Labor, Dihadi Payroll & Khata
// ==========================================

export interface TradeAttendanceItem {
  id: string;
  role: string;
  count: number;
  dailyWage: number;
}

export interface KhataEntry {
  id: string;
  date: string;
  contractorName: string;
  amount: number;
  note: string;
}

export interface AttendanceProof {
  capturedAtIst: string;
  mode: 'camera' | 'demo';
  headcount: number;
}

export interface LaborPayrollState {
  trades: TradeAttendanceItem[];
  khata: KhataEntry[];
  attendanceProof: AttendanceProof | null;
  updatedAt: string;
}

export const INITIAL_LABOR_STATE: LaborPayrollState = {
  trades: [
    { id: 'mistri', role: 'Head Mason (Mistri)', count: 2, dailyWage: 900 },
    { id: 'mazdoor', role: 'Helper (Mazdoor)', count: 5, dailyWage: 550 },
    { id: 'electrician', role: 'Electrician', count: 1, dailyWage: 850 },
    { id: 'plumber', role: 'Plumber', count: 1, dailyWage: 850 },
    {
      id: 'painter',
      role: 'Painter / Putty Worker',
      count: 2,
      dailyWage: 750,
    },
  ],
  khata: [
    {
      id: 'kh-1',
      date: '2026-12-20',
      contractorName: 'Ramesh Thekedar',
      amount: 15000,
      note: 'Brickwork & slab centering advance',
    },
    {
      id: 'kh-2',
      date: '2026-12-23',
      contractorName: 'Ramesh Thekedar',
      amount: 8500,
      note: 'Plastering & plumbing gang mobilization',
    },
  ],
  attendanceProof: null,
  updatedAt: new Date().toISOString(),
};

const LABOR_STORAGE_KEY = 'nirmaan_labor_state_v1';

export function saveLaborState(state: LaborPayrollState): void {
  try {
    const safePayload: LaborPayrollState = {
      trades: state.trades.slice(0, 15),
      khata: state.khata.slice(0, 40),
      attendanceProof: state.attendanceProof,
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(LABOR_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getLaborState(): LaborPayrollState | null {
  try {
    const raw = window.localStorage.getItem(LABOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      Array.isArray(candidate.trades) &&
      Array.isArray(candidate.khata) &&
      typeof candidate.updatedAt === 'string'
    ) {
      return candidate as unknown as LaborPayrollState;
    }
    return null;
  } catch {
    return null;
  }
}

// ==========================================
// Phase 5: DPR History & Workspace Role Mode
// ==========================================

export type WorkspaceRoleMode = 'homeowner' | 'contractor';

const ROLE_STORAGE_KEY = 'nirmaan_workspace_role_v1';

export function saveWorkspaceRole(role: WorkspaceRoleMode): void {
  try {
    window.localStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getWorkspaceRole(): WorkspaceRoleMode {
  try {
    const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
    return raw === 'contractor' ? 'contractor' : 'homeowner';
  } catch {
    return 'homeowner';
  }
}

export interface DprReportEntry {
  id: string;
  dateIst: string;
  overallCompletion: number;
  voiceBullets: string[];
  completedZones: number;
  inProgressZones: number;
  delayedZones: number;
  cementUsedToday: number;
  cementMismatchAlert: boolean;
  workersPresent: number;
  wageBurn: number;
  rawTranscript: string;
}

const DPR_STORAGE_KEY = 'nirmaan_dpr_history_v1';

export function saveDprHistory(entries: DprReportEntry[]): void {
  try {
    const safeEntries = entries.slice(0, 20).map((e) => ({
      ...e,
      rawTranscript: e.rawTranscript.slice(0, 600),
      voiceBullets: e.voiceBullets.slice(0, 10),
    }));
    window.localStorage.setItem(DPR_STORAGE_KEY, JSON.stringify(safeEntries));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getDprHistory(): DprReportEntry[] {
  try {
    const raw = window.localStorage.getItem(DPR_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DprReportEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Record<string, unknown>).id === 'string' &&
        typeof (item as Record<string, unknown>).dateIst === 'string',
    );
  } catch {
    return [];
  }
}

// ==========================================
// Nearby Material Shops & Owner-Verified Orders
// ==========================================

export type DeliveryArrangement = 'shop-arranged' | 'owner-arranged';

export interface NearbyShop {
  id: string;
  name: string;
  area: string;
  distanceKm: number;
  materialId: MaterialId;
  materialName: string;
  brandLabel: string;
  unit: string;
  priceInr: number;
  rating: string;
  supportsShopDelivery: boolean;
}

export interface MaterialOrderEntry {
  id: string;
  shopId: string;
  shopName: string;
  materialId: MaterialId;
  materialName: string;
  quantity: number;
  unit: string;
  totalEstimateInr: number;
  deliveryAddress: string;
  deliveryArrangement: DeliveryArrangement;
  status: 'pending-verification' | 'verified';
  orderedAtIst: string;
  verifiedAtIst?: string;
}

export interface SiteShopOrdersState {
  sitePinOrLocation: string;
  defaultAddress: string;
  orders: MaterialOrderEntry[];
  updatedAt: string;
}

export const NEARBY_SHOPS_CATALOG: NearbyShop[] = [
  {
    id: 'shop-balaji-cement',
    name: 'Shree Balaji Cement & Steel',
    area: 'Indiranagar 100ft Rd',
    distanceKm: 1.8,
    materialId: 'cement',
    materialName: 'Cement (50kg Bags)',
    brandLabel: 'UltraTech OPC 53',
    unit: 'Bags',
    priceInr: 395,
    rating: '4.8',
    supportsShopDelivery: true,
  },
  {
    id: 'shop-mahavir-tmt',
    name: 'Mahavir TMT & Structural Depot',
    area: 'Domlur Ring Road',
    distanceKm: 3.1,
    materialId: 'steel',
    materialName: 'TMT Steel',
    brandLabel: 'Tata Tiscon Fe 550D',
    unit: 'kg',
    priceInr: 68,
    rating: '4.7',
    supportsShopDelivery: true,
  },
  {
    id: 'shop-narmada-agg',
    name: 'Narmada Sand & Brick Yard',
    area: 'KR Puram Yard',
    distanceKm: 4.5,
    materialId: 'sand',
    materialName: 'River Sand',
    brandLabel: 'Washed M-Sand / River',
    unit: 'cft',
    priceInr: 62,
    rating: '4.6',
    supportsShopDelivery: true,
  },
  {
    id: 'shop-kisan-bricks',
    name: 'Kisan Kiln & Red Bricks',
    area: 'Whitefield Main Rd',
    distanceKm: 5.2,
    materialId: 'bricks',
    materialName: 'Red Bricks',
    brandLabel: 'Class-A Kiln Fired',
    unit: 'Nos',
    priceInr: 9,
    rating: '4.5',
    supportsShopDelivery: false,
  },
  {
    id: 'shop-somany-tiles',
    name: 'Royal Ceramic & Tile Studio',
    area: 'HSR Layout Sector 2',
    distanceKm: 3.8,
    materialId: 'tiles',
    materialName: 'Floor Tiles',
    brandLabel: 'Vitrified 2×2 Matte',
    unit: 'Boxes',
    priceInr: 640,
    rating: '4.8',
    supportsShopDelivery: true,
  },
];

export const INITIAL_SHOP_ORDERS_STATE: SiteShopOrdersState = {
  sitePinOrLocation: '560038 • Indiranagar, Bengaluru',
  defaultAddress: 'Plot 42, 12th Main, Indiranagar, Bengaluru 560038',
  orders: [],
  updatedAt: new Date().toISOString(),
};

const ORDERS_STORAGE_KEY = 'nirmaan_shop_orders_v1';

export function saveShopOrdersState(state: SiteShopOrdersState): void {
  try {
    const safePayload: SiteShopOrdersState = {
      sitePinOrLocation: state.sitePinOrLocation.slice(0, 80),
      defaultAddress: state.defaultAddress.slice(0, 140),
      orders: state.orders.slice(0, 30),
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(
      ORDERS_STORAGE_KEY,
      JSON.stringify(safePayload),
    );
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getShopOrdersState(): SiteShopOrdersState | null {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      typeof candidate.sitePinOrLocation === 'string' &&
      typeof candidate.defaultAddress === 'string' &&
      Array.isArray(candidate.orders) &&
      typeof candidate.updatedAt === 'string'
    ) {
      return candidate as unknown as SiteShopOrdersState;
    }
    return null;
  } catch {
    return null;
  }
}
