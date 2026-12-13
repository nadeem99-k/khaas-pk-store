import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Tag,
  Truck,
  ArrowRight,
  Gift,
  Info,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE_PKR,
} from '../data/storeData';
import { formatPrice, formatSelectedSizeLabel } from '../utils/currency';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const CartPage: React.FC = () => {
  const {
    products,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    currency,
    cartSubtotalPKR,
    bundleDiscountPKR,
    promoDiscountPKR,
    discountPKR,
    promoCode,
    promoNote,
    applyPromoCode,
    removePromoCode,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
  const afterDiscount = Math.max(0, cartSubtotalPKR - discountPKR);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - afterDiscount);

  useEffect(() => {
    setPromoError('');
  }, [totalQty, cartSubtotalPKR, discountPKR, promoCode]);
  const progressPct = Math.min(
    100,
    Math.round((afterDiscount / FREE_DELIVERY_THRESHOLD_PKR) * 100)
  );
  const isFreeGiftWrap = afterDiscount >= GIFT_WRAP_FREE_THRESHOLD_PKR;
  const giftWrapFee = giftWrap ? (isFreeGiftWrap ? 0 : GIFT_WRAP_FEE_PKR) : 0;
  const netSubtotal = afterDiscount + giftWrapFee;

  const cartIds = new Set(cart.map((c) => c.product.id));
  const upsellItems = products
    .filter((p) => !cartIds.has(p.id) && p.stock > 0)
    .sort((a, b) => a.pricePKR - b.pricePKR)
    .slice(0, 3);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    if (res.ok) {
      setPromoInput('');
      setPromoError('');
    } else {
      setPromoError(res.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Your Shopping Bag | Khaas.pk"
        description="Review your Pakistani craft and fashion items, check free delivery eligibility, add Heritage Gift Box wrapping, and proceed to checkout."
        canonicalPath="/cart"
        noindex
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]} />

      <div className="mb-6">
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16]">
          Your Shopping Bag
        </h1>
        <p className="text-sm text-[#5C645E] mt-1">
          {remainingForFree === 0
            ? `${totalQty} ${totalQty === 1 ? 'item' : 'items'} • Free standard shipping unlocked (orders of ${formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more post-discount)`
            : `${totalQty} ${totalQty === 1 ? 'item' : 'items'} • Standard shipping ${formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} (free on orders of ${formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more post-discount)`}
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-10 sm:p-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EFEAE0] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-[#5C645E]" />
          </div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
            Your Khaas.pk bag is empty
          </h2>
          <p className="text-sm text-[#5C645E] max-w-md mx-auto">
            Explore authentic Pakistani kurtas, Charsadda chappals, Multani pottery, and Hunza delicacies.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/shop"
              className="px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
            >
              Browse Shop
            </Link>
            <Link
              to="/bundles"
              className="px-6 py-3 rounded-full bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] text-sm font-bold"
            >
              View Gift Bundles
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Items */}
          <div className="min-w-0 lg:col-span-7 space-y-4">
            {/* Free Delivery Progress */}
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4">
              <div className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-[#141A16] mb-2">
                <Truck className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
                {remainingForFree === 0 ? (
                  <span className="text-[#0B5D3B]">
                    Unlocked <strong>FREE Nationwide Standard Delivery</strong> (orders of{' '}
                    {formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more post-discount)!
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatPrice(remainingForFree, currency)}</strong> more for Free Delivery on orders of{' '}
                    {formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more — otherwise{' '}
                    {formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} standard shipping
                  </span>
                )}
              </div>
              <div className="h-2 rounded-full bg-[#E2DAC9] overflow-hidden">
                <div
                  className="h-full bg-[#0B5D3B] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                className="rounded-2xl bg-white border border-[#E7E0D0] p-4 flex gap-4"
              >
                <Link
                  to={`/product/${item.product.slug}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F2EFE7] shrink-0"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="text-sm sm:text-base font-bold text-[#141A16] hover:text-[#0B5D3B] line-clamp-1"
                    >
                      {item.product.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.product.id, item.selectedSize, item.selectedColor)
                      }
                      className="text-[#6B736C] hover:text-[#B42318] p-1.5 cursor-pointer shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#5C645E] mt-0.5">
                    {`${formatSelectedSizeLabel(item.product, item.selectedSize)} • ${item.selectedColor} • ${item.product.originCity}`}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-xl bg-[#FAF8F3] border border-[#DED6C4]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(
                            item.product.id,
                            item.selectedSize,
                            item.selectedColor,
                            -1
                          )
                        }
                        className="w-8 h-8 flex items-center justify-center text-[#141A16] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(
                            item.product.id,
                            item.selectedSize,
                            item.selectedColor,
                            1
                          )
                        }
                        className="w-8 h-8 flex items-center justify-center text-[#141A16] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm sm:text-base font-extrabold text-[#141A16]">
                      {formatPrice(item.unitPricePKR * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Gift Wrap Option */}
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4 space-y-2.5">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="mt-1 accent-[#0B5D3B] w-4 h-4 cursor-pointer"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#141A16] inline-flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[#85580A]" />
                      Khaas Heritage Gift Box &amp; Ribbon
                    </span>
                    <span className="text-xs font-bold text-[#0B5D3B]">
                      {isFreeGiftWrap ? 'FREE' : `+${formatPrice(GIFT_WRAP_FEE_PKR, currency)}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C645E] mt-0.5">
                    Includes textured emerald-gold sleeve &amp; greeting card. Fee: {formatPrice(GIFT_WRAP_FEE_PKR, currency)} (free above {formatPrice(GIFT_WRAP_FREE_THRESHOLD_PKR, currency)}).
                  </p>
                </div>
              </label>

              {giftWrap && (
                <input
                  type="text"
                  maxLength={120}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Optional gift note (e.g. Eid Mubarak from Lahore!)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                />
              )}
            </div>

            {/* Complementary Add-ons */}
            {upsellItems.length > 0 && (
              <div className="rounded-2xl bg-[#F4F0E6] border border-[#E7E0D0] p-4 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4A524C]">
                  Pairs Well With Your Bag
                </p>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {upsellItems.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-2.5 bg-white rounded-xl p-2.5 border border-[#E7E0D0]"
                    >
                      <img
                        src={u.image}
                        alt={u.name}
                        className="w-11 h-11 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#141A16] truncate">{u.name}</p>
                        <p className="text-[11px] font-semibold text-[#0B5D3B]">
                          {formatPrice(u.pricePKR, currency)}
                        </p>
                      </div>
                      {u.sizes.length === 1 ? (
                        <button
                          type="button"
                          onClick={() => addToCart(u)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#141A16] hover:bg-[#0B5D3B] text-white text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          + Add
                        </button>
                      ) : (
                        <Link
                          to={`/product/${u.slug}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#141A16] hover:bg-[#0B5D3B] text-white text-[11px] font-bold shrink-0"
                        >
                          Select
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Summary & Promo */}
          <aside className="min-w-0 lg:col-span-5 rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-6 shadow-xs space-y-4 lg:sticky lg:top-24">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
              Order Summary
            </h2>

            {promoCode ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-xs">
                  <span className="font-bold text-[#0B5D3B] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    {promoCode} ({PROMO_CODES[promoCode]?.label})
                  </span>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="font-bold text-[#B42318] hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                {promoNote && (
                  <p className="text-[11px] text-[#5C645E] flex items-start gap-1.5 px-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{promoNote}</span>
                  </p>
                )}
              </div>
            ) : (
              <div>
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError('');
                    }}
                    placeholder="Have a promo code?"
                    aria-label="Promo code"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-medium uppercase outline-none focus:border-[#0B5D3B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoError && (
                  <p className="text-xs font-semibold text-[#B42318] mt-1.5">{promoError}</p>
                )}
              </div>
            )}

            <div className="space-y-2 text-sm pt-2 border-t border-[#F2EDE2]">
              <div className="flex justify-between text-[#5C645E]">
                <span>Items Subtotal</span>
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
                    {giftWrapFee === 0 ? 'FREE' : formatPrice(giftWrapFee, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#5C645E]">
                <span>Standard Delivery</span>
                <span className="font-semibold text-[#0B5D3B]">
                  {remainingForFree === 0
                    ? 'FREE'
                    : `${formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} (at checkout)`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#141A16] pt-3 border-t border-[#F2EDE2]">
                <span>Subtotal (before delivery)</span>
                <span>{formatPrice(netSubtotal, currency)}</span>
              </div>
              {currency === 'USD' && (
                <p className="text-[11px] text-[#5C645E]">
                  Orders are billed in PKR ({formatPrice(netSubtotal, 'PKR')} before delivery).
                </p>
              )}
            </div>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 transition-all"
            >
              Proceed to Pakistani Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};
