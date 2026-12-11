import React, { useEffect, useState } from 'react';
import { Flame, Clock, ShoppingBag, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, getDiscountPercent } from '../utils/currency';

export const FlashSaleBanner: React.FC = () => {
  const { products, currency, addToCart, setQuickViewProduct } = useStore();
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 5 * 3600 + 42 * 60 + 18));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const flashProducts = products.filter(
    (p) => p.badge === 'Flash Deal' || p.badge === 'Best Seller'
  ).slice(0, 3);

  return (
    <section id="flash-sale" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#141A16] via-[#17281F] to-[#0B5D3B] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8922A]/20 border border-[#C8922A]/40 text-[#F4C465] text-xs font-bold uppercase tracking-wider mb-2">
              <Flame className="w-3.5 h-3.5 fill-[#F4C465]" />
              Aaj Ki Khaas Offer • Flash Sale
            </div>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold">
              Limited-Batch Pakistani Signatures
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-emerald-100">
              <Clock className="w-4 h-4 text-[#F4C465]" />
              <span>Ends in:</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-sm sm:text-base font-bold">
              <span className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/15">
                {hours}h
              </span>
              <span>:</span>
              <span className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/15">
                {mins}m
              </span>
              <span>:</span>
              <span className="px-2.5 py-1.5 rounded-lg bg-[#C8922A] text-[#141A16]">
                {secs}s
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 grid md:grid-cols-3 gap-4">
          {flashProducts.map((product) => {
            const discount = getDiscountPercent(product.pricePKR, product.originalPricePKR);
            const claimedPct = Math.min(92, Math.max(55, Math.round((product.soldCount % 100) * 0.4 + 55)));

            return (
              <div
                key={product.id}
                className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 flex gap-3.5 items-center hover:bg-white/15 transition-colors"
              >
                <div
                  onClick={() => setQuickViewProduct(product)}
                  className="w-24 h-24 rounded-xl overflow-hidden bg-white shrink-0 cursor-pointer relative group"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {discount && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#C8922A] text-[#141A16] text-[10px] font-extrabold">
                      -{discount}%
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-emerald-200 font-medium">
                    {product.originCity}
                  </p>
                  <h3
                    onClick={() => setQuickViewProduct(product)}
                    className="text-sm font-bold text-white truncate cursor-pointer hover:text-[#F4C465]"
                  >
                    {product.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-base font-extrabold text-[#F4C465]">
                      {formatPrice(product.pricePKR, currency)}
                    </span>
                    {product.originalPricePKR && (
                      <span className="text-xs text-stone-300 line-through">
                        {formatPrice(product.originalPricePKR, currency)}
                      </span>
                    )}
                  </div>

                  {/* Stock progress bar */}
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] text-emerald-100 mb-1">
                      <span>{claimedPct}% claimed</span>
                      <span>Only {product.stock} left</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F4C465]"
                        style={{ width: `${claimedPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      onClick={() => addToCart(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-white text-[#141A16] hover:bg-[#F4C465] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Grab Deal
                    </button>
                    <button
                      onClick={() => setQuickViewProduct(product)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                      aria-label="Quick view"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
