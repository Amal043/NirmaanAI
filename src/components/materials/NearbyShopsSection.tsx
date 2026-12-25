import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  PackageCheck,
  ShieldAlert,
  ShoppingBag,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  DeliveryArrangement,
  MaterialId,
  MaterialOrderEntry,
  NEARBY_SHOPS_CATALOG,
  NearbyShop,
  SiteShopOrdersState,
} from '../../utils/demoStorage';
import {
  validateAddress,
  validatePositiveNumber,
  validateSafeLabel,
} from '../../utils/validation';

interface NearbyShopsSectionProps {
  shopOrdersState: SiteShopOrdersState;
  onUpdateShopOrdersState: (next: SiteShopOrdersState) => void;
  onVerifyOrderDelivery: (order: MaterialOrderEntry) => void;
}

const FILTER_TABS: Array<{ id: 'all' | MaterialId; label: string }> = [
  { id: 'all', label: 'All Materials' },
  { id: 'cement', label: 'Cement' },
  { id: 'steel', label: 'TMT Steel' },
  { id: 'sand', label: 'Sand' },
  { id: 'bricks', label: 'Bricks' },
  { id: 'tiles', label: 'Tiles' },
];

function formatIstStamp(date: Date): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

export const NearbyShopsSection: React.FC<NearbyShopsSectionProps> = ({
  shopOrdersState,
  onUpdateShopOrdersState,
  onVerifyOrderDelivery,
}) => {
  const [locationInput, setLocationInput] = useState(
    shopOrdersState.sitePinOrLocation,
  );
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationSavedToast, setLocationSavedToast] = useState(false);

  const [activeCategory, setActiveCategory] = useState<'all' | MaterialId>(
    'all',
  );

  // Order Modal State
  const [selectedShop, setSelectedShop] = useState<NearbyShop | null>(null);
  const [orderQty, setOrderQty] = useState('25');
  const [deliveryAddress, setDeliveryAddress] = useState(
    shopOrdersState.defaultAddress,
  );
  const [deliveryArrangement, setDeliveryArrangement] =
    useState<DeliveryArrangement>('shop-arranged');
  const [orderError, setOrderError] = useState<string | null>(null);

  const filteredShops =
    activeCategory === 'all'
      ? NEARBY_SHOPS_CATALOG
      : NEARBY_SHOPS_CATALOG.filter((s) => s.materialId === activeCategory);

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateSafeLabel(locationInput, 'Site Location / PIN', 80);
    if (err) {
      setLocationError(err);
      return;
    }
    setLocationError(null);
    onUpdateShopOrdersState({
      ...shopOrdersState,
      sitePinOrLocation: locationInput.trim(),
      updatedAt: new Date().toISOString(),
    });
    setLocationSavedToast(true);
    window.setTimeout(() => setLocationSavedToast(false), 2000);
  };

  const openOrderModal = (shop: NearbyShop) => {
    setSelectedShop(shop);
    setOrderQty(shop.materialId === 'bricks' ? '1000' : '25');
    setDeliveryAddress(shopOrdersState.defaultAddress);
    setDeliveryArrangement(
      shop.supportsShopDelivery ? 'shop-arranged' : 'owner-arranged',
    );
    setOrderError(null);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShop) return;

    const parsedQty = Number(orderQty);
    const qtyErr = validatePositiveNumber(parsedQty, 'Order Quantity', 1, 50000);
    if (qtyErr) {
      setOrderError(qtyErr);
      return;
    }

    const addrErr = validateAddress(deliveryAddress);
    if (addrErr) {
      setOrderError(addrErr);
      return;
    }

    const cleanQty = Math.round(parsedQty);
    const newOrder: MaterialOrderEntry = {
      id: `ord-${Date.now()}`,
      shopId: selectedShop.id,
      shopName: selectedShop.name,
      materialId: selectedShop.materialId,
      materialName: selectedShop.materialName,
      quantity: cleanQty,
      unit: selectedShop.unit,
      totalEstimateInr: cleanQty * selectedShop.priceInr,
      deliveryAddress: deliveryAddress.trim(),
      deliveryArrangement,
      status: 'pending-verification',
      orderedAtIst: formatIstStamp(new Date()),
    };

    onUpdateShopOrdersState({
      ...shopOrdersState,
      defaultAddress: deliveryAddress.trim(),
      orders: [newOrder, ...shopOrdersState.orders].slice(0, 30),
      updatedAt: new Date().toISOString(),
    });

    setSelectedShop(null);
  };

  return (
    <div className="space-y-6">
      {/* Nearby Verified Material Shops */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2EBE6] pb-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                <Store className="h-3.5 w-3.5" />
                Nearby Verified Dealers
              </span>
              <span className="rounded-full bg-[#0A2E1F]/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2E1F]">
                Shop or Owner-Arranged Delivery • Fleet Coming Soon
              </span>
            </div>
            <h3 className="mt-2 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
              Order Cement, Steel &amp; Site Materials Near Your Plot
            </h3>
            <p className="text-xs text-[#0A2E1F]/65">
              Compare nearby dealer rates, place an online order with your site
              address, and verify delivery on-site before updating stock.
            </p>
          </div>

          <form
            onSubmit={handleSaveLocation}
            className="flex flex-wrap items-center gap-2"
          >
            <div className="flex items-center gap-1.5 rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-3 py-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#10B981]" />
              <input
                type="text"
                maxLength={80}
                aria-label="Site PIN code or location"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="Enter PIN or Locality"
                className="w-48 bg-transparent text-xs font-semibold text-[#0A2E1F] outline-none sm:w-56"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#0A2E1F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#11422D] cursor-pointer"
            >
              {locationSavedToast ? 'Updated!' : 'Set Location'}
            </button>
          </form>
        </div>

        {locationError && (
          <p className="mt-2 text-xs font-medium text-[#DC2626]">
            {locationError}
          </p>
        )}

        {/* Material Category Filter */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-[#0A2E1F] text-white'
                  : 'border border-[#E2EBE6] bg-[#F7FAF8] text-[#0A2E1F]/75 hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Shop Cards */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredShops.map((shop) => (
            <div
              key={shop.id}
              className="flex flex-col justify-between rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] p-4 transition-shadow hover:bg-white hover:arch-shadow"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
                      {shop.name}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#0A2E1F]/65">
                      {shop.area} • {shop.distanceKm} km away
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#0A2E1F] border border-[#E2EBE6]">
                    <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                    {shop.rating}
                  </span>
                </div>

                <div className="mt-3 rounded-lg border border-[#E2EBE6] bg-white p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0A2E1F]/55">
                    {shop.materialName}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#0A2E1F]">
                    {shop.brandLabel}
                  </p>
                  <p className="mt-1.5 font-[Plus_Jakarta_Sans] text-lg font-extrabold text-[#059669]">
                    ₹{shop.priceInr.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-medium text-[#0A2E1F]/65">
                      / {shop.unit}
                    </span>
                  </p>
                </div>

                <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-[#0A2E1F]/70">
                  <Truck className="h-3.5 w-3.5 text-[#10B981]" />
                  {shop.supportsShopDelivery
                    ? 'Shop-arranged or Owner-arranged delivery'
                    : 'Owner-arranged pickup / tempo only'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openOrderModal(shop)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Order Online</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Owner-Verified Delivery Orders */}
      {shopOrdersState.orders.length > 0 && (
        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 sm:p-6 arch-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EBE6] pb-3.5">
            <div>
              <h3 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
                Site Material Orders &amp; Owner Verification
              </h3>
              <p className="text-xs text-[#0A2E1F]/65">
                Click &quot;Verify Delivery on Site&quot; once the material
                reaches your plot to update your inventory ledger automatically.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {shopOrdersState.orders.map((order) => {
              const isVerified = order.status === 'verified';
              return (
                <div
                  key={order.id}
                  className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                    isVerified
                      ? 'border-[#10B981]/35 bg-[#10B981]/5'
                      : 'border-[#F59E0B]/40 bg-[#F59E0B]/5'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0A2E1F]">
                        {order.quantity.toLocaleString('en-IN')} {order.unit} •{' '}
                        {order.materialName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isVerified
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#F59E0B] text-white'
                        }`}
                      >
                        {isVerified
                          ? 'Owner Verified & Added to Stock'
                          : 'Awaiting Site Verification'}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#0A2E1F]/75">
                      Shop: {order.shopName} • Est. ₹
                      {order.totalEstimateInr.toLocaleString('en-IN')} •{' '}
                      {order.deliveryArrangement === 'shop-arranged'
                        ? 'Delivery by Shop Owner'
                        : 'Delivery by House Owner'}
                    </p>
                    <p className="text-[11px] text-[#0A2E1F]/65">
                      Deliver to: {order.deliveryAddress}
                    </p>
                    <p className="text-[11px] text-[#0A2E1F]/55">
                      Ordered: {order.orderedAtIst}
                      {order.verifiedAtIst
                        ? ` • Verified: ${order.verifiedAtIst}`
                        : ''}
                    </p>
                  </div>

                  {isVerified ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#059669] border border-[#10B981]/30">
                      <CheckCircle2 className="h-4 w-4" />
                      Delivery Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onVerifyOrderDelivery(order)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#059669] cursor-pointer"
                    >
                      <PackageCheck className="h-4 w-4" />
                      <span>Verify Delivery on Site</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Online Modal */}
      {selectedShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Order from ${selectedShop.name}`}
        >
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E2EBE6] bg-white p-6 arch-shadow-lg">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2EBE6] pb-3.5">
              <div>
                <h3 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
                  Order from {selectedShop.name}
                </h3>
                <p className="text-xs text-[#0A2E1F]/65">
                  {selectedShop.materialName} ({selectedShop.brandLabel}) • ₹
                  {selectedShop.priceInr}/{selectedShop.unit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShop(null)}
                className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 hover:bg-[#F7FAF8] cursor-pointer"
                aria-label="Close order modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handlePlaceOrder}
              noValidate
              className="mt-4 space-y-4"
            >
              {orderError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{orderError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="order-qty"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Quantity ({selectedShop.unit})
                </label>
                <input
                  id="order-qty"
                  type="number"
                  min={1}
                  max={50000}
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  required
                />
                <p className="mt-1 text-xs font-semibold text-[#059669]">
                  Estimated Material Total: ₹
                  {(
                    Math.max(0, Number(orderQty) || 0) * selectedShop.priceInr
                  ).toLocaleString('en-IN')}
                </p>
              </div>

              <div>
                <label
                  htmlFor="order-address"
                  className="block text-xs font-semibold text-[#0A2E1F]"
                >
                  Site Delivery Address
                </label>
                <textarea
                  id="order-address"
                  rows={2}
                  maxLength={140}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Plot / House No., Street, Landmark, PIN"
                  className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] px-3.5 py-2 text-sm text-[#0A2E1F] outline-none focus:border-[#10B981]"
                  required
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0A2E1F]">
                  Delivery Arrangement
                </span>
                <div className="mt-2 space-y-2">
                  <label
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs cursor-pointer ${
                      !selectedShop.supportsShopDelivery
                        ? 'opacity-50 cursor-not-allowed bg-[#F7FAF8] border-[#E2EBE6]'
                        : deliveryArrangement === 'shop-arranged'
                          ? 'border-[#10B981] bg-[#10B981]/5'
                          : 'border-[#E2EBE6] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryArrangement"
                      disabled={!selectedShop.supportsShopDelivery}
                      checked={deliveryArrangement === 'shop-arranged'}
                      onChange={() => setDeliveryArrangement('shop-arranged')}
                      className="mt-0.5 accent-[#10B981]"
                    />
                    <div>
                      <p className="font-bold text-[#0A2E1F]">
                        Arranged by Shop Owner
                      </p>
                      <p className="text-[#0A2E1F]/65">
                        Dealer dispatches tempo/tractor directly to your site
                        address.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs cursor-pointer ${
                      deliveryArrangement === 'owner-arranged'
                        ? 'border-[#10B981] bg-[#10B981]/5'
                        : 'border-[#E2EBE6] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryArrangement"
                      checked={deliveryArrangement === 'owner-arranged'}
                      onChange={() => setDeliveryArrangement('owner-arranged')}
                      className="mt-0.5 accent-[#10B981]"
                    />
                    <div>
                      <p className="font-bold text-[#0A2E1F]">
                        Self-Pickup / Arranged by House Owner
                      </p>
                      <p className="text-[#0A2E1F]/65">
                        Send your own tempo/thekedar to collect from the shop.
                      </p>
                    </div>
                  </label>

                  <div className="flex items-center justify-between rounded-xl border border-dashed border-[#E2EBE6] bg-[#F7FAF8] px-3 py-2.5 text-xs text-[#0A2E1F]/55">
                    <span>NirmaanAI Delivery Partner Fleet</span>
                    <span className="rounded-full bg-[#0A2E1F]/10 px-2 py-0.5 text-[10px] font-bold">
                      Coming Soon
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedShop(null)}
                  className="flex-1 rounded-xl border border-[#E2EBE6] bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#059669] cursor-pointer"
                >
                  Place Material Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
