import React, { useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  Heart,
  ShoppingBag,
  Eye,
  Star,
  MapPin,
  Check,
  RotateCcw,
  Clock,
  Flame,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, ORIGIN_CITIES } from '../data/storeData';
import { formatPrice, getDiscountPercent } from '../utils/currency';
import { Product } from '../types';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'popular';

export const CatalogSection: React.FC = () => {
  const {
    products,
    currency,
    selectedCategory,
    setSelectedCategory,
    originCity,
    setOriginCity,
    searchQuery,
    setSearchQuery,
    wishlist,
    toggleWishlist,
    addToCart,
    setQuickViewProduct,
    recentlyViewed,
  } = useStore();

  const [maxPrice, setMaxPrice] = useState(20000);
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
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
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      case 'popular':
        return [...list].sort((a, b) => b.soldCount - a.soldCount);
      default:
        return list;
    }
  }, [products, selectedCategory, originCity, maxPrice, freeDeliveryOnly, searchQuery, sortBy]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  const resetFilters = () => {
    setSelectedCategory('all');
    setOriginCity('All Cities');
    setMaxPrice(20000);
    setFreeDeliveryOnly(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    originCity !== 'All Cities' ||
    maxPrice < 20000 ||
    freeDeliveryOnly ||
    searchQuery.trim().length > 0;

  return (
    <section id="catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Curated Pakistani Catalog
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-0.5">
            {CATEGORIES.find((c) => c.id === selectedCategory)?.name || 'All Collections'}
            {originCity !== 'All Cities' && (
              <span className="text-[#0B5D3B] font-semibold"> • {originCity}</span>
            )}
          </h2>
          <p className="text-sm text-[#5C645E] mt-1">
            Showing <strong>{filteredProducts.length}</strong> authentic items • All eligible for Cash on Delivery
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#DED6C4] text-sm font-semibold text-[#141A16] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#0B5D3B]" />
            Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2 rounded-full bg-white border border-[#DED6C4] text-sm font-medium text-[#141A16] outline-none focus:border-[#0B5D3B] cursor-pointer"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="popular">Sort: Best Selling</option>
            <option value="rating">Sort: Top Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EFEAE0] hover:bg-[#E2DAC9] text-xs font-semibold text-[#141A16] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Desktop + Mobile Filter Bar */}
      <div
        className={`${
          showFiltersMobile ? 'block' : 'hidden lg:block'
        } rounded-2xl bg-white border border-[#E7E0D0] p-4 sm:p-5 mb-7 shadow-xs`}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-center">
          {/* Origin City */}
          <div>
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
          <div className="md:col-span-2">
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

          {/* Quick Toggle */}
          <div className="flex items-center md:justify-end">
            <button
              type="button"
              onClick={() => setFreeDeliveryOnly((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                freeDeliveryOnly
                  ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                  : 'bg-[#FAF8F3] text-[#141A16] border-[#DED6C4] hover:border-[#0B5D3B]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border ${
                  freeDeliveryOnly
                    ? 'bg-white text-[#0B5D3B] border-white'
                    : 'border-[#8E958F]'
                }`}
              >
                {freeDeliveryOnly && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              Free Delivery Eligible
            </button>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-12 text-center">
          <p className="font-serif-editorial text-2xl font-bold text-[#141A16]">
            No matching Pakistani crafts found
          </p>
          <p className="text-sm text-[#6B736C] mt-1 mb-5">
            Try clearing your search or widening your price range and city filter.
          </p>
          <button
            onClick={resetFilters}
            className="px-6 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-semibold hover:bg-[#08472D] transition-colors cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={() => toggleWishlist(product.id)}
              onQuickView={() => setQuickViewProduct(product)}
              onAddToCart={(color) => addToCart(product, undefined, color)}
            />
          ))}
        </div>
      )}

      {/* Recently Viewed Strip */}
      {recentProducts.length > 0 && (
        <div className="mt-12 pt-8 border-t border-[#E7E0D0]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0B5D3B]" />
              <h3 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                Recently Viewed Crafts
              </h3>
            </div>
            <span className="text-xs text-[#6B736C]">Pick up where you left off</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {recentProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setQuickViewProduct(item)}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#E7E0D0] hover:border-[#0B5D3B]/40 hover:shadow-sm transition-all text-left cursor-pointer group"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-xl object-cover bg-[#F2EFE7] shrink-0 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#0B5D3B]">{item.originCity}</p>
                  <p className="text-xs font-bold text-[#141A16] truncate">{item.name}</p>
                  <p className="text-xs font-extrabold text-[#141A16] mt-0.5">
                    {formatPrice(item.pricePKR, currency)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onQuickView: () => void;
  onAddToCart: (selectedColor: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}) => {
  const { currency } = useStore();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.label || 'Standard'
  );
  const discount = getDiscountPercent(product.pricePKR, product.originalPricePKR);
  const lowStock = product.stock > 0 && product.stock <= 10;
  const outOfStock = product.stock <= 0;

  return (
    <article className="group rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#0B5D3B]/30 transition-all duration-300 flex flex-col">
      {/* Image Area */}
      <div className="relative aspect-square bg-[#F2EFE7] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          onClick={onQuickView}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${
                product.badge === 'Flash Deal'
                  ? 'bg-[#C8922A] text-white'
                  : product.badge === 'Best Seller'
                  ? 'bg-[#0B5D3B] text-white'
                  : 'bg-[#141A16]/85 text-white backdrop-blur-sm'
              }`}
            >
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="px-2 py-0.5 rounded-full bg-white/95 text-[#B42318] text-[10px] font-extrabold shadow-xs w-fit">
              -{discount}% OFF
            </span>
          )}
          {lowStock && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold shadow-xs w-fit">
              <Flame className="w-2.5 h-2.5" />
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={onToggleWishlist}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-all cursor-pointer ${
            isWishlisted
              ? 'bg-[#B42318] text-white'
              : 'bg-white/90 text-[#141A16] hover:bg-white hover:text-[#B42318]'
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View Button — visible on mobile, animated hover on desktop */}
        <button
          onClick={onQuickView}
          className="absolute bottom-3 left-3 right-3 py-2 rounded-xl bg-white/95 backdrop-blur-md text-[#141A16] text-xs font-bold shadow-md md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#141A16] hover:text-white"
        >
          <Eye className="w-3.5 h-3.5" />
          Quick View &amp; Size Guide
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5C645E] mb-1">
          <span className="inline-flex items-center gap-1 text-[#0B5D3B]">
            <MapPin className="w-3 h-3" />
            {product.originCity}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star className="w-3 h-3 fill-[#C8922A] text-[#C8922A]" />
            {product.rating} ({product.reviewCount})
          </span>
        </div>

        <h3
          onClick={onQuickView}
          className="font-bold text-[#141A16] text-base leading-snug line-clamp-2 cursor-pointer hover:text-[#0B5D3B] transition-colors"
        >
          {product.name}
        </h3>

        <p className="text-xs text-[#6B736C] line-clamp-2 mt-1.5 flex-1">
          {product.shortDesc}
        </p>

        {/* Interactive Color Swatches & Delivery Tag */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#F2EDE2]">
          <div className="flex items-center gap-1.5">
            {product.colors.map((c) => {
              const active = selectedColor === c.label;
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setSelectedColor(c.label)}
                  title={`Select ${c.label}`}
                  aria-label={`Select color ${c.label}`}
                  className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'ring-2 ring-offset-1 ring-[#0B5D3B] border-white scale-110'
                      : 'border-black/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex || '#888' }}
                />
              );
            })}
            <span className="text-[11px] text-[#6B736C] ml-1 truncate max-w-[110px]">
              {product.colors.length > 1 ? selectedColor : `${product.sizes.length} option${product.sizes.length > 1 ? 's' : ''}`}
            </span>
          </div>
          {product.freeDelivery && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#0B5D3B] bg-[#0B5D3B]/10 px-2 py-0.5 rounded-full shrink-0">
              Free Ship
            </span>
          )}
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between gap-2 mt-3">
          <div>
            <div className="text-lg font-extrabold text-[#141A16]">
              {formatPrice(product.pricePKR, currency)}
            </div>
            {product.originalPricePKR && (
              <div className="text-xs text-[#8E958F] line-through -mt-0.5">
                {formatPrice(product.originalPricePKR, currency)}
              </div>
            )}
          </div>

          <button
            disabled={outOfStock}
            onClick={() => onAddToCart(selectedColor)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {outOfStock ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
};
