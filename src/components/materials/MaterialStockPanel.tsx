import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  MinusCircle,
  PackageCheck,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  BlueprintZone,
  ChallanLogEntry,
  computeCementMismatch,
  MaterialId,
  MaterialItem,
  MaterialOrderEntry,
  MaterialStockState,
  SiteShopOrdersState,
} from '../../utils/demoStorage';
import { NearbyShopsSection } from './NearbyShopsSection';
import {
  validateBlueprintFile,
  validatePositiveNumber,
  validateSafeLabel,
} from '../../utils/validation';

interface MaterialStockPanelProps {
  materialState: MaterialStockState;
  zones: BlueprintZone[];
  shopOrdersState: SiteShopOrdersState;
  onUpdateMaterialState: (next: MaterialStockState) => void;
  onUpdateShopOrdersState: (next: SiteShopOrdersState) => void;
  onVerifyOrderDelivery: (order: MaterialOrderEntry) => void;
}

function formatIstTime(date: Date): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

export const MaterialStockPanel: React.FC<MaterialStockPanelProps> = ({
  materialState,
  zones,
  shopOrdersState,
  onUpdateMaterialState,
  onUpdateShopOrdersState,
  onVerifyOrderDelivery,
}) => {
  // Delivery / Challan Modal state
  const [deliveryMaterial, setDeliveryMaterial] = useState<MaterialItem | null>(
    null,
  );
  const [supplierName, setSupplierName] = useState('');
  const [deliveryQty, setDeliveryQty] = useState('');
  const [challanPreviewUrl, setChallanPreviewUrl] = useState<string | null>(
    null,
  );
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const challanInputRef = useRef<HTMLInputElement | null>(null);

  // Daily Usage Modal state
  const [usageMaterial, setUsageMaterial] = useState<MaterialItem | null>(null);
  const [usageQty, setUsageQty] = useState('');
  const [usageError, setUsageError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (challanPreviewUrl) {
        URL.revokeObjectURL(challanPreviewUrl);
      }
    };
  }, [challanPreviewUrl]);

  const cementItem = materialState.items.find((i) => i.id === 'cement');
  const cementUsedToday = cementItem?.usedToday ?? 0;
  const mismatch = computeCementMismatch(cementUsedToday, zones);

  const getRemaining = (item: MaterialItem) =>
    item.openingStock + item.receivedToday - item.usedToday;

  const handleSimulateTheftMismatch = () => {
    const nextItems = materialState.items.map((item) => {
      if (item.id !== 'cement') return item;
      const available = item.openingStock + item.receivedToday;
      const simulatedUsed = Math.min(available, Math.max(35, mismatch.expectedMax + 20));
      return { ...item, usedToday: simulatedUsed };
    });

    onUpdateMaterialState({
      ...materialState,
      items: nextItems,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleResetCementUsage = () => {
    const nextItems = materialState.items.map((item) =>
      item.id === 'cement' ? { ...item, usedToday: 10 } : item,
    );
    onUpdateMaterialState({
      ...materialState,
      items: nextItems,
      updatedAt: new Date().toISOString(),
    });
  };

  const closeDeliveryModal = () => {
    if (challanPreviewUrl) {
      URL.revokeObjectURL(challanPreviewUrl);
      setChallanPreviewUrl(null);
    }
    setDeliveryMaterial(null);
    setSupplierName('');
    setDeliveryQty('');
    setDeliveryError(null);
  };

  const handleChallanFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const err = validateBlueprintFile(file);
    if (err) {
      setDeliveryError(err);
      return;
    }

    setDeliveryError(null);
    if (challanPreviewUrl) {
      URL.revokeObjectURL(challanPreviewUrl);
    }
    setChallanPreviewUrl(URL.createObjectURL(file));
  };

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryMaterial) return;

    const supplierErr = validateSafeLabel(supplierName, 'Supplier Name', 60);
    if (supplierErr) {
      setDeliveryError(supplierErr);
      return;
    }

    const parsedQty = Number(deliveryQty);
    const qtyErr = validatePositiveNumber(parsedQty, 'Quantity', 1, 50000);
    if (qtyErr) {
      setDeliveryError(qtyErr);
      return;
    }

    const nextItems = materialState.items.map((item) =>
      item.id === deliveryMaterial.id
        ? { ...item, receivedToday: item.receivedToday + Math.round(parsedQty) }
        : item,
    );

    const newChallan: ChallanLogEntry = {
      id: `ch-${Date.now()}`,
      materialId: deliveryMaterial.id as MaterialId,
      materialName: deliveryMaterial.name,
      supplierName: supplierName.trim(),
      quantity: Math.round(parsedQty),
      unit: deliveryMaterial.unit,
      loggedAtIst: formatIstTime(new Date()),
      hasChallanPhoto: Boolean(challanPreviewUrl),
    };

    onUpdateMaterialState({
      items: nextItems,
      challans: [newChallan, ...materialState.challans].slice(0, 30),
      updatedAt: new Date().toISOString(),
    });

    closeDeliveryModal();
  };

  const handleUsageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usageMaterial) return;

    const parsedQty = Number(usageQty);
    const remaining = getRemaining(usageMaterial);
    const qtyErr = validatePositiveNumber(
      parsedQty,
      'Usage Quantity',
      1,
      Math.max(1, remaining),
    );
    if (qtyErr) {
      setUsageError(
        remaining === 0
          ? 'No remaining stock available to deduct.'
          : qtyErr,
      );
      return;
    }

    const nextItems = materialState.items.map((item) =>
      item.id === usageMaterial.id
        ? { ...item, usedToday: item.usedToday + Math.round(parsedQty) }
        : item,
    );

    onUpdateMaterialState({
      ...materialState,
      items: nextItems,
      updatedAt: new Date().toISOString(),
    });

    setUsageMaterial(null);
    setUsageQty('');
    setUsageError(null);
  };

  return (
    <div className="space-y-6">
      {/* AI Material Theft / Leakage Mismatch Engine Banner */}
      <div
        className={`rounded-2xl border p-5 arch-shadow ${
          mismatch.isMismatch
            ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
            : 'border-[#10B981]/30 bg-white'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                mismatch.isMismatch
                  ? 'bg-[#EF4444] text-white'
                  : 'bg-[#10B981]/15 text-[#059669]'
              }`}
            >
              {mismatch.isMismatch ? (
                <ShieldAlert className="h-5 w-5" />
              ) : (
                <PackageCheck className="h-5 w-5" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={`font-[Plus_Jakarta_Sans] text-base font-bold ${
                    mismatch.isMismatch ? 'text-[#DC2626]' : 'text-[#0A2E1F]'
                  }`}
                >
                  {mismatch.isMismatch
                    ? 'Material Leakage / Theft Mismatch Detected'
                    : 'AI Cement & Stock Guard Active'}
                </h2>
                <span className="rounded-full bg-[#0A2E1F]/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2E1F]">
                  {mismatch.activeZoneCount > 0
                    ? `Synced with ${mismatch.activeZoneCount} Blueprint Zones`
                    : 'Baseline 1-Room Norm'}
                </span>
              </div>

              <p
                className={`mt-1 text-sm ${
                  mismatch.isMismatch
                    ? 'font-medium text-[#991B1B]'
                    : 'text-[#0A2E1F]/75'
                }`}
              >
                {mismatch.isMismatch
                  ? `Material Leakage / Theft Mismatch Detected: ${mismatch.loggedBags} bags logged vs. ~${mismatch.expectedMin}–${mismatch.expectedMax} bags expected for current blueprint progress.`
                  : `Today's cement usage (${mismatch.loggedBags} bags) is within the expected ~${mismatch.expectedMin}–${mismatch.expectedMax} bags norm for active blueprint stages.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {mismatch.isMismatch ? (
              <button
                type="button"
                onClick={handleResetCementUsage}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0A2E1F]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Today&apos;s Usage</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSimulateTheftMismatch}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#DC2626] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Simulate Theft Mismatch (Investor Demo)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Inventory Ledger */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EBE6] pb-4">
          <div>
            <h3 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
              Live Site Inventory Ledger
            </h3>
            <p className="text-xs text-[#0A2E1F]/65">
              Track gate challan deliveries and daily site consumption across 5
              core materials.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2EBE6] text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                <th className="py-3 pr-4">Material</th>
                <th className="py-3 px-3">Opening</th>
                <th className="py-3 px-3">Received</th>
                <th className="py-3 px-3">Used Today</th>
                <th className="py-3 px-3">Remaining</th>
                <th className="py-3 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE6]">
              {materialState.items.map((item) => {
                const remaining = getRemaining(item);
                const isLow = remaining < item.lowStockThreshold;
                const isCementMismatch =
                  item.id === 'cement' && mismatch.isMismatch;

                return (
                  <tr key={item.id} className="hover:bg-[#F7FAF8]/70">
                    <td className="py-3.5 pr-4">
                      <p className="font-[Plus_Jakarta_Sans] font-bold text-[#0A2E1F]">
                        {item.name}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {isLow && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
                            <AlertTriangle className="h-3 w-3" />
                            Low Stock (&lt; {item.lowStockThreshold})
                          </span>
                        )}
                        {isCementMismatch && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444]/15 px-2 py-0.5 text-[10px] font-bold text-[#DC2626]">
                            <ShieldAlert className="h-3 w-3" />
                            Usage Anomaly
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#0A2E1F]/75">
                      {item.openingStock.toLocaleString('en-IN')} {item.unit}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#059669]">
                      +{item.receivedToday.toLocaleString('en-IN')} {item.unit}
                    </td>
                    <td
                      className={`py-3.5 px-3 font-semibold ${
                        isCementMismatch ? 'text-[#DC2626]' : 'text-[#0A2E1F]'
                      }`}
                    >
                      -{item.usedToday.toLocaleString('en-IN')} {item.unit}
                    </td>
                    <td className="py-3.5 px-3 font-[Plus_Jakarta_Sans] font-extrabold text-[#0A2E1F]">
                      {remaining.toLocaleString('en-IN')} {item.unit}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDeliveryMaterial(item);
                            setDeliveryError(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1.5 text-xs font-semibold text-[#059669] hover:bg-[#10B981]/20 cursor-pointer"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          <span>Log Delivery (Challan)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUsageMaterial(item);
                            setUsageQty('');
                            setUsageError(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2EBE6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
                        >
                          <MinusCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
                          <span>Log Daily Usage</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Challan Deliveries */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
        <h3 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
          Verified Gate Challan Log
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {materialState.challans.map((ch) => (
            <div
              key={ch.id}
              className="rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
                  +{ch.quantity.toLocaleString('en-IN')} {ch.unit}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    ch.hasChallanPhoto
                      ? 'bg-[#10B981]/15 text-[#059669]'
                      : 'bg-[#0A2E1F]/10 text-[#0A2E1F]/70'
                  }`}
                >
                  {ch.hasChallanPhoto ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      Challan Photo
                    </>
                  ) : (
                    'Manual Entry'
                  )}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#0A2E1F]/80">
                {ch.materialName}
              </p>
              <p className="mt-0.5 text-xs text-[#0A2E1F]/65">
                Supplier: {ch.supplierName}
              </p>
              <p className="mt-2 text-[11px] text-[#0A2E1F]/50">
                {ch.loggedAtIst}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Nearby Material Shops & Online Ordering */}
      <NearbyShopsSection
        shopOrdersState={shopOrdersState}
        onUpdateShopOrdersState={onUpdateShopOrdersState}
        onVerifyOrderDelivery={onVerifyOrderDelivery}
      />

      {/* Log Delivery (Challan) Modal */}
      {deliveryMaterial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Log Delivery for ${deliveryMaterial.name}`}
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2EBE6] bg-white p-6 arch-shadow-lg">
            <div className="flex items-center justify-between border-b border-[#E2EBE6] pb-3.5">
              <h3 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                Log Delivery: {deliveryMaterial.name}
              </h3>
              <button
                type="button"
                onClick={closeDeliveryModal}
                className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                aria-label="Close delivery modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleDeliverySubmit}
              noValidate
              className="mt-4 space-y-4"
            >
              {deliveryError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{deliveryError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="challan-supplier"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Supplier Name
                </label>
                <input
                  id="challan-supplier"
                  type="text"
                  maxLength={60}
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="e.g. Shree Balaji Traders"
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="challan-qty"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Quantity Received ({deliveryMaterial.unit})
                </label>
                <input
                  id="challan-qty"
                  type="number"
                  min={1}
                  max={50000}
                  value={deliveryQty}
                  onChange={(e) => setDeliveryQty(e.target.value)}
                  placeholder="e.g. 50"
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  required
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0A2E1F]">
                  Paper Challan Photo (JPG, PNG, WEBP ≤ 5 MB)
                </span>
                <input
                  ref={challanInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleChallanFileChange}
                  className="hidden"
                />
                <div className="mt-1.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => challanInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3.5 py-2 text-xs font-semibold text-[#0A2E1F] hover:bg-white cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>
                      {challanPreviewUrl ? 'Replace Photo' : 'Upload Challan'}
                    </span>
                  </button>
                  {challanPreviewUrl && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                      <FileImage className="h-4 w-4" />
                      Attached
                    </span>
                  )}
                </div>
                {challanPreviewUrl && (
                  <img
                    src={challanPreviewUrl}
                    alt="Uploaded paper challan preview"
                    className="mt-3 max-h-32 w-full rounded-xl border border-[#E2EBE6] object-contain bg-[#F7FAF8]"
                  />
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeDeliveryModal}
                  className="flex-1 rounded-xl border border-[#E2EBE6] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                >
                  Save Challan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Daily Usage Modal */}
      {usageMaterial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Log Daily Usage for ${usageMaterial.name}`}
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E2EBE6] bg-white p-6 arch-shadow-lg">
            <div className="flex items-center justify-between border-b border-[#E2EBE6] pb-3.5">
              <h3 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                Log Daily Usage
              </h3>
              <button
                type="button"
                onClick={() => setUsageMaterial(null)}
                className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                aria-label="Close usage modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleUsageSubmit}
              noValidate
              className="mt-4 space-y-4"
            >
              <p className="text-xs text-[#0A2E1F]/70">
                Material:{' '}
                <strong className="text-[#0A2E1F]">{usageMaterial.name}</strong>{' '}
                (Remaining: {getRemaining(usageMaterial).toLocaleString('en-IN')}{' '}
                {usageMaterial.unit})
              </p>

              {usageError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{usageError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="usage-qty"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Quantity Used Today ({usageMaterial.unit})
                </label>
                <input
                  id="usage-qty"
                  type="number"
                  min={1}
                  max={Math.max(1, getRemaining(usageMaterial))}
                  value={usageQty}
                  onChange={(e) => setUsageQty(e.target.value)}
                  placeholder="e.g. 5"
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  autoFocus
                  required
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setUsageMaterial(null)}
                  className="flex-1 rounded-xl border border-[#E2EBE6] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#0A2E1F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#11422D] cursor-pointer"
                >
                  Deduct Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
