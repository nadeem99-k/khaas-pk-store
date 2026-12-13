import React, { useState } from 'react';
import { Gift, ShoppingBag, Sparkles, Check, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { BUNDLE_OFFERS } from '../data/storeData';
import { Product } from '../types';
import {
  formatPrice,
  formatSelectedSizeLabel,
  getSizeStock,
  getVariantPricePKR,
  isStitchedVariant,
} from '../utils/currency';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { OptimizedImage } from '../components/OptimizedImage';

export const BundlesPage: React.FC = () => {
  const { products, currency, addBundleToCart } = useStore();

  // Map of `${bundleId}:${productId}` -> { size, color }
  const [selections, setSelections] = useState<
    Record<string, { size: string; color: string }>
  >({});
  const [bundleErrors, setBundleErrors] = useState<Record<string, string>>({});

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Gift Bundles' },
  ];

  const getItemChoice = (bundleId: string, prod: Product) => {
    const key = `${bundleId}:${prod.id}`;
    const saved = selections[key];
    const requiresExplicitApparelSize =
      prod.category === 'fashion' || prod.category === 'footwear';
    return {
      size:
        saved?.size ??
        (!requiresExplicitApparelSize || prod.sizes.length === 1 ? prod.sizes[0] : ''),
      color: saved?.color ?? (prod.colors[0]?.label || 'Standard'),
    };
  };

  const setItemChoice = (
    bundleId: string,
    prodId: string,
    patch: Partial<{ size: string; color: string }>
  ) => {
    const key = `${bundleId}:${prodId}`;
    setSelections((prev) => {
      const curr = prev[key] || { size: '', color: '' };
      return { ...prev, [key]: { ...curr, ...patch } };
    });
    setBundleErrors((prev) => ({ ...prev, [bundleId]: '' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Pakistani Festive Gift Bundles & Hampers (Save Up to 15%) | Khaas.pk"
        description="Save up to 15% on curated Pakistani gift sets — Jummah Gentlemen's Trio, Lahore & Rohi Festive Duo, and Mehmaan Nawazi Heritage Hamper with free delivery."
        canonicalPath="/bundles"
        keywords="Pakistani gift hampers, Eid gift sets Pakistan, Mehmaan Nawazi hamper, Khaas.pk bundles"
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'OfferCatalog',
            name: 'Khaas.pk Curated Pakistani Gift Bundles',
            url: `${SITE_URL}/bundles`,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="max-w-2xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B] flex items-center gap-1.5">
          <Gift className="w-3.5 h-3.5 text-[#85580A]" />
          Khaas Tohfa • Value Bundles
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          Curated Pakistani Gift &amp; Festive Sets
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2">
          Choose exact sizes and colors for each piece in your set to unlock automatic bundle savings and free nationwide shipping. (Note: promo codes do not stack on bundle sets.)
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {BUNDLE_OFFERS.map((bundle) => {
          const bundleProducts = bundle.productIds
            .map((id) => products.find((p) => p.id === id))
            .filter((p): p is Product => Boolean(p));

          const combinedPKR = bundleProducts.reduce((sum, prod) => {
            const ch = getItemChoice(bundle.id, prod);
            return sum + getVariantPricePKR(prod, ch.size || prod.sizes[0]);
          }, 0);
          const bundleDiscount = Math.round((combinedPKR * bundle.discountPercent) / 100);
          const finalBundlePKR = combinedPKR - bundleDiscount;
          const allInStock = bundleProducts.every((p) => p.stock > 0);
          const err = bundleErrors[bundle.id];

          const handleAddBundle = () => {
            const missing = bundleProducts.filter((p) => {
              const ch = getItemChoice(bundle.id, p);
              return !ch.size;
            });
            if (missing.length > 0) {
              setBundleErrors((prev) => ({
                ...prev,
                [bundle.id]: `Please select a size for ${missing.map((m) => m.name).join(' & ')}.`,
              }));
              return;
            }
            const payload = bundleProducts.map((p) => {
              const ch = getItemChoice(bundle.id, p);
              return {
                productId: p.id,
                size: ch.size,
                color: ch.color || p.colors[0]?.label || 'Standard',
              };
            });
            addBundleToCart(payload, bundle.title);
          };

          return (
            <article
              key={bundle.id}
              className="min-w-0 rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-6 shadow-xs hover:shadow-xl hover:border-[#0B5D3B]/35 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C8922A]/15 text-[#85580A] text-[11px] font-extrabold">
                    <Sparkles className="w-3 h-3" />
                    {bundle.badge}
                  </span>
                  <span className="text-xs font-medium text-[#5C645E]">{bundle.urduTitle}</span>
                </div>

                <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16] leading-tight">
                  <Link to={`/bundles/${bundle.id}`} className="hover:text-[#0B5D3B]">
                    {bundle.title}
                  </Link>
                </h2>
                <p className="text-xs text-[#5C645E] mt-1.5 leading-relaxed">
                  {bundle.subtitle}
                </p>

                <div className="grid grid-cols-3 gap-2.5 mt-4">
                  {bundleProducts.map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      className="group text-left rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-1.5 hover:border-[#0B5D3B]/40 transition-all"
                      title={`View ${prod.name}`}
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-[#EAE2D1]">
                        <OptimizedImage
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
                    </Link>
                  ))}
                </div>

                {/* Explicit Variant Pickers per Bundle Item */}
                <div className="mt-4 space-y-2.5">
                  {bundleProducts.map((prod) => {
                    const ch = getItemChoice(bundle.id, prod);
                    const itemPrice = getVariantPricePKR(prod, ch.size || prod.sizes[0]);
                    return (
                      <div
                        key={prod.id}
                        className="rounded-xl bg-[#FAF8F3] border border-[#EAE2D1] p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <Link
                            to={`/product/${prod.slug}`}
                            className="flex items-center gap-1.5 font-bold text-[#141A16] hover:text-[#0B5D3B] truncate pr-2"
                          >
                            <Check className="w-3.5 h-3.5 text-[#0B5D3B] shrink-0" />
                            <span className="truncate">{prod.name}</span>
                          </Link>
                          <span className="font-semibold text-[#141A16] shrink-0">
                            {formatPrice(itemPrice, currency)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={ch.size}
                            onChange={(e) =>
                              setItemChoice(bundle.id, prod.id, { size: e.target.value })
                            }
                            aria-label={`Select size for ${prod.name}`}
                            className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#DED6C4] text-[11px] font-semibold outline-none focus:border-[#0B5D3B]"
                          >
                            {(prod.category === 'fashion' || prod.category === 'footwear') &&
                              prod.sizes.length > 1 && <option value="">Select Size *</option>}
                            {prod.sizes.map((s) => {
                              const st = getSizeStock(prod, s);
                              const delta = prod.sizePriceDeltaPKR?.[s] || 0;
                              const stitched = isStitchedVariant(prod, s);
                              const baseLabel = stitched ? formatSelectedSizeLabel(prod, s).replace(/^Stitched \((.+)\)$/, 'Stitched $1') : s;
                              const optLabel =
                                st <= 0
                                  ? `${baseLabel} (Out)`
                                  : delta > 0
                                  ? `${baseLabel} (+${formatPrice(delta, currency)})`
                                  : baseLabel;
                              return (
                                <option key={s} value={s} disabled={st <= 0}>
                                  {optLabel}
                                </option>
                              );
                            })}
                          </select>

                          <select
                            value={ch.color}
                            onChange={(e) =>
                              setItemChoice(bundle.id, prod.id, { color: e.target.value })
                            }
                            aria-label={`Select color for ${prod.name}`}
                            className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#DED6C4] text-[11px] font-semibold outline-none focus:border-[#0B5D3B]"
                          >
                            {prod.colors.map((c) => (
                              <option key={c.label} value={c.label}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F2EDE2]">
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <p className="text-[11px] text-[#5C645E] font-medium">
                      Bundle Price (Save {formatPrice(bundleDiscount, currency)})
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-extrabold text-[#0B5D3B]">
                        {formatPrice(finalBundlePKR, currency)}
                      </span>
                      <span className="text-xs text-[#5C645E] line-through">
                        {formatPrice(combinedPKR, currency)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#0B5D3B] bg-[#0B5D3B]/10 px-2.5 py-1 rounded-full">
                    Free Ship
                  </span>
                </div>

                {err && (
                  <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3 py-2 rounded-xl mb-2.5">
                    {err}
                  </p>
                )}

                <button
                  type="button"
                  disabled={!allInStock}
                  onClick={handleAddBundle}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{allInStock ? 'Add Complete Set to Bag' : 'Bundle Item Sold Out'}</span>
                </button>
                <Link
                  to={`/bundles/${bundle.id}`}
                  className="block text-center text-xs font-bold text-[#0B5D3B] hover:underline mt-2.5"
                >
                  View Bundle Breakdown →
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 rounded-3xl bg-[#0B5D3B] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-2xl font-bold">
            Want to build your own custom gift box?
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1">
            Add any items to your bag and toggle “Heritage Gift Box” in your Shopping Bag or Checkout.
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C8922A] hover:bg-[#B27F1F] text-white text-sm font-bold shrink-0"
        >
          <span>Shop Individual Items</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
