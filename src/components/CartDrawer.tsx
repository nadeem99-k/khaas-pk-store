import React, { useEffect, useState } from 'react';
import {
  X,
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
import { Link, useRouter } from '../context/RouterContext';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE_PKR,
} from '../data/storeData';
import { formatPrice, formatSelectedSizeLabel } from '../utils/currency';
import { OptimizedImage } from './OptimizedImage';

export const CartDrawer: React.FC = () => {
  const {
    products,
    cart,
    isCartOpen,
    setIsCartOpen,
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
  const { navigate } = useRouter();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
  const afterDiscount = Math.max(0, cartSubtotalPKR - discountPKR);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - afterDiscount);

  // Always call hooks unconditionally above any early return (fixes React #310 crash)
  useEffect(() => {
    setPromoError('');
  }, [totalQty, cartSubtotalPKR, discountPKR, promoCode]);

  if (!isCartOpen) return null;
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
    .slice(0, 2);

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
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="w-full max-w-md bg-[#FAF8F3] h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-[#E7E0D0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E7E0D0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-[#141A16]">Your Shopping Bag</h2>
              <p className="text-xs text-[#5C645E]">
                {`${totalQty} ${totalQty === 1 ? 'item' : 'items'} • ${
                  remainingForFree === 0
                    ? 'Free shipping unlocked'
                    : `Standard shipping ${formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)}`
                }`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-[#EFEAE0] text-[#141A16] flex items-center justify-center cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#0B5D3B]/5 border-b border-[#E7E0D0]">
            <div className="flex items-start gap-2 text-xs font-semibold text-[#141A16] mb-1.5">
              <Truck className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
              {remainingForFree === 0 ? (
                <span className="text-[#0B5D3B]">
                  Unlocked <strong>FREE Standard Delivery</strong> (orders of{' '}
                  {formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more after discounts)!
                </span>
              ) : (
                <span>
                  Add <strong>{formatPrice(remainingForFree, currency)}</strong> more for Free Delivery on orders of{' '}
                  {formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more — otherwise{' '}
                  {formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} flat nationwide
                </span>
              )}
            </div>
            <div className="h-1.5 rounded-full bg-[#E2DAC9] overflow-hidden">
              <div
                className="h-full bg-[#0B5D3B] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#EFEAE0] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#5C645E]" />
              </div>
              <p className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#5C645E] mt-1 max-w-xs">
                Explore authentic Pakistani kurtas, Charsadda chappals, Multani pottery, and Hunza delicacies.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-semibold cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                  className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 flex gap-3.5"
                >
                  <Link
                    to={`/product/${item.product.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2EFE7] shrink-0 block"
                  >
                    <OptimizedImage
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.product.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-bold text-[#141A16] hover:text-[#0B5D3B] line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.product.id, item.selectedSize, item.selectedColor)
                        }
                        className="text-[#6B736C] hover:text-[#B42318] p-1 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#5C645E] mt-0.5">
                      {`${formatSelectedSizeLabel(item.product, item.selectedSize)} • ${item.selectedColor}`}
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
                        <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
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

                      <span className="text-sm font-extrabold text-[#141A16]">
                        {formatPrice(item.unitPricePKR * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Heritage Gift Wrap Option */}
              <div className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 space-y-2.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-0.5 accent-[#0B5D3B] w-4 h-4 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#141A16] flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-[#85580A]" />
                        Heritage Gift Box &amp; Ribbon
                      </span>
                      <span className="text-[11px] font-bold text-[#0B5D3B]">
                        {isFreeGiftWrap
                          ? 'FREE'
                          : `+${formatPrice(GIFT_WRAP_FEE_PKR, currency)}`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C645E] mt-0.5">
                      Emerald-gold sleeve &amp; handwritten card. Fee: {formatPrice(GIFT_WRAP_FEE_PKR, currency)} (free on orders of{' '}
                      {formatPrice(GIFT_WRAP_FREE_THRESHOLD_PKR, currency)} or more).
                    </p>
                  </div>
                </label>

                {giftWrap && (
                  <input
                    type="text"
                    maxLength={120}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Optional gift note (e.g. Eid Mubarak!)"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                  />
                )}
              </div>

              {/* Complementary Add-ons */}
              {upsellItems.length > 0 && (
                <div className="rounded-2xl bg-[#F4F0E6] border border-[#E7E0D0] p-3.5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A524C]">
                    Pairs Well With Your Bag
                  </p>
                  {upsellItems.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-2.5 bg-white rounded-xl p-2 border border-[#E7E0D0]"
                    >
                      <img
                        src={u.image}
                        alt={u.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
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
                          className="px-2.5 py-1.5 rounded-lg bg-[#141A16] hover:bg-[#0B5D3B] text-white text-[11px] font-bold cursor-pointer"
                        >
                          + Add
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setIsCartOpen(false);
                            navigate(`/product/${u.slug}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#141A16] hover:bg-[#0B5D3B] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Select
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E7E0D0] space-y-3.5">
            {promoCode ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-xs">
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
                  <p className="text-[11px] text-[#5C645E] flex items-center gap-1 px-1">
                    <Info className="w-3 h-3 shrink-0" />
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
                    placeholder="Enter promo code"
                    aria-label="Promo code"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-medium uppercase outline-none focus:border-[#0B5D3B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoError && (
                  <p className="text-[11px] font-semibold text-[#B42318] mt-1">{promoError}</p>
                )}
              </div>
            )}

            <div className="space-y-1.5 text-sm">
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
                    : `${formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} at checkout`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#141A16] pt-2 border-t border-[#F2EDE2]">
                <span>Subtotal (before delivery)</span>
                <span>{formatPrice(netSubtotal, currency)}</span>
              </div>
              {currency === 'USD' && (
                <p className="text-[11px] text-[#5C645E]">
                  Final payment is billed in PKR ({formatPrice(netSubtotal, 'PKR')} before delivery).
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] text-[#141A16] font-bold text-xs sm:text-sm transition-all cursor-pointer"
              >
                View Full Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#0B5D3B]/20 transition-all cursor-pointer"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
