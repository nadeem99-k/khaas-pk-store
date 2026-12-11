import React, { useEffect, useState } from 'react';
import {
  PackageSearch,
  CheckCircle2,
  Truck,
  MapPin,
  Clock,
  Gift,
  Printer,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import { CITY_DELIVERY_ESTIMATES } from '../data/storeData';
import { formatPrice } from '../utils/currency';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

const TRACKING_STEPS = [
  'Order Confirmed',
  'Packed at Artisan Hub',
  'Dispatched via Courier',
  'Out for Delivery',
  'Delivered',
];

export const TrackOrderPage: React.FC = () => {
  const {
    orders,
    trackedOrderId,
    setTrackedOrderId,
    currency,
  } = useStore();
  const { query } = useRouter();

  const [queryId, setQueryId] = useState(trackedOrderId || orders[0]?.orderId || '');

  useEffect(() => {
    const paramId = query.get('id');
    if (paramId) {
      const upper = paramId.trim().toUpperCase();
      setQueryId(upper);
      setTrackedOrderId(upper);
    } else if (!trackedOrderId && orders[0]?.orderId) {
      setQueryId(orders[0].orderId);
      setTrackedOrderId(orders[0].orderId);
    }
  }, [query, orders, trackedOrderId, setTrackedOrderId]);

  const lookupId = (trackedOrderId || queryId).trim().toUpperCase();
  const activeOrder = lookupId
    ? orders.find((o) => o.orderId.toUpperCase() === lookupId) || null
    : null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackedOrderId(queryId.trim().toUpperCase());
  };

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Track Order' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Track Your Pakistani Parcel (TCS & Leopards COD) | Khaas.pk"
        description="Track your Khaas.pk order with TCS Express and Leopards Courier updates across Lahore, Karachi, Islamabad, Peshawar, Multan, and 120+ Pakistani cities."
        canonicalPath="/track-order"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="mb-6">
        <div className="flex items-center gap-2.5 text-[#0B5D3B] mb-1">
          <PackageSearch className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-widest">
            Order Lookup &amp; Parcel Status
          </span>
        </div>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16]">
          Track Your Pakistani Parcel
        </h1>
        <p className="text-sm text-[#5C645E] mt-1">
          Enter your Khaas.pk Order ID to view courier assignment, dispatch steps, and your printable invoice.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E7E0D0] p-5 sm:p-7 shadow-xs space-y-6">
        {/* Search Order ID */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Enter your Order ID (e.g. KHS-XXXX)"
            aria-label="Order ID"
            className="flex-1 px-4 py-3 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm font-semibold uppercase outline-none focus:border-[#0B5D3B]"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold cursor-pointer"
          >
            Track Parcel
          </button>
        </form>

        {/* Your Placed Orders */}
        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#6B736C] font-semibold">Your Orders:</span>
            {orders.map((o) => (
              <button
                key={o.orderId}
                type="button"
                onClick={() => {
                  setQueryId(o.orderId);
                  setTrackedOrderId(o.orderId);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeOrder?.orderId === o.orderId
                    ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                    : 'bg-[#FAF8F3] text-[#141A16] border-[#DED6C4]'
                }`}
              >
                {o.orderId} ({o.city})
              </button>
            ))}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-8 sm:p-10 text-center space-y-3">
            <ShoppingBag className="w-8 h-8 text-[#0B5D3B] mx-auto" />
            <p className="font-bold text-base text-[#141A16]">
              No orders placed yet
            </p>
            <p className="text-xs sm:text-sm text-[#6B736C] max-w-md mx-auto">
              Once you complete checkout, your real Order ID, courier tracking number, and itemized receipt will appear right here.
            </p>
            <Link
              to="/shop"
              className="inline-block mt-2 px-6 py-2.5 rounded-full bg-[#0B5D3B] text-white text-xs font-bold"
            >
              Browse Shop
            </Link>
          </div>
        ) : !activeOrder ? (
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-8 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-[#C8922A] mx-auto" />
            <p className="font-bold text-base text-[#141A16]">
              No order found for “{lookupId || '—'}”
            </p>
            <p className="text-xs text-[#6B736C]">
              Check your Order ID or select one of your placed orders above.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E7E0D0]">
              <div>
                <span className="text-xs font-bold text-[#0B5D3B] uppercase">
                  {activeOrder.courier}
                </span>
                <h2 className="text-xl font-extrabold text-[#141A16]">
                  Order #{activeOrder.orderId}
                </h2>
                <p className="text-xs text-[#6B736C] font-mono">
                  AWB: {activeOrder.trackingNumber} • Placed{' '}
                  {new Date(activeOrder.createdAt).toLocaleDateString('en-PK', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0B5D3B]/10 text-[#0B5D3B] text-xs font-bold">
                  <Truck className="w-3.5 h-3.5" />
                  {TRACKING_STEPS[activeOrder.statusStep]}
                </span>
                <p className="text-sm font-bold text-[#141A16] mt-1">
                  {formatPrice(activeOrder.totalPKR, currency)} ({activeOrder.paymentMethod.toUpperCase()})
                </p>
              </div>
            </div>

            {CITY_DELIVERY_ESTIMATES[activeOrder.city] && (
              <p className="text-xs font-semibold text-[#0B5D3B] bg-[#0B5D3B]/10 px-3.5 py-2 rounded-xl">
                Estimated Transit for {activeOrder.city}: {CITY_DELIVERY_ESTIMATES[activeOrder.city]}
              </p>
            )}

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
                          : 'bg-white border border-[#DED6C4] text-[#8E958F]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="flex-1 flex items-center justify-between gap-2">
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
                          Current Stage
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E7E0D0]">
              <Link
                to="/admin"
                className="text-xs font-bold text-[#0B5D3B] hover:underline"
              >
                Update dispatch status in Store Manager →
              </Link>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] text-xs font-semibold text-[#141A16] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Receipt
              </button>
            </div>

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

            <div className="pt-4 border-t border-[#E7E0D0] space-y-3">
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
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E7E0D0]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-11 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#141A16] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#6B736C]">
                        {item.size} • {item.color} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#141A16] shrink-0">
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
  );
};
