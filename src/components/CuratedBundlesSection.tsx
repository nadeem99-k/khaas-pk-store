import React from 'react';
import { Gift, ShoppingBag, Sparkles, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BUNDLE_OFFERS } from '../data/storeData';
import { formatPrice } from '../utils/currency';
import { Product } from '../types';

export const CuratedBundlesSection: React.FC = () => {
  const { products, currency, addBundleToCart, setQuickViewProduct } = useStore();

  return (
    <section id="bundles-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B] flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-[#C8922A]" />
            Khaas Tohfa • Value Bundles
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-0.5">
            Curated Pakistani Gift &amp; Festive Sets
          </h2>
          <p className="text-sm text-[#5C645E] mt-1">
            Bundle handcrafted icons together and unlock automatic multi-piece savings + free nationwide shipping.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {BUNDLE_OFFERS.map((bundle) => {
          const bundleProducts = bundle.productIds
            .map((id) => products.find((p) => p.id === id))
            .filter((p): p is Product => Boolean(p));

          const combinedPKR = bundleProducts.reduce((s, p) => s + p.pricePKR, 0);
          const bundleDiscount = Math.round((combinedPKR * bundle.discountPercent) / 100);
          const finalBundlePKR = combinedPKR - bundleDiscount;
          const allInStock = bundleProducts.every((p) => p.stock > 0);

          return (
            <div
              key={bundle.id}
              className="rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-6 shadow-xs hover:shadow-xl hover:border-[#0B5D3B]/35 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C8922A]/15 text-[#9C6C15] text-[11px] font-extrabold">
                    <Sparkles className="w-3 h-3" />
                    {bundle.badge}
                  </span>
                  <span className="text-xs font-medium text-[#6B736C]">{bundle.urduTitle}</span>
                </div>

                <h3 className="font-serif-editorial text-2xl font-bold text-[#141A16] leading-tight">
                  {bundle.title}
                </h3>
                <p className="text-xs text-[#5C645E] mt-1.5 leading-relaxed">
                  {bundle.subtitle}
                </p>

                {/* 3 Product Thumbnails */}
                <div className="grid grid-cols-3 gap-2.5 mt-4">
                  {bundleProducts.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => setQuickViewProduct(prod)}
                      className="group text-left rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-1.5 hover:border-[#0B5D3B]/40 transition-all cursor-pointer"
                      title={`Inspect ${prod.name}`}
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-white">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <p className="text-[11px] font-bold text-[#141A16] truncate mt-1.5 px-0.5">
                        {prod.name}
                      </p>
                      <p className="text-[10px] text-[#0B5D3B] font-semibold px-0.5">
                        {prod.originCity}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Included Checklist */}
                <ul className="mt-4 space-y-1.5">
                  {bundleProducts.map((prod) => (
                    <li key={prod.id} className="flex items-center justify-between text-xs text-[#4B544E]">
                      <span className="flex items-center gap-1.5 truncate pr-2">
                        <Check className="w-3.5 h-3.5 text-[#0B5D3B] shrink-0" />
                        <span className="truncate">{prod.name}</span>
                      </span>
                      <span className="font-semibold text-[#141A16] shrink-0">
                        {formatPrice(prod.pricePKR, currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Pricing & CTA */}
              <div className="mt-5 pt-4 border-t border-[#F2EDE2]">
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <p className="text-[11px] text-[#6B736C] font-medium">
                      Bundle Price (Save {formatPrice(bundleDiscount, currency)})
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-extrabold text-[#0B5D3B]">
                        {formatPrice(finalBundlePKR, currency)}
                      </span>
                      <span className="text-xs text-[#8E958F] line-through">
                        {formatPrice(combinedPKR, currency)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#0B5D3B] bg-[#0B5D3B]/10 px-2.5 py-1 rounded-full">
                    Free Ship
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!allInStock}
                  onClick={() => addBundleToCart(bundle.productIds, bundle.title)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {allInStock ? 'Add Complete Set to Bag' : 'Bundle Item Sold Out'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
