import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Truck,
  Wallet,
  Smartphone,
  Building2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  MessageCircle,
  Info,
} from 'lucide-react';
import {
  HAS_MANUAL_BANK,
  HAS_MANUAL_EASYPAISA,
  HAS_MANUAL_JAZZCASH,
  MANUAL_PAYMENT_CONFIG,
  OWNER_CONTACT,
} from '../config/storeConfig';
import { trackEvent } from '../utils/analytics';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import {
  CITY_DELIVERY_ESTIMATES,
  COD_MAX_LIMIT_PKR,
  DEFAULT_CITY_ESTIMATE,
  EXPRESS_ELIGIBLE_CITIES,
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  PAKISTAN_CITIES,
  PAKISTAN_PROVINCES,
  STANDARD_SHIPPING_FEE_PKR,
} from '../data/storeData';
import { isVerifiedCity, normalizePkPhone } from '../../shared/catalogData';
import { DeliveryMethod, OrderRecord, PaymentMethod } from '../types';
import { formatPrice, formatSelectedSizeLabel, getEstimatedDateRange } from '../utils/currency';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

const SAVED_ADDRESS_KEY = 'khaas_pk_saved_address_v2';

interface SavedAddress {
  fullName: string;
  phone: string;
  email: string;
  province: string;
  city: string;
  address: string;
  landmark: string;
}

