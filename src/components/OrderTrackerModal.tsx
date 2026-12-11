import React, { useEffect, useState } from 'react';
import {
  X,
  PackageSearch,
  CheckCircle2,
  Truck,
  MapPin,
  Clock,
  RefreshCw,
  Gift,
  Printer,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';

const TRACKING_STEPS = [
  'Order Confirmed',
  'Packed at Artisan Hub',
  'Dispatched via Courier',
  'Out for Delivery',
  'Delivered',
];

export const OrderTrackerModal: React.FC = () => {
  const {
    isTrackerOpen,
    setIsTrackerOpen,
    orders,
    trackedOrderId,
    setTrackedOrderId,
    advanceOrderStatus,
    currency,
  } = useStore();

  const [queryId, setQueryId] = useState(trackedOrderId || 'KHS-1042');

  useEffect(() => {
    if (trackedOrderId) {
      setQueryId(trackedOrderId);
    }
  }, [trackedOrderId, isTrackerOpen]);

  if (!isTrackerOpen) return null;

  const lookupId = (trackedOrderId || queryId).trim().toUpperCase();
  const activeOrder = orders.find((o) => o.orderId.toUpperCase() === lookupId) || null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackedOrderId(queryId.trim().toUpperCase());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
      onClick={() => setIsTrackerOpen(false)}
    >
      <div
        className="bg-[#FAF8F3] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E7E0D0] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-white border-b border-[#E7E0D0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PackageSearch className="w-5 h-5 text-[#0B5D3B]" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
              Track Your Pakistani Parcel
            </h2>
          </div>
          <button
            onClick={() => setIsTrackerOpen(false)}
            className="p-2 rounded-full hover:bg-[#EFEAE0] cursor-pointer"
            aria-label="Close tracker"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Search Order ID */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID (e.g. KHS-1042)"
              className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm font-semibold uppercase outline-none focus:border-[#0B5D3B]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold cursor-pointer"
            >
              Track
            </button>
          </form>

          {/* Quick Order Pills */}
          {orders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#6B736C] font-semibold">Recent Orders:</span>
              {orders.map((o) => (
                <button
                  key={o.orderId}
                  onClick={() => {
                    setQueryId(o.orderId);
                    setTrackedOrderId(o.orderId);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    activeOrder?.orderId === o.orderId
                      ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                      : 'bg-white text-[#141A16] border-[#DED6C4]'
                  }`}
                >
                  {o.orderId} ({o.city})
                </button>
              ))}
            </div>
          )}

          {!activeOrder ? (
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-8 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-[#C8922A] mx-auto" />
              <p className="font-bold text-base text-[#141A16]">
                No parcel found for “{lookupId || '—'}”
              </p>
              <p className="text-xs text-[#6B736C]">
                Check your Order ID or select one of your recent orders above (demo: KHS-1042).
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F2EDE2]">
                <div>
                  <span className="text-xs font-bold text-[#0B5D3B] uppercase">
                    {activeOrder.courier}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#141A16]">
                    Order #{activeOrder.orderId}
                  </h3>
                  <p className="text-xs text-[#6B736C] font-mono">
                    AWB: {activeOrder.trackingNumber}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0B5D3B]/10 text-[#0B5D3B] text-xs font-bold">
                    <Truck className="w-3.5 h-3.5" />
                    {TRACKING_STEPS[activeOrder.statusStep]}
                  </span>
                  <p className="text-xs font-bold text-[#141A16] mt-1">
                    {formatPrice(activeOrder.totalPKR, currency)}
                  </p>
                </div>
              </div>

              {/* 5-step Timeline */}
              <div className="space-y-3">
                {TRACKING_STEPS.map((label, idx) => {
                  const done = idx <= activeOrder.statusStep;
                  const current = idx === activeOrder.statusStep;
                  return (
                    <div key={label} className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          done
                            ? 'bg-[#0B5D3B] text-white'
                            : 'bg-[#F2EFE7] text-[#8E958F]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="flex-1 flex items-center justify-between">
                        <span
                          className={`text-sm ${
                            current
                              ? 'font-extrabold text-[#0B5D3B]'
                              : done
                              ? 'font-semibold text-[#141A16]'
                              : 'text-[#8E958F]'
                          }`}
                        >
                          {label}
                        </span>
                        {current && (
                          <span className="text-[11px] font-bold text-[#C8922A]">
                            Latest Update
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Controls: Demo courier scan + print */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F2EDE2]">
                {activeOrder.statusStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => advanceOrderStatus(activeOrder.orderId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B5D3B]/10 hover:bg-[#0B5D3B] text-[#0B5D3B] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Simulate Next Courier Scan
                  </button>
                ) : (
                  <span className="text-xs font-bold text-[#0B5D3B]">
                    ✓ Parcel delivered and signed
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] text-xs font-semibold text-[#141A16] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Receipt
                </button>
              </div>

              {/* Gift Wrap Note if present */}
              {activeOrder.giftWrap && (
                <div className="rounded-xl bg-[#C8922A]/10 border border-[#C8922A]/25 p-3 flex items-start gap-2.5 text-xs">
                  <Gift className="w-4 h-4 text-[#9C6C15] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#141A16]">Khaas Heritage Gift Box Included</p>
                    {activeOrder.giftMessage && (
                      <p className="text-[#4B544E] italic mt-0.5">“{activeOrder.giftMessage}”</p>
                    )}
                  </div>
                </div>
              )}

              {/* Shipping Info & Items */}
              <div className="pt-4 border-t border-[#F2EDE2] space-y-3">
                <div className="flex items-start gap-2 text-xs text-[#4B544E]">
                  <MapPin className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
                  <span>
                    <strong>{activeOrder.customerName}</strong> ({activeOrder.phone}) —{' '}
                    {activeOrder.address}, {activeOrder.city}, {activeOrder.province}
                  </span>
                </div>

                <div className="space-y-2">
                  {activeOrder.items.map((item, i) => (
                    <div
                      key={`${item.productId}-${i}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF8F3]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-11 h-11 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#141A16] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#6B736C]">
                          {item.size} • {item.color} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#141A16]">
                        {formatPrice(item.pricePKR * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
