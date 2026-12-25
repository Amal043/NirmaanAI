import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  FileText,
  Layers,
  LayoutDashboard,
  Menu,
  Package,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { BlueprintStudio } from '../components/blueprint/BlueprintStudio';
import { MaterialStockPanel } from '../components/materials/MaterialStockPanel';
import { LaborPayrollPanel } from '../components/labor/LaborPayrollPanel';
import { DailyReportsPanel } from '../components/reports/DailyReportsPanel';
import {
  BlueprintProjectState,
  ChallanLogEntry,
  computeCementMismatch,
  DprReportEntry,
  getBlueprintState,
  getDemoSession,
  getDprHistory,
  getLaborState,
  getMaterialState,
  getShopOrdersState,
  getWorkspaceRole,
  INITIAL_LABOR_STATE,
  INITIAL_MATERIAL_STATE,
  INITIAL_SHOP_ORDERS_STATE,
  LaborPayrollState,
  MaterialOrderEntry,
  MaterialStockState,
  SAMPLE_3BHK_ZONES,
  saveBlueprintState,
  saveDprHistory,
  saveLaborState,
  saveMaterialState,
  saveShopOrdersState,
  saveWorkspaceRole,
  SiteShopOrdersState,
  WorkspaceRoleMode,
} from '../utils/demoStorage';

type NavTabId =
  | 'overview'
  | 'blueprint'
  | 'materials'
  | 'labor'
  | 'reports';

interface SidebarItem {
  id: NavTabId;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    description:
      'Site health summary, daily completion velocity, and active alerts across your 2D Naksha.',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    id: 'blueprint',
    label: 'AI Blueprint',
    description:
      'Upload 2D floor plans, tag rooms, and inspect GPS-locked Tap-and-Capture progress.',
    icon: <Layers className="h-4 w-4" />,
  },
  {
    id: 'materials',
    label: 'Material Stock',
    description:
      'Track cement bags, TMT steel deliveries, challan photos, and AI theft mismatch alerts.',
    icon: <Package className="h-4 w-4" />,
  },
  {
    id: 'labor',
    label: 'Labor & Payroll',
    description:
      'Morning group-photo attendance, daily dihadi payroll, and contractor advance khata.',
    icon: <Users className="h-4 w-4" />,
  },
  {
    id: 'reports',
    label: 'Daily Reports',
    description:
      '15-second Hindi/English voice notes converted into verified WhatsApp & PDF reports.',
    icon: <FileText className="h-4 w-4" />,
  },
];

const INITIAL_BLUEPRINT_STATE: BlueprintProjectState = {
  mode: 'empty',
  zones: [],
  updatedAt: new Date().toISOString(),
};

