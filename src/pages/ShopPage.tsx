import React, { useEffect, useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  Check,
  RotateCcw,
  Clock,
  Search,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import { CATEGORIES, ORIGIN_CITIES } from '../data/storeData';
import { CategoryId, Product } from '../types';
import { formatPrice } from '../utils/currency';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface ShopPageProps {
  categoryParam?: CategoryId;
}

export const ShopPage: React.FC<ShopPageProps> = ({ categoryParam = 'all' }) => {
  const {
    products,
    currency,
    originCity,
    setOriginCity,
    searchQuery,
    setSearchQuery,
    recentlyViewed,
  } = useStore();
  const { query, navigate } = useRouter();

  const [maxPrice, setMaxPrice] = useState(20000);
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Sync URL query params (?city=Lahore&q=kurta)
  useEffect(() => {
    const cityParam = query.get('city');
    if (cityParam && ORIGIN_CITIES.includes(cityParam)) {
      setOriginCity(cityParam);
    } else if (!cityParam) {
      setOriginCity('All Cities');
    }
    const qParam = query.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
  }, [query, setOriginCity, setSearchQuery]);

  const activeCategoryMeta =
    CATEGORIES.find((c) => c.id === categoryParam) || CATEGORIES[0];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryParam !== 'all' && p.category !== categoryParam) return false;
      if (originCity !== 'All Cities' && p.originCity !== originCity) return false;
      if (p.pricePKR > maxPrice) return false;
      if (freeDeliveryOnly && !p.freeDelivery) return false;
      if (q) {
        const hay = `${p.name} ${p.shortDesc} ${p.originCity} ${p.categoryLabel} ${p.urduTag} ${p.artisanWorkshop}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...list].sort((a, b) => a.pricePKR - b.pricePKR);
      case 'price-desc':
        return [...list].sort((a, b) => b.pricePKR - a.pricePKR);
      default:
        return list;
    }
  }, [products, categoryParam, originCity, maxPrice, freeDeliveryOnly, searchQuery, sortBy]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  const resetFilters = () => {
    setOriginCity('All Cities');
    setMaxPrice(20000);
    setFreeDeliveryOnly(false);
    setSearchQuery('');
    setSortBy('featured');
    navigate('/shop');
  };

  const hasActiveFilters =
    categoryParam !== 'all' ||
    originCity !== 'All Cities' ||
    maxPrice < 20000 ||
    freeDeliveryOnly ||
    searchQuery.trim().length > 0;

  const canonicalPath = categoryParam === 'all' ? '/shop' : `/shop/${categoryParam}`;
  const breadcrumbItems =
    categoryParam === 'all'
      ? [{ label: 'Home', to: '/' }, { label: 'Shop All' }]
      : [
          { label: 'Home', to: '/' },
          { label: 'Shop', to: '/shop' },
          { label: activeCategoryMeta.name },
        ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title={activeCategoryMeta.seoTitle}
        description={activeCategoryMeta.seoDescription}
        canonicalPath={canonicalPath}
        keywords={`${activeCategoryMeta.name}, Pakistani crafts, ${originCity}, Cash on Delivery Pakistan, Khaas.pk`}
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbItems),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: activeCategoryMeta.name,
            description: activeCategoryMeta.seoDescription,
            url: `${SITE_URL}${canonicalPath}`,
            numberOfItems: filteredProducts.length,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbItems} />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Curated Pakistani Catalog • {activeCategoryMeta.urdu}
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-0.5">
            {activeCategoryMeta.name}
            {originCity !== 'All Cities' && (
              <span className="text-[#0B5D3B] font-semibold"> • {originCity}</span>
            )}
          </h1>
          <p className="text-sm text-[#5C645E] mt-1.5 max-w-2xl">
            Showing <strong>{filteredProducts.length}</strong> authentic Pakistani creations • Eligible for Cash on Delivery nationwide
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#DED6C4] text-sm font-semibold text-[#141A16] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#0B5D3B]" />
            {showFiltersMobile ? 'Hide Filters' : 'Filters'}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2.5 rounded-full bg-white border border-[#DED6C4] text-sm font-medium text-[#141A16] outline-none focus:border-[#0B5D3B] cursor-pointer"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#EFEAE0] hover:bg-[#E2DAC9] text-xs font-semibold text-[#141A16] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Category Scroll Strip (Responsive horizontal scroll on mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 -mx-4 px-4 sm:mx-0 sm:px-0">
        {CATEGORIES.map((cat) => {
          const target = cat.id === 'all' ? '/shop' : `/shop/${cat.id}`;
          const active = categoryParam === cat.id;
          return (
            <Link
              key={cat.id}
              to={target}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition-all shrink-0 ${
                active
                  ? 'bg-[#0B5D3B] text-white border-[#0B5D3B] shadow-xs'
                  : 'bg-white text-[#323A34] border-[#E7E0D0] hover:border-[#0B5D3B]/40'
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Filter Panel */}
      <div
        className={`${
          showFiltersMobile ? 'block' : 'hidden lg:block'
        } rounded-2xl bg-white border border-[#E7E0D0] p-4 sm:p-5 mb-7 shadow-xs`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-center">
          {/* Search Input inside Catalog */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C645E] mb-1.5">
              Keyword Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B736C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kurta, honey, ajrak..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B736C]"
                  aria-label="Clear filter search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Origin City */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C645E] mb-1.5">
              Craft Origin City
            </label>
            <select
              value={originCity}
              onChange={(e) => setOriginCity(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm font-medium text-[#141A16] outline-none focus:border-[#0B5D3B] cursor-pointer"
            >
              {ORIGIN_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Max Price Slider */}
          <div className="md:col-span-4">
            <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-[#5C645E] mb-1.5">
              <span>Max Budget</span>
              <span className="text-[#0B5D3B] font-extrabold">
                Up to {formatPrice(maxPrice, currency)}
              </span>
            </div>
            <input
              type="range"
              min={3000}
              max={20000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#0B5D3B] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#8E958F] mt-0.5">
              <span>{formatPrice(3000, currency)}</span>
              <span>{formatPrice(10000, currency)}</span>
              <span>{formatPrice(20000, currency)}</span>
            </div>
          </div>

          {/* Free Delivery Toggle */}
          <div className="md:col-span-2 flex items-center md:justify-end">
            <button
              type="button"
              onClick={() => setFreeDeliveryOnly((v) => !v)}
              className={`w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                freeDeliveryOnly
                  ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                  : 'bg-[#FAF8F3] text-[#141A16] border-[#DED6C4] hover:border-[#0B5D3B]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                  freeDeliveryOnly
                    ? 'bg-white text-[#0B5D3B] border-white'
                    : 'border-[#8E958F]'
                }`}
              >
                {freeDeliveryOnly && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              Free Delivery
            </button>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-10 sm:p-12 text-center space-y-4">
          <p className="font-serif-editorial text-2xl font-bold text-[#141A16]">
            No matching Pakistani crafts found
          </p>
          <p className="text-sm text-[#5C645E]">
            Try a popular search below, or clear your price and city filters.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Kurta', 'Chappal', 'Lawn', 'Blue Pottery', 'Ajrak', 'Honey', 'Oud'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setSearchQuery(term)}
                className="px-3.5 py-1.5 rounded-full bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] text-xs font-bold text-[#141A16] cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
          <div>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-semibold hover:bg-[#08472D] transition-colors cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Recently Viewed Strip */}
      {recentProducts.length > 0 && (
        <div className="mt-12 pt-8 border-t border-[#E7E0D0]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0B5D3B]" />
              <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                Recently Viewed Crafts
              </h2>
            </div>
            <span className="text-xs text-[#6B736C] hidden sm:inline">Pick up where you left off</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {recentProducts.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.slug}`}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#E7E0D0] hover:border-[#0B5D3B]/40 hover:shadow-sm transition-all text-left group"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="w-14 h-14 rounded-xl object-cover bg-[#F2EFE7] shrink-0 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#0B5D3B]">{item.originCity}</p>
                  <p className="text-xs font-bold text-[#141A16] truncate">{item.name}</p>
                  <p className="text-xs font-extrabold text-[#141A16] mt-0.5">
                    {formatPrice(item.pricePKR, currency)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
