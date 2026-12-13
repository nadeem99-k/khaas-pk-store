import React, { useState } from 'react';
import { ArrowLeft, Check, Gift, ShoppingBag, Sparkles } from 'lucide-react';
import { BUNDLE_OFFERS } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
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

interface BundleDetailPageProps {
  bundleId: string;
}

export const BundleDetailPage: React.FC<BundleDetailPageProps> = ({ bundleId }) => {
  const { products, currency, addBundleToCart } = useStore();
  const bundle = BUNDLE_OFFERS.find((b) => b.id === bundleId);

  const [selections, setSelections] = useState<
    Record<string, { size: string; color: string }>
  >({});
  const [error, setError] = useState('');

  if (!bundle) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <SeoHead
          title="Bundle Not Found | Khaas.pk"
          description="Gift bundle not found."
          canonicalPath={`/bundles/${bundleId}`}
          noindex
        />
        <h1 className="font-serif-editorial text-3xl font-bold text-[#141A16]">
          Bundle Not Found
        </h1>
        <Link
          to="/bundles"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse Gift Bundles
        </Link>
      </div>
    );
  }

  const bundleProducts = bundle.productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const getChoice = (prod: Product) => {
    const saved = selections[prod.id];
    const requiresExplicit =
      (prod.category === 'fashion' || prod.category === 'footwear') && prod.sizes.length > 1;
    return {
      size: saved?.size ?? (requiresExplicit ? '' : prod.sizes[0]),
      color: saved?.color ?? (prod.colors[0]?.label || 'Standard'),
    };
  };

  const combinedPKR = bundleProducts.reduce((sum, p) => {
    const ch = getChoice(p);
    return sum + getVariantPricePKR(p, ch.size || p.sizes[0]);
  }, 0);
  const bundleDiscount = Math.round((combinedPKR * bundle.discountPercent) / 100);
  const finalPKR = combinedPKR - bundleDiscount;

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Gift Bundles', to: '/bundles' },
    { label: bundle.title },
  ];

  const handleAdd = () => {
    const missing = bundleProducts.filter((p) => !getChoice(p).size);
    if (missing.length > 0) {
      setError(`Please select a size for ${missing.map((m) => m.name).join(' & ')}.`);
      return;
    }
    setError('');
    addBundleToCart(
      bundleProducts.map((p) => {
        const ch = getChoice(p);
        return { productId: p.id, size: ch.size, color: ch.color };
      }),
      bundle.title
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <SeoHead
        title={`${bundle.title} (${bundle.badge}) | Khaas.pk`}
        description={bundle.subtitle}
        canonicalPath={`/bundles/${bundle.id}`}
        ogImage={bundleProducts[0]?.image}
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'Offer',
            name: bundle.title,
            priceCurrency: 'PKR',
            price: finalPKR,
            url: `${SITE_URL}/bundles/${bundle.id}`,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C8922A]/15 text-[#85580A] text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            {bundle.badge}
          </span>
          <span lang="ur" dir="rtl" className="text-sm font-medium text-[#5C645E]">
            {bundle.urduTitle}
          </span>
        </div>

        <div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16]">
            {bundle.title}
          </h1>
          <p className="text-sm text-[#5C645E] mt-1.5">{bundle.subtitle}</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {bundleProducts.map((prod) => {
            const ch = getChoice(prod);
            const itemPrice = getVariantPricePKR(prod, ch.size || prod.sizes[0]);
            return (
              <div
                key={prod.id}
                className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-3.5 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <Link
                    to={`/product/${prod.slug}`}
                    className="block aspect-square rounded-xl overflow-hidden bg-[#EAE2D1] mb-2.5"
                  >
                    <OptimizedImage
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <Link
                    to={`/product/${prod.slug}`}
                    className="font-bold text-sm text-[#141A16] hover:text-[#0B5D3B] flex items-start gap-1.5"
                  >
                    <Check className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
                    <span>{prod.name}</span>
                  </Link>
                  <p className="text-xs font-bold text-[#0B5D3B] mt-1">
                    {formatPrice(itemPrice, currency)}
                  </p>
                </div>

                <div className="space-y-2">
                  <select
                    value={ch.size}
                    onChange={(e) => {
                      setSelections((prev) => ({
                        ...prev,
                        [prod.id]: { ...ch, size: e.target.value },
                      }));
                      setError('');
                    }}
                    aria-label={`Select size for ${prod.name}`}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs font-semibold outline-none focus:border-[#0B5D3B]"
                  >
                    {(prod.category === 'fashion' || prod.category === 'footwear') &&
                      prod.sizes.length > 1 && <option value="">Select Size *</option>}
                    {prod.sizes.map((s) => {
                      const st = getSizeStock(prod, s);
                      const delta = prod.sizePriceDeltaPKR?.[s] || 0;
                      const stitched = isStitchedVariant(prod, s);
                      const baseLabel = stitched
                        ? formatSelectedSizeLabel(prod, s).replace(/^Stitched \((.+)\)$/, 'Stitched $1')
                        : s;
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
                    onChange={(e) => {
                      setSelections((prev) => ({
                        ...prev,
                        [prod.id]: { ...ch, color: e.target.value },
                      }));
                    }}
                    aria-label={`Select color for ${prod.name}`}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs font-semibold outline-none focus:border-[#0B5D3B]"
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

        {error && (
          <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-4 py-2.5 rounded-xl">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E7E0D0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#5C645E]">
              Bundle Price (Save {formatPrice(bundleDiscount, currency)})
            </p>
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-[#0B5D3B]">
                {formatPrice(finalPKR, currency)}
              </span>
              <span className="text-sm text-[#5C645E] line-through">
                {formatPrice(combinedPKR, currency)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            Add Complete Set to Bag
          </button>
        </div>

        <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-4 flex items-center gap-2.5 text-xs text-[#4A524C]">
          <Gift className="w-4 h-4 text-[#85580A] shrink-0" />
          <span>
            Includes automatic bundle savings and free nationwide shipping (promo codes do not stack with bundle sets).
          </span>
        </div>
      </div>
    </div>
  );
};
