import React, { useState } from 'react';
import {
  PackageSearch,
  CheckCircle2,
  Truck,
  MapPin,
  Clock,
  Gift,
  Printer,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { normalizePkPhone, useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import { CITY_DELIVERY_ESTIMATES, DEFAULT_CITY_ESTIMATE } from '../data/storeData';
import { formatPrice, getEstimatedDateRange } from '../utils/currency';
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
  const { orders, currency } = useStore();
  const { query } = useRouter();

  const [orderIdInput, setOrderIdInput] = useState(query.get('id') || '');
  const [phoneInput, setPhoneInput] = useState('');
  const [submittedLookup, setSubmittedLookup] = useState<{ id: string; phone: string } | null>(
    null
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedLookup({
      id: orderIdInput.trim().toUpperCase(),
      phone: phoneInput.trim(),
    });
  };

  // Security: NEVER expose customer PII (name, phone, address) from Order ID alone.
  // Both Order ID AND matching registered mobile number are required.
  const matchedById = submittedLookup?.id
    ? orders.find((o) => o.orderId.toUpperCase() === submittedLookup.id)
    : undefined;

  const phoneVerified =
    matchedById && submittedLookup?.phone
      ? normalizePkPhone(matchedById.phone) === normalizePkPhone(submittedLookup.phone) ||
        normalizePkPhone(matchedById.phone).slice(-4) ===
          submittedLookup.phone.replace(/\D/g, '')
      : false;

  const activeOrder = matchedById && phoneVerified ? matchedById : null;

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Track Order' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Track Your Pakistani Parcel (TCS & Leopards COD) | Khaas.pk"
        description="Track your Khaas.pk order securely using your Order ID and registered mobile number."
        canonicalPath="/track-order"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="mb-6">
        <div className="flex items-center gap-2.5 text-[#0B5D3B] mb-1">
          <PackageSearch className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-widest">
            Private Order Lookup
          </span>
        </div>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16]">
          Track Your Pakistani Parcel
        </h1>
        <p className="text-sm text-[#5C645E] mt-1">
          Enter both your <strong>Order ID</strong> and your <strong>registered mobile number</strong> to view delivery status and receipt details.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E7E0D0] p-5 sm:p-7 shadow-xs space-y-6">
        <form onSubmit={handleSearch} className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-xs font-bold text-[#5C645E] mb-1">
              Order ID *
            </label>
            <input
              type="text"
              required
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="e.g. KHS-XXXX"
              aria-label="Order ID"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm font-semibold uppercase outline-none focus:border-[#0B5D3B]"
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block text-xs font-bold text-[#5C645E] mb-1">
              Registered Mobile Number (or last 4 digits) *
            </label>
            <input
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="0300-1234567"
              aria-label="Registered mobile number"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
            />
          </div>
          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full px-5 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold cursor-pointer"
            >
              Track
            </button>
          </div>
        </form>

        {!submittedLookup ? (
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-8 text-center space-y-2.5">
            <Lock className="w-7 h-7 text-[#0B5D3B] mx-auto" />
            <p className="font-bold text-base text-[#141A16]">
              Customer Privacy Protected
            </p>
            <p className="text-xs sm:text-sm text-[#5C645E] max-w-md mx-auto">
              To protect your name, phone number, and delivery address, tracking requires both your Order ID and mobile verification.
            </p>
            <Link
              to="/shop"
              className="inline-block mt-1 text-xs font-bold text-[#0B5D3B] hover:underline"
            >
              Browse Shop Collections →
            </Link>
          </div>
        ) : !activeOrder ? (
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-8 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-[#85580A] mx-auto" />
            <p className="font-bold text-base text-[#141A16]">
              No matching order found for those details
            </p>
            <p className="text-xs text-[#5C645E]">
              Please verify both your Order ID and the mobile number used at checkout, or contact WhatsApp Concierge (+92 300 5422775).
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
                <p className="text-xs text-[#5C645E] font-mono">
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

            {(() => {
              const est = CITY_DELIVERY_ESTIMATES[activeOrder.city] || DEFAULT_CITY_ESTIMATE;
              const hasStitched = activeOrder.items.some((it) =>
                it.size.toLowerCase().includes('stitched') && !it.size.toLowerCase().includes('unstitched')
              );
              const dMin = hasStitched ? 5 : 1;
              const dMax = hasStitched ? 7 : 2;
              return (
                <p className="text-xs font-semibold text-[#0B5D3B] bg-[#0B5D3B]/10 px-3.5 py-2 rounded-xl">
                  {`Estimated Arrival for ${activeOrder.city}: ${getEstimatedDateRange(dMin + est.minDays, dMax + est.maxDays)} (${dMin}–${dMax} working days dispatch + ${est.minDays}–${est.maxDays} working days transit)`}
                </p>
              );
            })()}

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
                        <span className="text-[11px] font-bold text-[#85580A]">
                          Current Stage
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E7E0D0]">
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
                <Gift className="w-4 h-4 text-[#85580A] shrink-0 mt-0.5" />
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
                      <p className="text-[11px] text-[#5C645E]">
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