export const DashboardShell: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const initialTab: NavTabId =
    initialTabParam === 'blueprint' ||
    initialTabParam === 'materials' ||
    initialTabParam === 'labor' ||
    initialTabParam === 'reports'
      ? initialTabParam
      : 'overview';
  const loadSampleFromQuery = searchParams.get('sample') === '1';

  const [activeTab, setActiveTab] = useState<NavTabId>(initialTab);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [workspaceRole, setWorkspaceRole] = useState<WorkspaceRoleMode>(() =>
    getWorkspaceRole(),
  );
  const [blueprintState, setBlueprintState] = useState<BlueprintProjectState>(
    () => {
      if (loadSampleFromQuery) {
        const sampleState: BlueprintProjectState = {
          mode: 'sample',
          unit: 'sqft',
          zones: SAMPLE_3BHK_ZONES,
          updatedAt: new Date().toISOString(),
        };
        saveBlueprintState(sampleState);
        return sampleState;
      }
      return getBlueprintState() ?? INITIAL_BLUEPRINT_STATE;
    },
  );
  const [materialState, setMaterialState] = useState<MaterialStockState>(
    () => getMaterialState() ?? INITIAL_MATERIAL_STATE,
  );
  const [laborState, setLaborState] = useState<LaborPayrollState>(
    () => getLaborState() ?? INITIAL_LABOR_STATE,
  );
  const [dprHistory, setDprHistory] = useState<DprReportEntry[]>(() =>
    getDprHistory(),
  );
  const [shopOrdersState, setShopOrdersState] = useState<SiteShopOrdersState>(
    () => getShopOrdersState() ?? INITIAL_SHOP_ORDERS_STATE,
  );

  const demoSession = getDemoSession();

  const handleRoleChange = (role: WorkspaceRoleMode) => {
    setWorkspaceRole(role);
    saveWorkspaceRole(role);
  };

  const handleUpdateBlueprintState = (next: BlueprintProjectState) => {
    setBlueprintState(next);
    saveBlueprintState(next);
  };

  const handleUpdateMaterialState = (next: MaterialStockState) => {
    setMaterialState(next);
    saveMaterialState(next);
  };

  const handleUpdateLaborState = (next: LaborPayrollState) => {
    setLaborState(next);
    saveLaborState(next);
  };

  const handleSaveDpr = (entry: DprReportEntry) => {
    const next = [entry, ...dprHistory].slice(0, 20);
    setDprHistory(next);
    saveDprHistory(next);
  };

  const handleUpdateShopOrdersState = (next: SiteShopOrdersState) => {
    setShopOrdersState(next);
    saveShopOrdersState(next);
  };

  const handleVerifyOrderDelivery = (order: MaterialOrderEntry) => {
    const verifiedAtIst =
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date()) + ' IST';

    const nextOrders = shopOrdersState.orders.map((o) =>
      o.id === order.id
        ? { ...o, status: 'verified' as const, verifiedAtIst }
        : o,
    );
    handleUpdateShopOrdersState({
      ...shopOrdersState,
      orders: nextOrders,
      updatedAt: new Date().toISOString(),
    });

    const nextItems = materialState.items.map((item) =>
      item.id === order.materialId
        ? { ...item, receivedToday: item.receivedToday + order.quantity }
        : item,
    );
    const verifiedChallan: ChallanLogEntry = {
      id: `ch-ord-${Date.now()}`,
      materialId: order.materialId,
      materialName: order.materialName,
      supplierName: `${order.shopName} (Online Order)`,
      quantity: order.quantity,
      unit: order.unit,
      loggedAtIst: verifiedAtIst,
      hasChallanPhoto: true,
    };
    handleUpdateMaterialState({
      items: nextItems,
      challans: [verifiedChallan, ...materialState.challans].slice(0, 30),
      updatedAt: new Date().toISOString(),
    });
  };

  const zones = blueprintState.zones;
  const totalZones = zones.length;
  const delayedZones = zones.filter((z) => z.status === 'delayed').length;
  const overallCompletion =
    totalZones > 0
      ? Math.round(
          zones.reduce((sum, z) => sum + z.progress, 0) / totalZones,
        )
      : 0;

  const cementItem = materialState.items.find((i) => i.id === 'cement');
  const cementRemaining = cementItem
    ? cementItem.openingStock + cementItem.receivedToday - cementItem.usedToday
    : 0;
  const isCementLow = cementItem
    ? cementRemaining < cementItem.lowStockThreshold
    : false;
  const cementMismatch = computeCementMismatch(
    cementItem?.usedToday ?? 0,
    zones,
  );

  const totalAlerts = delayedZones + (cementMismatch.isMismatch ? 1 : 0);

  const totalWorkers = laborState.trades.reduce((sum, t) => sum + t.count, 0);
  const todayWageBurn = laborState.trades.reduce(
    (sum, t) => sum + t.count * t.dailyWage,
    0,
  );

  const currentSection =
    SIDEBAR_ITEMS.find((item) => item.id === activeTab) ?? SIDEBAR_ITEMS[0];

  const isHomeowner = workspaceRole === 'homeowner';

  const renderSidebarNav = () => (
    <nav className="space-y-1.5" aria-label="Workspace Navigation">
      {SIDEBAR_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveTab(item.id);
              setMobileSidebarOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#10B981] text-white'
                : 'text-white/75 hover:bg-[#11422D] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </span>

            <span className="flex items-center gap-1.5">
              {isHomeowner &&
                (item.id === 'materials' || item.id === 'labor') && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white/80">
                    Oversight
                  </span>
                )}
              {item.id === 'blueprint' && totalZones > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#10B981]/20 text-[#34D399]'
                  }`}
                >
                  {totalZones}
                </span>
              )}
              {item.id === 'materials' && cementMismatch.isMismatch && (
                <span className="rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-bold text-white">
                  Alert
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F7FAF8] text-[#0A2E1F]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col justify-between border-r border-[#11422D] bg-[#0A2E1F] p-5 text-white lg:flex">
        <div>
          <Link to="/" className="inline-block">
            <BrandLogo variant="light" />
          </Link>
          <div className="mt-8">{renderSidebarNav()}</div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#11422D]/70 p-4 text-xs">
          <p className="font-semibold text-white">NirmaanAI OS • Full Suite</p>
          <p className="mt-1 leading-relaxed text-white/70">
            AI Blueprint, Live Camera Verification, Material Theft Guard,
            Labor Khata &amp; Voice-to-DPR active.
          </p>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace Menu"
        >
          <div
            className="fixed inset-0 bg-[#061C13]/60"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col justify-between bg-[#0A2E1F] p-5 text-white">
            <div>
              <div className="flex items-center justify-between">
                <BrandLogo variant="light" />
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="rounded-lg p-1.5 text-white/75 hover:bg-[#11422D] cursor-pointer"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-8">{renderSidebarNav()}</div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="no-print flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE6] bg-white px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-lg border border-[#E2EBE6] p-2 text-[#0A2E1F] lg:hidden cursor-pointer"
              aria-label="Open workspace menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F] sm:text-lg">
                {currentSection.label}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Homeowner vs Contractor Role Switcher */}
            <div
              className="inline-flex rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-1"
              role="group"
              aria-label="Workspace Role View"
            >
              <button
                type="button"
                onClick={() => handleRoleChange('homeowner')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  isHomeowner
                    ? 'bg-[#0A2E1F] text-white shadow-xs'
                    : 'text-[#0A2E1F]/70 hover:text-[#0A2E1F]'
                }`}
              >
                Homeowner View (B2C)
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('contractor')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  !isHomeowner
                    ? 'bg-[#0A2E1F] text-white shadow-xs'
                    : 'text-[#0A2E1F]/70 hover:text-[#0A2E1F]'
                }`}
              >
                Contractor View (B2B)
              </button>
            </div>

            {!isHomeowner && (
              <span className="hidden items-center gap-1 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#059669] xl:inline-flex">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified Transparent Contractor
              </span>
            )}

            {demoSession?.active && isHomeowner && (
              <span className="hidden items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#059669] xl:inline-flex">
                <Sparkles className="h-3.5 w-3.5" />
                Demo: {demoSession.planName}
              </span>
            )}

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2EBE6] bg-white px-3.5 py-2 text-xs font-semibold text-[#0A2E1F] transition-colors hover:bg-[#F7FAF8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'blueprint' ? (
            <BlueprintStudio
              projectState={blueprintState}
              onUpdateProjectState={handleUpdateBlueprintState}
            />
          ) : activeTab === 'materials' ? (
            <MaterialStockPanel
              materialState={materialState}
              zones={zones}
              shopOrdersState={shopOrdersState}
              onUpdateMaterialState={handleUpdateMaterialState}
              onUpdateShopOrdersState={handleUpdateShopOrdersState}
              onVerifyOrderDelivery={handleVerifyOrderDelivery}
            />
          ) : activeTab === 'labor' ? (
            <LaborPayrollPanel
              laborState={laborState}
              onUpdateLaborState={handleUpdateLaborState}
            />
          ) : activeTab === 'reports' ? (
            <DailyReportsPanel
              zones={zones}
              materialState={materialState}
              laborState={laborState}
              dprHistory={dprHistory}
              onSaveDpr={handleSaveDpr}
            />
          ) : (
            <div className="mx-auto max-w-5xl space-y-6">
              {/* Live Overview Metrics across Phases 2–5 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#E2EBE6] bg-[#0A2E1F] p-5 text-white arch-shadow">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                    Blueprint Completion
                  </p>
                  <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#10B981]">
                    {overallCompletion}%
                  </p>
                  <p className="mt-1 text-xs text-white/70">
                    {totalZones > 0
                      ? `Across ${totalZones} mapped zones`
                      : 'No blueprint zones mapped yet'}
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-5 arch-shadow ${
                    totalAlerts > 0
                      ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
                      : 'border-[#E2EBE6] bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                    Active Mismatch Alerts
                  </p>
                  <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#EF4444]">
                    {totalAlerts}
                  </p>
                  <p className="mt-1 text-xs text-[#0A2E1F]/70">
                    {delayedZones} Visual •{' '}
                    {cementMismatch.isMismatch ? '1 Material Theft' : '0 Theft'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 arch-shadow">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
                    Cement Stock Remaining
                  </p>
                  <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F]">
                    {cementRemaining}{' '}
                    <span className="text-base font-bold">Bags</span>
                  </p>
                  <p
                    className={`mt-1 text-xs font-semibold ${
                      isCementLow ? 'text-[#B45309]' : 'text-[#059669]'
                    }`}
                  >
                    {isCementLow ? 'Low Stock Alert' : 'Healthy Site Stock'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 arch-shadow">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0A2E1F]/60">
                    Labor &amp; Wage Burn
                  </p>
                  <p className="mt-2 font-[Plus_Jakarta_Sans] text-3xl font-extrabold text-[#0A2E1F]">
                    ₹{todayWageBurn.toLocaleString('en-IN')}
                  </p>
                  <p className="mt-1 text-xs text-[#0A2E1F]/65">
                    {totalWorkers} workers present today
                  </p>
                </div>
              </div>

              {cementMismatch.isMismatch && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#991B1B]">
                    <ShieldAlert className="h-5 w-5 shrink-0 text-[#EF4444]" />
                    <span>
                      Material Leakage / Theft Mismatch Detected:{' '}
                      {cementMismatch.loggedBags} cement bags logged vs. ~
                      {cementMismatch.expectedMin}–{cementMismatch.expectedMax}{' '}
                      expected.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('materials')}
                    className="rounded-xl bg-[#EF4444] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#DC2626] cursor-pointer"
                  >
                    Inspect Material Stock
                  </button>
                </div>
              )}

              {/* Role-Adaptive Command Center Banner */}
              <div className="rounded-2xl border border-[#E2EBE6] bg-white p-6 sm:p-8 arch-shadow">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="inline-block rounded-full bg-[#10B981]/15 px-3 py-1 text-xs font-semibold text-[#059669]">
                      {isHomeowner
                        ? 'Homeowner Peace-of-Mind Mode'
                        : 'Contractor Site Operations Mode'}
                    </span>
                    <h2 className="mt-2.5 font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0A2E1F]">
                      {isHomeowner
                        ? 'Verify Room Progress, Stop Leakage & Read Daily DPRs'
                        : 'Fast Site Logging, Crew Attendance & Client Transparency'}
                    </h2>
                    <p className="mt-1 text-sm text-[#0A2E1F]/70">
                      {isHomeowner
                        ? 'Inspect GPS-locked AI Blueprint rooms, watch room time-lapses, audit material alerts, and share WhatsApp DPRs.'
                        : 'Capture live room photos, stamp morning group attendance, update dihadi & thekedar khata, and send 15-sec voice DPRs.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {isHomeowner ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveTab('blueprint')}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                        >
                          <span>Inspect AI Blueprint</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('reports')}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
                        >
                          <span>Daily Reports (DPR)</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveTab('labor')}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                        >
                          <span>Crew Attendance &amp; Khata</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('materials')}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
                        >
                          <span>Log Challan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('reports')}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
                        >
                          <span>Voice DPR</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {totalZones > 0 && (
                  <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E2EBE6] pt-6 sm:grid-cols-2 lg:grid-cols-3">
                    {zones.map((zone) => (
                      <div
                        key={zone.id}
                        className="flex items-center justify-between rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-3"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
                            {zone.name}
                          </p>
                          <p className="truncate text-xs text-[#0A2E1F]/65">
                            {zone.stage}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${
                            zone.status === 'completed'
                              ? 'bg-[#10B981]'
                              : zone.status === 'in-progress'
                                ? 'bg-[#F59E0B]'
                                : zone.status === 'delayed'
                                  ? 'bg-[#EF4444]'
                                  : 'bg-[#64748B]'
                          }`}
                        >
                          {zone.progress}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
