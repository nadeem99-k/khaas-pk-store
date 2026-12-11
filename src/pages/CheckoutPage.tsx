import React, { useState } from 'react';
import {
  MapPin,
  Truck,
  Wallet,
  CreditCard,
  Smartphone,
  Building2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  METRO_SAME_DAY_CITIES,
  PAKISTAN_CITIES,
  PAKISTAN_PROVINCES,
} from '../data/storeData';
import { DeliveryMethod, OrderRecord, PaymentMethod } from '../types';
import { formatPrice } from '../utils/currency';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

const SAVED_ADDRESS_KEY = 'khaas_pk_saved_address_v1';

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
  return {
    fullName: '',
    phone: '',
    email: '',
    province: 'Punjab',
    city: 'Lahore',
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
    addOrder,
    pushToast,
  } = useStore();
  const { navigate } = useRouter();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const initialAddr = loadSavedAddress();

  const [fullName, setFullName] = useState(initialAddr.fullName);
  const [phone, setPhone] = useState(initialAddr.phone);
  const [email, setEmail] = useState(initialAddr.email);
  const [province, setProvince] = useState<string>(initialAddr.province || 'Punjab');
  const [city, setCity] = useState<string>(initialAddr.city || 'Lahore');
  const [address, setAddress] = useState(initialAddr.address);
  const [landmark, setLandmark] = useState(initialAddr.landmark);
  const [formError, setFormError] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [checkoutPromo, setCheckoutPromo] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [walletNumber, setWalletNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const isMetroCity = METRO_SAME_DAY_CITIES.includes(city);
  const netSubtotal = Math.max(0, cartSubtotalPKR - discountPKR);
  const isFreeGiftWrap = netSubtotal >= GIFT_WRAP_FREE_THRESHOLD_PKR;
  const giftWrapFeePKR = giftWrap ? (isFreeGiftWrap ? 0 : GIFT_WRAP_FEE_PKR) : 0;
  const standardFee = netSubtotal >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : 250;
  const expressFee = isMetroCity ? 450 : 650;
  const shippingPKR = deliveryMethod === 'express' ? expressFee : standardFee;
  const totalPKR = netSubtotal + giftWrapFeePKR + shippingPKR;

  const handleProvinceChange = (nextProv: string) => {
    setProvince(nextProv);
    const list = PAKISTAN_CITIES[nextProv] || [];
    setCity(list[0] || '');
  };

  const validateStep1 = () => {
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return false;
    }
    if (!/^(\+92|0)?3\d{9}$/.test(cleanPhone)) {
      setFormError('Enter a valid Pakistani mobile number (e.g. 0300-1234567).');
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
    return true;
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') &&
      !/^(\+92|0)?3\d{9}$/.test(walletNumber.replace(/[\s-]/g, ''))
    ) {
      setFormError('Please enter a valid 11-digit mobile wallet number (03XX-XXXXXXX).');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setFormError('Please enter a valid 16-digit Visa, Mastercard, or PayPak card number.');
        return;
      }
      if (!/^\d{2}\s*\/\s*\d{2}$/.test(cardExpiry.trim())) {
        setFormError('Please enter card expiry in MM / YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvc.trim())) {
        setFormError('Please enter a valid 3 or 4 digit CVC.');
        return;
      }
    }
    setFormError('');

    const orderNum = `KHS-${Math.floor(2000 + Math.random() * 7999)}`;
    const courier =
      deliveryMethod === 'express'
        ? 'TCS Same-Day / Express'
        : city === 'Peshawar' || city === 'Karachi'
        ? 'Leopards Courier COD'
        : 'TCS Express Pakistan';

    const newOrder: OrderRecord = {
      orderId: orderNum,
      createdAt: new Date().toISOString(),
      customerName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || 'customer@khaas.pk',
      city,
      province,
      address: address.trim(),
      landmark: landmark.trim() || undefined,
      paymentMethod,
      deliveryMethod,
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.image,
        size: item.selectedSize,
        color: item.selectedColor,
        quantity: item.quantity,
        pricePKR: item.product.pricePKR,
      })),
      subtotalPKR: cartSubtotalPKR,
      discountPKR,
      shippingPKR,
      totalPKR,
      promoCode: promoCode || undefined,
      giftWrap: giftWrap || undefined,
      giftMessage: giftWrap && giftMessage.trim() ? giftMessage.trim() : undefined,
      giftWrapFeePKR: giftWrap ? giftWrapFeePKR : undefined,
      statusStep: 0,
      courier,
      trackingNumber: `TCS-PK-${Math.floor(10000000 + Math.random() * 89999999)}`,
    };

    addOrder(newOrder);
    setPlacedOrder(newOrder);
    clearCart();
    setStep(4);
    pushToast('Order Confirmed!', `Order ${newOrder.orderId} booked via ${courier}`, 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Pakistani Express Checkout | Khaas.pk"
        description="Complete your Khaas.pk order with Cash on Delivery (COD), JazzCash, Easypaisa, Raast IBFT, or Visa/Mastercard."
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
          <ShoppingBag className="w-10 h-10 text-[#6B736C] mx-auto" />
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
            Your bag is empty
          </h1>
          <p className="text-sm text-[#6B736C]">
            Add Pakistani fashion, footwear, or artisan crafts to your bag before checking out.
          </p>
          <Link
            to="/shop"
            className="inline-block px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
          >
            Browse Collections
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E7E0D0] shadow-xs overflow-hidden">
          <div className="px-5 sm:px-7 py-5 bg-[#FAF8F3] border-b border-[#E7E0D0]">
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
              {step === 4 ? 'Shukriya! Order Confirmed' : 'Pakistani Express Checkout'}
            </h1>
            {step < 4 && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6B736C] mt-1">
                <span className={step >= 1 ? 'text-[#0B5D3B] font-bold' : ''}>1. Address</span>
                <span>→</span>
                <span className={step >= 2 ? 'text-[#0B5D3B] font-bold' : ''}>2. Courier</span>
                <span>→</span>
                <span className={step >= 3 ? 'text-[#0B5D3B] font-bold' : ''}>3. Payment</span>
              </div>
            )}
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
                      placeholder="e.g. Muhammad Usman Khan"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#5C645E] mb-1">
                      Mobile Number (WhatsApp / SMS Updates) *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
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
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    >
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
                      placeholder="you@example.pk"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Complete Street Address (House / Flat / Sector / Phase) *
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House 14-A, Street 5, Gulberg III / DHA / Clifton Block 4"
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
                    placeholder="e.g. Opposite Al-Fatah / Near Jamia Masjid"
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
                  Select Courier Speed for {city}, {province}
                </div>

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
                    <p className="text-xs text-[#5C645E] mt-1">
                      2–4 working days nationwide • SMS tracking link sent on dispatch.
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
                        {isMetroCity ? 'Same-Day / Next-Day Rider' : 'Air Express Priority'}
                      </span>
                      <span className="text-sm font-extrabold text-[#141A16]">
                        {formatPrice(expressFee, currency)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C645E] mt-1">
                      {isMetroCity
                        ? `Priority Khaas courier in ${city} within 6–24 hours.`
                        : `Overnight air dispatch to ${city} (1–2 working days).`}
                    </p>
                  </button>
                </div>

                <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4 space-y-2.5 text-sm">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {cart.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-[#EAE2D1] shrink-0"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                        <div className="text-[11px]">
                          <p className="font-bold text-[#141A16] max-w-[130px] truncate">
                            {item.product.name}
                          </p>
                          <p className="text-[#6B736C]">Qty {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {!promoCode && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={checkoutPromo}
                        onChange={(e) => setCheckoutPromo(e.target.value)}
                        placeholder="Promo code (e.g. EID20)"
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs uppercase outline-none focus:border-[#0B5D3B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (applyPromoCode(checkoutPromo)) setCheckoutPromo('');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  <div className="flex justify-between text-[#5C645E]">
                    <span>Items Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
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
                      <span>Promo Discount ({promoCode})</span>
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
                  <div className="flex justify-between text-[#5C645E]">
                    <span>Shipping Fee</span>
                    <span className="font-semibold text-[#141A16]">
                      {shippingPKR === 0 ? 'FREE' : formatPrice(shippingPKR, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#141A16] pt-2 border-t border-[#E7E0D0]">
                    <span>Total Payable</span>
                    <span>{formatPrice(totalPKR, currency)}</span>
                  </div>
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
                    Choose Pakistani Payment Method
                  </span>
                  <span className="text-sm font-extrabold text-[#0B5D3B]">
                    {formatPrice(totalPKR, currency)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'cod' as PaymentMethod,
                      title: 'Cash on Delivery (COD)',
                      desc: 'Pay cash at your doorstep upon parcel arrival. Zero extra COD fee.',
                      icon: <PackageCheck className="w-5 h-5 text-[#0B5D3B]" />,
                      badge: 'Most Popular',
                    },
                    {
                      id: 'jazzcash' as PaymentMethod,
                      title: 'JazzCash Mobile Account',
                      desc: 'Instant MPIN prompt sent to your 03XX JazzCash number.',
                      icon: <Smartphone className="w-5 h-5 text-[#B42318]" />,
                    },
                    {
                      id: 'easypaisa' as PaymentMethod,
                      title: 'Easypaisa Wallet',
                      desc: 'Pay directly via Easypaisa mobile app approval notification.',
                      icon: <Smartphone className="w-5 h-5 text-[#0B5D3B]" />,
                    },
                    {
                      id: 'bank' as PaymentMethod,
                      title: 'Raast / SadaPay / Bank IBFT',
                      desc: 'Instant zero-fee transfer via Raast ID or Meezan / HBL IBAN.',
                      icon: <Building2 className="w-5 h-5 text-[#9C6C15]" />,
                    },
                    {
                      id: 'card' as PaymentMethod,
                      title: 'Debit / Credit Card',
                      desc: 'Visa, Mastercard & PayPak cards enabled for e-commerce.',
                      icon: <CreditCard className="w-5 h-5 text-[#141A16]" />,
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(opt.id);
                        setFormError('');
                      }}
                      className={`rounded-2xl p-3.5 text-left border-2 transition-all cursor-pointer flex items-start gap-3 ${
                        paymentMethod === opt.id
                          ? 'border-[#0B5D3B] bg-[#0B5D3B]/5'
                          : 'border-[#E7E0D0] bg-[#FAF8F3] hover:border-[#C8BFA9]'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">{opt.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#141A16]">{opt.title}</span>
                          {opt.badge && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0B5D3B] text-white shrink-0">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6B736C] mt-0.5">{opt.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && (
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#DED6C4] p-4 space-y-2">
                    <label className="block text-xs font-bold text-[#141A16]">
                      Enter {paymentMethod === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={walletNumber}
                      onChange={(e) => setWalletNumber(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                  </div>
                )}

                {paymentMethod === 'bank' && (
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#DED6C4] p-4 text-xs space-y-1.5">
                    <p className="font-bold text-[#141A16]">Khaas.pk Official Raast / IBAN Details</p>
                    <p className="text-[#4B544E]">
                      Bank: <strong>Meezan Bank Limited</strong> • Title:{' '}
                      <strong>Khaas Heritage Retail Pvt Ltd</strong>
                    </p>
                    <p className="text-[#4B544E] font-mono break-all">
                      IBAN: PK36MEZN0002140104829103 • Raast ID: 0300-5422775
                    </p>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#DED6C4] p-4 grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM / YY"
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                    />
                    <input
                      type="text"
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC"
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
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
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Confirm Order • {formatPrice(totalPKR, currency)}
                  </button>
                </div>
              </form>
            )}

            {step === 4 && placedOrder && (
              <div className="text-center py-4 space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
                    Order Successfully Placed
                  </p>
                  <h2 className="font-serif-editorial text-3xl font-bold text-[#141A16] mt-1">
                    Order #{placedOrder.orderId}
                  </h2>
                  <p className="text-sm text-[#5C645E] mt-1">
                    SMS &amp; WhatsApp confirmation dispatched to{' '}
                    <strong>{placedOrder.phone}</strong>
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4 text-left space-y-2 text-sm max-w-lg mx-auto">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#6B736C]">Courier Partner</span>
                    <span className="font-bold text-[#141A16]">{placedOrder.courier}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#6B736C]">Tracking Number</span>
                    <span className="font-mono font-bold text-[#0B5D3B]">
                      {placedOrder.trackingNumber}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#6B736C]">Delivery To</span>
                    <span className="font-semibold text-[#141A16] text-right">
                      {placedOrder.city}, {placedOrder.province}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E7E0D0]">
                    <span className="font-bold text-[#141A16]">
                      {placedOrder.paymentMethod === 'cod'
                        ? 'Cash on Delivery Amount'
                        : 'Total Paid'}
                    </span>
                    <span className="font-extrabold text-[#0B5D3B]">
                      {formatPrice(placedOrder.totalPKR, currency)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/track-order?id=${placedOrder.orderId}`)}
                    className="px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm cursor-pointer"
                  >
                    Track Live Order Status
                  </button>
                  <Link
                    to="/shop"
                    className="px-6 py-3 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] font-bold text-sm"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
