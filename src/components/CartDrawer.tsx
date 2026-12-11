import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Tag,
  Truck,
  ArrowRight,
  Sparkles,
  Gift,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useRouter } from '../context/RouterContext';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  PROMO_CODES,
} from '../data/storeData';
import { formatPrice } from '../utils/currency';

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
    applyPromoCode,
    removePromoCode,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
  } = useStore();
  const { navigate } = useRouter();

  const [promoInput, setPromoInput] = useState('');

  if (!isCartOpen) return null;

  const afterDiscount = Math.max(0, cartSubtotalPKR - discountPKR);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - afterDiscount);
  const progressPct = Math.min(
    100,
    Math.round((afterDiscount / FREE_DELIVERY_THRESHOLD_PKR) * 100)
  );
  const isFreeGiftWrap = afterDiscount >= GIFT_WRAP_FREE_THRESHOLD_PKR;
  const giftWrapFee = giftWrap ? (isFreeGiftWrap ? 0 : GIFT_WRAP_FEE_PKR) : 0;
  const netSubtotal = afterDiscount + giftWrapFee;

  const cartIds = new Set(cart.map((c) => c.product.id));
  const upsellItems = products
    .filter((p) => !cartIds.has(p.id) && p.pricePKR <= 4600 && p.stock > 0)
    .slice(0, 2);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyPromoCode(promoInput)) {
      setPromoInput('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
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
              <p className="text-xs text-[#6B736C]">
                {cart.reduce((s, i) => s + i.quantity, 0)} items • COD Eligible
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-full hover:bg-[#EFEAE0] text-[#141A16] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#0B5D3B]/5 border-b border-[#E7E0D0]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#141A16] mb-1.5">
              <Truck className="w-4 h-4 text-[#0B5D3B]" />
              {remainingForFree === 0 ? (
                <span className="text-[#0B5D3B]">
                  Mubarak! You unlocked <strong>FREE Nationwide Delivery</strong>!
                </span>
              ) : (
                <span>
                  Add <strong>{formatPrice(remainingForFree, currency)}</strong> more for Free Delivery across Pakistan
                </span>
              )}
            </div>
            <div className="h-1.5 rounded-full bg-[#E2DAC9] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0B5D3B] transition-all duration-300"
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
                <ShoppingBag className="w-7 h-7 text-[#6B736C]" />
              </div>
              <p className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#6B736C] mt-1 max-w-xs">
                Explore authentic Pakistani lawn, Peshawari chappals, Sindhi Ajrak, Multani pottery, and artisanal gourmet boxes.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-semibold hover:bg-[#08472D] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                  className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 flex gap-3.5 shadow-2xs"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-xl object-cover bg-[#F2EFE7] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#141A16] leading-snug line-clamp-2">
                        {item.product.name}
                      </h3>
                      <button
                        onClick={() =>
                          removeFromCart(
                            item.product.id,
                            item.selectedSize,
                            item.selectedColor
                          )
                        }
                        className="text-[#8E958F] hover:text-[#B42318] p-1 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-[11px] text-[#6B736C] mt-0.5">
                      {item.selectedSize} • {item.selectedColor}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-lg border border-[#DED6C4] bg-[#FAF8F3]">
                        <button
                          onClick={() =>
                            updateCartQty(
                              item.product.id,
                              item.selectedSize,
                              item.selectedColor,
                              -1
                            )
                          }
                          className="p-1.5 text-[#141A16] hover:bg-[#EFEAE0] rounded-l-lg cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateCartQty(
                              item.product.id,
                              item.selectedSize,
                              item.selectedColor,
                              1
                            )
                          }
                          className="p-1.5 text-[#141A16] hover:bg-[#EFEAE0] rounded-r-lg cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-[#141A16]">
                        {formatPrice(item.product.pricePKR * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Gift Wrap & Eid / Greeting Card */}
              <div className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 space-y-2.5">
                <label className="flex items-start justify-between gap-3 cursor-pointer">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#0B5D3B] cursor-pointer"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#141A16] flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-[#C8922A]" />
                        Khaas Heritage Gift Box &amp; Greeting Card
                      </p>
                      <p className="text-[11px] text-[#6B736C]">
                        Ribbon-tied emerald box + handwritten Urdu/English note
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#0B5D3B] shrink-0">
                    {isFreeGiftWrap ? 'FREE' : formatPrice(GIFT_WRAP_FEE_PKR, currency)}
                  </span>
                </label>

                {giftWrap && (
                  <input
                    type="text"
                    maxLength={140}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write your Eid / Wedding / Gift message..."
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                  />
                )}
              </div>

              {/* Add-on Recommendations */}
              {upsellItems.length > 0 && (
                <div className="pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C645E] mb-2">
                    Complete Your Order (Under {formatPrice(4600, currency)})
                  </p>
                  <div className="space-y-2">
                    {upsellItems.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E7E0D0]"
                      >
                        <img
                          src={u.image}
                          alt={u.name}
                          className="w-11 h-11 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#141A16] truncate">{u.name}</p>
                          <p className="text-[11px] font-semibold text-[#0B5D3B]">
                            {formatPrice(u.pricePKR, currency)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(u)}
                          className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] hover:bg-[#0B5D3B] hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E7E0D0] space-y-4">
            {/* Promo Code */}
            {promoCode ? (
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#0B5D3B]/10 border border-[#0B5D3B]/20 text-xs">
                <span className="font-bold text-[#0B5D3B] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {promoCode} ({PROMO_CODES[promoCode]?.label})
                </span>
                <button
                  onClick={removePromoCode}
                  className="text-[#B42318] font-semibold hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div>
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. PAKISTAN10)"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-medium outline-none focus:border-[#0B5D3B] uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <Sparkles className="w-3 h-3 text-[#C8922A]" />
                  <span className="text-[11px] text-[#6B736C]">Try:</span>
                  {Object.keys(PROMO_CODES).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => applyPromoCode(code)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] text-[#0B5D3B] cursor-pointer"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1.5 text-sm">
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
                    {giftWrapFee === 0 ? 'FREE' : formatPrice(giftWrapFee, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#5C645E]">
                <span>Nationwide Delivery</span>
                <span className="font-semibold text-[#0B5D3B]">
                  {remainingForFree === 0 ? 'FREE' : 'Calculated at checkout'}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#141A16] pt-2 border-t border-[#F2EDE2]">
                <span>Estimated Total</span>
                <span>{formatPrice(netSubtotal, currency)}</span>
              </div>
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