function loadSavedAddress(): SavedAddress {
  try {
    const raw = localStorage.getItem(SAVED_ADDRESS_KEY);
    if (raw) return JSON.parse(raw) as SavedAddress;
  } catch {
    // ignore
  }
  // Never pre-select Punjab or Lahore for new visitors
  return {
    fullName: '',
    phone: '',
    email: '',
    province: '',
    city: '',
    address: '',
    landmark: '',
  };
}

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    currency,
    cartSubtotalPKR,
    bundleDiscountPKR,
    promoDiscountPKR,
    discountPKR,
    promoCode,
    applyPromoCode,
    giftWrap,
    giftMessage,
    clearCart,
    placeServerOrder,
    pushToast,
  } = useStore();
  const { navigate } = useRouter();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const initialAddr = loadSavedAddress();

  const [fullName, setFullName] = useState(initialAddr.fullName);
  const [phone, setPhone] = useState(initialAddr.phone);
  const [email, setEmail] = useState(initialAddr.email);
  const [province, setProvince] = useState<string>(initialAddr.province || '');
  const [city, setCity] = useState<string>(
    initialAddr.province && initialAddr.city && isVerifiedCity(initialAddr.province, initialAddr.city)
      ? initialAddr.city
      : ''
  );
  const [address, setAddress] = useState(initialAddr.address);
  const [landmark, setLandmark] = useState(initialAddr.landmark);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [checkoutPromo, setCheckoutPromo] = useState('');
  const [promoErr, setPromoErr] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [walletNumber, setWalletNumber] = useState('');
  const [paymentProofRef, setPaymentProofRef] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    if (cart.length > 0 && step === 1) {
      trackEvent('begin_checkout', {
        currency: 'PKR',
        value: Math.max(0, cartSubtotalPKR - discountPKR),
        items: cart.map((i) => ({
          item_id: i.product.sku,
          item_name: i.product.name,
          price: i.unitPricePKR,
          quantity: i.quantity,
        })),
      });
    }
  }, [step, cart.length]);

  const resolvedCity = city;
  const isMetroCity = EXPRESS_ELIGIBLE_CITIES.includes(resolvedCity);
  const cityEst = CITY_DELIVERY_ESTIMATES[resolvedCity] || DEFAULT_CITY_ESTIMATE;
  const hasCustomStitchedItem = cart.some(
    (item) =>
      item.product.sizeLeadTime?.[item.selectedSize]?.toLowerCase().includes('stitched') ?? false
  );
  const dispatchMin = hasCustomStitchedItem ? 5 : 1;
  const dispatchMax = hasCustomStitchedItem ? 7 : 2;
  const standardDateRange = getEstimatedDateRange(
    dispatchMin + cityEst.minDays,
    dispatchMax + cityEst.maxDays
  );
  const expressDateRange = getEstimatedDateRange(dispatchMin + 1, dispatchMax + 2);
  const netSubtotal = Math.max(0, cartSubtotalPKR - discountPKR);
  const isFreeGiftWrap = netSubtotal >= GIFT_WRAP_FREE_THRESHOLD_PKR;
  const giftWrapFeePKR = giftWrap ? (isFreeGiftWrap ? 0 : GIFT_WRAP_FEE_PKR) : 0;
  const standardFee = netSubtotal >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : STANDARD_SHIPPING_FEE_PKR;
  const expressFee = isMetroCity ? 450 : 650;
  const shippingPKR = deliveryMethod === 'express' ? expressFee : standardFee;
  const totalPKR = netSubtotal + giftWrapFeePKR + shippingPKR;
  const codAllowed = totalPKR <= COD_MAX_LIMIT_PKR;

  const handleProvinceChange = (nextProv: string) => {
    setProvince(nextProv);
    setCity('');
  };

  const validateStep1 = () => {
    const cleanPhone = normalizePkPhone(phone);
    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return false;
    }
    if (!/^03\d{9}$/.test(cleanPhone)) {
      setFormError('Enter a valid Pakistani mobile number (e.g. 0300-1234567) for COD confirmation.');
      return false;
    }
    if (!province) {
      setFormError('Please select your province or territory.');
      return false;
    }
    if (!city || !isVerifiedCity(province, city)) {
      setFormError('Please select a verified courier city from the list.');
      return false;
    }
    if (!address.trim() || address.trim().length < 8) {
      setFormError('Please enter your complete house/street address.');
      return false;
    }
    setFormError('');
    try {
      localStorage.setItem(
        SAVED_ADDRESS_KEY,
        JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          province,
          city,
          address: address.trim(),
          landmark: landmark.trim(),
        })
      );
    } catch {
      // ignore
    }
    if (!codAllowed && paymentMethod === 'cod') {
      if (HAS_MANUAL_BANK) setPaymentMethod('bank');
      else if (HAS_MANUAL_JAZZCASH) setPaymentMethod('jazzcash');
      else if (HAS_MANUAL_EASYPAISA) setPaymentMethod('easypaisa');
    }
    return true;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (paymentMethod === 'cod' && !codAllowed) {
      setFormError(
        `Cash on Delivery is capped at ${formatPrice(COD_MAX_LIMIT_PKR, currency)}. Please select an advance payment method.`
      );
      return;
    }
    if (
      (paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') &&
      !/^03\d{9}$/.test(normalizePkPhone(walletNumber))
    ) {
      setFormError('Please enter your 11-digit mobile wallet number (03XX-XXXXXXX).');
      return;
    }
    setFormError('');
    setIsSubmitting(true);

    const res = await placeServerOrder({
      customerName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      province,
      city: resolvedCity,
      address: address.trim(),
      landmark: landmark.trim() || undefined,
      paymentMethod,
      walletNumber: walletNumber.trim() || undefined,
      paymentProofRef: paymentProofRef.trim() || undefined,
      deliveryMethod,
      promoCode: promoCode || undefined,
      giftWrap,
      giftMessage: giftWrap && giftMessage.trim() ? giftMessage.trim() : undefined,
      idempotencyKey,
      items: cart.map((item) => ({
        productId: item.product.id,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        quantity: item.quantity,
      })),
    });

    setIsSubmitting(false);

    if (!res.ok || !res.order) {
      setFormError(res.error || 'Unable to place order right now. Please try again.');
      pushToast('Order Could Not Be Placed', res.error || 'Please review your order details.', 'warning');
      return;
    }

    trackEvent('purchase', {
      transaction_id: res.order.orderId,
      currency: 'PKR',
      value: res.order.totalPKR,
      shipping: res.order.shippingPKR,
    });
    setIdempotencyKey(
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    );
    setPlacedOrder(res.order);
    clearCart();
    setStep(4);
    pushToast('Order Recorded!', `Order ${res.order.orderId} saved (${res.order.courier})`, 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Pakistani Express Checkout | Khaas.pk"
        description="Complete your Khaas.pk order with Cash on Delivery (COD) or manual JazzCash, Easypaisa, and Raast IBFT transfer across 53 verified Pakistani cities."
        canonicalPath="/checkout"
        noindex
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shopping Bag', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      {cart.length === 0 && step < 4 ? (
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-10 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-[#5C645E] mx-auto" />
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
            Your bag is empty
          </h1>
          <p className="text-sm text-[#5C645E]">
            Add Pakistani fashion, footwear, or artisan crafts to your bag before checking out.
          </p>
          <Link
            to="/shop"
            className="inline-block px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
          >
            Browse Collections
          </Link>
        </div>
      ) : step === 4 && placedOrder ? (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#E7E0D0] p-6 sm:p-10 shadow-xs text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
              Order Successfully Recorded
            </p>
            <h1 className="font-serif-editorial text-3xl font-bold text-[#141A16] mt-1">
              Order #{placedOrder.orderId}
            </h1>
            <p className="text-sm text-[#5C645E] mt-1">
              Our Lahore team confirms orders via call/WhatsApp to{' '}
              <strong>{placedOrder.phone}</strong> within 2 business hours before courier dispatch.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-[#5C645E]">Order Status</span>
              <span className="font-bold text-[#0B5D3B]">
                {placedOrder.paymentMethod === 'cod'
                  ? 'Pending COD Call/WhatsApp Confirmation'
                  : 'Pending Payment Proof Verification'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5C645E]">Courier Partner</span>
              <span className="font-bold text-[#141A16]">{placedOrder.courier}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5C645E]">Courier Tracking ID (AWB)</span>
              <span className="font-mono font-bold text-[#0B5D3B]">
                {placedOrder.trackingNumber || 'Assigned on dispatch booking'}
              </span>
            </div>
            {placedOrder.estimatedDeliveryText && (
              <div className="flex justify-between gap-2">
                <span className="text-[#5C645E]">Estimated Delivery</span>
                <span className="font-semibold text-[#141A16]">{placedOrder.estimatedDeliveryText}</span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-[#5C645E]">Delivery To</span>
              <span className="font-semibold text-[#141A16] text-right">
                {placedOrder.address}, {placedOrder.city}, {placedOrder.province}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E7E0D0]">
              <span className="font-bold text-[#141A16]">
                {placedOrder.paymentMethod === 'cod'
                  ? 'Total Payable on Delivery (COD)'
                  : 'Total Payable (PKR)'}
              </span>
              <span className="font-extrabold text-[#0B5D3B]">
                {formatPrice(placedOrder.totalPKR, 'PKR')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/track-order?id=${placedOrder.orderId}`)}
              className="px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm cursor-pointer"
            >
              Track Order
            </button>
            <a
              href={`https://wa.me/923005422775?text=${encodeURIComponent(
                `Assalam-o-Alaikum Khaas.pk! Order ${placedOrder.orderId} (${formatPrice(
                  placedOrder.totalPKR,
                  'PKR'
                )}) for ${placedOrder.customerName}, ${placedOrder.city}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#25D366]/15 border border-[#25D366]/40 text-[#0B5D3B] font-bold text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Confirm via WhatsApp
            </a>
            <Link
              to="/shop"
              className="px-5 py-3 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] font-bold text-sm"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Multi-step Checkout Form */}
          <div className="min-w-0 lg:col-span-7 bg-white rounded-3xl border border-[#E7E0D0] shadow-xs overflow-hidden">
            <div className="px-5 sm:px-7 py-5 bg-[#FAF8F3] border-b border-[#E7E0D0]">
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
                Pakistani Express Checkout
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C645E] mt-1">
                <span className={step >= 1 ? 'text-[#0B5D3B] font-bold' : ''}>1. Address</span>
                <span>→</span>
                <span className={step >= 2 ? 'text-[#0B5D3B] font-bold' : ''}>2. Courier</span>
                <span>→</span>
                <span className={step >= 3 ? 'text-[#0B5D3B] font-bold' : ''}>3. Payment</span>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#141A16]">
                    <MapPin className="w-4 h-4 text-[#0B5D3B]" />
                    Delivery Contact &amp; Address
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#5C645E] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Recipient full name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5C645E] mb-1">
                        Mobile Number (COD Call &amp; WhatsApp) *
                      </label>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0300-1234567"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                      />
                      <p className="text-[11px] text-[#5C645E] mt-1">
                        Used for COD confirmation call/WhatsApp &amp; TCS/Leopards SMS updates.
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#5C645E] mb-1">
                        Province / Territory *
                      </label>
                      <select
                        value={province}
                        onChange={(e) => handleProvinceChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                      >
                        <option value="">Select Province...</option>
                        {PAKISTAN_PROVINCES.map((prov) => (
                          <option key={prov} value={prov}>
                            {prov}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5C645E] mb-1">
                        City *
                      </label>
                      <select
                        value={city}
                        disabled={!province}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B] disabled:opacity-60"
                      >
                        <option value="">Select City...</option>
                        {(PAKISTAN_CITIES[province] || []).map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5C645E] mb-1">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-[#5C645E]">
                    Standard flat Rs. 250 shipping (free on orders of Rs. 4,999+) applies to all 53 verified TCS &amp; Leopards cities below.
                  </p>

                  <div>
                    <label className="block text-xs font-bold text-[#5C645E] mb-1">
                      Complete Street Address (House / Flat / Sector / Phase) *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Street / Block / Sector"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#5C645E] mb-1">
                      Nearest Landmark (Helps Rider Locate Faster)
                    </label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Nearest market, mosque, or main road"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3.5 py-2 rounded-xl">
                      {formError}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <Link
                      to="/cart"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C645E] hover:text-[#141A16]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Bag
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep1()) setStep(2);
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm cursor-pointer"
                    >
                      Continue to Courier
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#141A16]">
                    <Truck className="w-4 h-4 text-[#0B5D3B]" />
                    Select Courier Speed for {resolvedCity}, {province}
                  </div>

                  {hasCustomStitchedItem && (
                    <p className="text-xs font-semibold text-[#0B5D3B] bg-[#0B5D3B]/10 px-3.5 py-2 rounded-xl">
                      Your order includes custom-stitched apparel (+5–7 working days preparation before courier dispatch).
                    </p>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('standard')}
                      className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer ${
                        deliveryMethod === 'standard'
                          ? 'border-[#0B5D3B] bg-[#0B5D3B]/5'
                          : 'border-[#E7E0D0] bg-[#FAF8F3]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#141A16]">
                          Standard TCS / Leopards COD
                        </span>
                        <span className="text-sm font-extrabold text-[#0B5D3B]">
                          {standardFee === 0 ? 'FREE' : formatPrice(standardFee, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A524C] mt-1">
                        Est. arrival: <strong>{standardDateRange}</strong> ({dispatchMin}–{dispatchMax} working days dispatch + {cityEst.minDays}–{cityEst.maxDays} working days transit) • Free on orders of{' '}
                        {formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more post-discount.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('express')}
                      className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer ${
                        deliveryMethod === 'express'
                          ? 'border-[#0B5D3B] bg-[#0B5D3B]/5'
                          : 'border-[#E7E0D0] bg-[#FAF8F3]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#141A16]">
                          {isMetroCity ? 'Priority Courier Dispatch' : 'Air Express Priority'}
                        </span>
                        <span className="text-sm font-extrabold text-[#141A16]">
                          {formatPrice(expressFee, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A524C] mt-1">
                        Est. arrival: <strong>{expressDateRange}</strong> ({dispatchMin}–{dispatchMax} working days dispatch + 1–2 working days priority transit to {resolvedCity}).
                      </p>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm font-semibold text-[#141A16] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm cursor-pointer"
                    >
                      Continue to Payment
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#141A16] flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-[#0B5D3B]" />
                      Choose Payment Method (Billed in PKR)
                    </span>
                    <span className="text-sm font-extrabold text-[#0B5D3B]">
                      {formatPrice(totalPKR, 'PKR')}
                    </span>
                  </div>

                  {!codAllowed && (
                    <p className="text-xs font-semibold text-[#85580A] bg-[#FEF3C7] px-3.5 py-2.5 rounded-xl">
                      COD is limited to orders up to {formatPrice(COD_MAX_LIMIT_PKR, currency)}. Advance payment is required for this order total.
                    </p>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: 'cod' as PaymentMethod,
                        title: 'Cash on Delivery (COD)',
                        desc: 'Pay cash at your doorstep. Confirmed by call/WhatsApp before dispatch.',
                        icon: <PackageCheck className="w-5 h-5 text-[#0B5D3B]" />,
                        disabled: !codAllowed,
                        enabled: true,
                      },
                      {
                        id: 'jazzcash' as PaymentMethod,
                        title: 'JazzCash Mobile Account',
                        desc: 'Manual transfer to our merchant mobile account; verified via TID & WhatsApp screenshot.',
                        icon: <Smartphone className="w-5 h-5 text-[#B42318]" />,
                        disabled: false,
                        enabled: HAS_MANUAL_JAZZCASH,
                      },
                      {
                        id: 'easypaisa' as PaymentMethod,
                        title: 'Easypaisa Wallet',
                        desc: 'Manual transfer via Easypaisa; share TID or WhatsApp screenshot before dispatch.',
                        icon: <Smartphone className="w-5 h-5 text-[#0B5D3B]" />,
                        disabled: false,
                        enabled: HAS_MANUAL_EASYPAISA,
                      },
                      {
                        id: 'bank' as PaymentMethod,
                        title: 'Raast / Bank IBFT',
                        desc: 'Manual zero-fee Raast or IBAN transfer verified by staff before dispatch.',
                        icon: <Building2 className="w-5 h-5 text-[#85580A]" />,
                        disabled: false,
                        enabled: HAS_MANUAL_BANK,
                      },
                    ]
                      .filter((opt) => opt.enabled)
                      .map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={opt.disabled}
                        onClick={() => {
                          setPaymentMethod(opt.id);
                          setFormError('');
                        }}
                        className={`rounded-2xl p-3.5 text-left border-2 transition-all flex items-start gap-3 ${
                          opt.disabled
                            ? 'opacity-45 cursor-not-allowed border-[#E7E0D0] bg-[#F2EFE7]'
                            : paymentMethod === opt.id
                            ? 'border-[#0B5D3B] bg-[#0B5D3B]/5 cursor-pointer'
                            : 'border-[#E7E0D0] bg-[#FAF8F3] hover:border-[#C8BFA9] cursor-pointer'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">{opt.icon}</div>
                        <div className="flex-1">
                          <span className="text-sm font-bold text-[#141A16] block">
                            {opt.title}
                          </span>
                          <p className="text-xs text-[#5C645E] mt-0.5">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && (
                    <div className="rounded-2xl bg-[#FAF8F3] border border-[#DED6C4] p-4 space-y-2.5 text-xs">
                      <p className="font-bold text-[#141A16]">
                        {paymentMethod === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} Payment Instructions
                      </p>
                      <p className="text-[#323A34]">
                        Account Title: <strong>{MANUAL_PAYMENT_CONFIG.accountTitle}</strong> • Merchant Mobile:{' '}
                        <strong>
                          {paymentMethod === 'jazzcash'
                            ? MANUAL_PAYMENT_CONFIG.jazzcashNumber
                            : MANUAL_PAYMENT_CONFIG.easypaisaNumber}
                        </strong>{' '}
                        • Exact Amount: <strong>{formatPrice(totalPKR, 'PKR')}</strong>
                      </p>
                      <p className="text-[#5C645E]">
                        Include your mobile number in the transfer reference and share your screenshot on WhatsApp ({OWNER_CONTACT.whatsappDisplay}) after placing the order for staff verification.
                      </p>
                      <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                        <input
                          type="tel"
                          inputMode="tel"
                          value={walletNumber}
                          onChange={(e) => setWalletNumber(e.target.value)}
                          placeholder="Your sender 03XX number *"
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                        />
                        <input
                          type="text"
                          value={paymentProofRef}
                          onChange={(e) => setPaymentProofRef(e.target.value)}
                          placeholder="TID / Reference (optional)"
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'bank' && (
                    <div className="rounded-2xl bg-[#FAF8F3] border border-[#DED6C4] p-4 text-xs space-y-2">
                      <p className="font-bold text-[#141A16]">Khaas.pk Raast / Bank IBFT Instructions</p>
                      <p className="text-[#323A34]">
                        Bank: <strong>{MANUAL_PAYMENT_CONFIG.bankName || 'Bank IBFT'}</strong> • Account Title:{' '}
                        <strong>{MANUAL_PAYMENT_CONFIG.accountTitle}</strong>
                      </p>
                      <p className="text-[#323A34] font-mono break-all">
                        IBAN: {MANUAL_PAYMENT_CONFIG.bankIban} • Amount: {formatPrice(totalPKR, 'PKR')}
                      </p>
                      <p className="text-[#5C645E]">
                        Quote your mobile number in the transfer reference and confirm via WhatsApp ({OWNER_CONTACT.whatsappDisplay}) screenshot. Orders dispatch after staff payment verification.
                      </p>
                      <input
                        type="text"
                        value={paymentProofRef}
                        onChange={(e) => setPaymentProofRef(e.target.value)}
                        placeholder="IBFT / Raast Reference ID (or share screenshot via WhatsApp after)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                      />
                    </div>
                  )}

                  {formError && (
                    <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3.5 py-2 rounded-xl">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm font-semibold text-[#141A16] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      {isSubmitting ? 'Saving Order...' : `Confirm Order • ${formatPrice(totalPKR, 'PKR')}`}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Order Summary (Visible from Step 1) */}
          <aside className="min-w-0 lg:col-span-5 rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-6 shadow-xs space-y-4 lg:sticky lg:top-24">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
              Order Summary
            </h2>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF8F3] border border-[#EAE2D1]"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#141A16] truncate">{item.product.name}</p>
                    <p className="text-[11px] text-[#4A524C]">
                      {`${formatSelectedSizeLabel(item.product, item.selectedSize)} • ${item.selectedColor} × ${item.quantity}`}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-[#141A16] shrink-0">
                    {formatPrice(item.unitPricePKR * item.quantity, currency)}
                  </span>
                </div>
              ))}
            </div>

            {!promoCode && (
              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={checkoutPromo}
                    onChange={(e) => {
                      setCheckoutPromo(e.target.value);
                      setPromoErr('');
                    }}
                    placeholder="Promo code"
                    aria-label="Checkout promo code"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs uppercase outline-none focus:border-[#0B5D3B]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = applyPromoCode(checkoutPromo);
                      if (res.ok) {
                        setCheckoutPromo('');
                        setPromoErr('');
                      } else {
                        setPromoErr(res.message);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoErr && <p className="text-[11px] font-semibold text-[#B42318] mt-1">{promoErr}</p>}
              </div>
            )}

            <div className="space-y-2 text-sm pt-2 border-t border-[#F2EDE2]">
              <div className="flex justify-between text-[#5C645E]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#141A16]">
                  {formatPrice(cartSubtotalPKR, currency)}
                </span>
              </div>
              {bundleDiscountPKR > 0 && (
                <div className="flex justify-between text-[#0B5D3B]">
                  <span>Bundle Set Savings</span>
                  <span className="font-bold">-{formatPrice(bundleDiscountPKR, currency)}</span>
                </div>
              )}
              {promoDiscountPKR > 0 && (
                <div className="flex justify-between text-[#0B5D3B]">
                  <span>Promo ({promoCode})</span>
                  <span className="font-bold">-{formatPrice(promoDiscountPKR, currency)}</span>
                </div>
              )}
              {giftWrap && (
                <div className="flex justify-between text-[#5C645E]">
                  <span>Heritage Gift Box</span>
                  <span className="font-semibold text-[#0B5D3B]">
                    {giftWrapFeePKR === 0 ? 'FREE' : formatPrice(giftWrapFeePKR, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4A524C]">
                <span>
                  {deliveryMethod === 'express' ? 'Express Courier' : 'Standard Delivery'}
                </span>
                <span className="font-semibold text-[#0B5D3B]">
                  {shippingPKR === 0 ? 'FREE' : formatPrice(shippingPKR, currency)}
                </span>
              </div>
              <div className="rounded-xl bg-[#FAF8F3] border border-[#EAE2D1] p-2.5 text-[11px] text-[#4A524C] space-y-0.5">
                <p className="font-bold text-[#0B5D3B]">
                  {resolvedCity
                    ? `Est. Delivery (${resolvedCity}): ${deliveryMethod === 'express' ? expressDateRange : standardDateRange}`
                    : `Est. Delivery (Nationwide): ${deliveryMethod === 'express' ? expressDateRange : standardDateRange}`}
                </p>
                <p>
                  {hasCustomStitchedItem
                    ? `Includes 5–7 working days custom stitching + ${cityEst.minDays}–${cityEst.maxDays} working days transit`
                    : `Dispatch 1–2 working days + ${cityEst.minDays}–${cityEst.maxDays} working days transit`}
                  {resolvedCity
                    ? ` (${resolvedCity} • Mon–Fri excl. public holidays).`
                    : ' (nationwide estimate; select city for exact transit, Mon–Fri excl. public holidays).'}
                </p>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#141A16] pt-3 border-t border-[#F2EDE2]">
                <span>
                  {paymentMethod === 'cod' ? 'Total Payable (COD)' : 'Total Payable'}
                </span>
                <span className="text-[#0B5D3B]">{formatPrice(totalPKR, currency)}</span>
              </div>
              {currency === 'USD' && (
                <p className="text-[11px] text-[#5C645E] flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>Billed in PKR at checkout: {formatPrice(totalPKR, 'PKR')}</span>
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
