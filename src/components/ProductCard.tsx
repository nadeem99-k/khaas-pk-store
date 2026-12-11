import React, { useState } from 'react';
import { Heart, ShoppingBag, Eye, Star, MapPin, Flame, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import { formatPrice, getDiscountPercent } from '../utils/currency';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { currency, wishlist, toggleWishlist, addToCart, setQuickViewProduct } = useStore();
  const { navigate } = useRouter();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);

  const activeVariant = product.colors[selectedColorIdx] || product.colors[0];
  const selectedColor = activeVariant?.label || 'Standard';
  const displayImage = activeVariant?.images?.[0] || product.image;

  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.pricePKR, product.originalPricePKR);
  const lowStock = product.stock > 0 && product.stock <= 10;
  const outOfStock = product.stock <= 0;
  const hasMultipleSizes = product.sizes.length > 1;

  return (
    <article className="group rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#0B5D3B]/30 transition-all duration-300 flex flex-col">
      {/* Image Area */}
      <div className="relative aspect-square bg-[#EAE2D1] overflow-hidden">
        {!imgLoaded && <div className="absolute inset-0 bg-[#EAE2D1] animate-pulse" />}
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={`${product.name} — ${selectedColor} crafted in ${product.originCity}`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.badge && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${
                product.badge === 'Seasonal Offer'
                  ? 'bg-[#C8922A] text-white'
                  : 'bg-[#0B5D3B] text-white'
              }`}
            >
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="px-2 py-0.5 rounded-full bg-white/95 text-[#B42318] text-[10px] font-extrabold shadow-xs w-fit">
              {`Save ${discount}%`}
            </span>
          )}
          {lowStock && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold shadow-xs w-fit">
              <Flame className="w-2.5 h-2.5 shrink-0" />
              <span>{`Only ${product.stock} left`}</span>
            </span>
          )}
        </div>

        {/* Wishlist Button (44x44px touch target) */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-2.5 right-2.5 w-11 h-11 rounded-full flex items-center justify-center shadow-sm transition-all cursor-pointer ${
            isWishlisted
              ? 'bg-[#B42318] text-white'
              : 'bg-white/95 text-[#141A16] hover:bg-white hover:text-[#B42318]'
          }`}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View Button */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className="hidden md:flex absolute bottom-3 left-3 right-3 py-2.5 rounded-xl bg-white/95 backdrop-blur-md text-[#141A16] text-xs font-bold shadow-md opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 items-center justify-center gap-1.5 cursor-pointer hover:bg-[#141A16] hover:text-white"
        >
          <Eye className="w-3.5 h-3.5" />
          Quick View &amp; Size Guide
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5C645E] mb-1">
          <span className="inline-flex items-center gap-1 text-[#0B5D3B]">
            <MapPin className="w-3 h-3 shrink-0" />
            <span>{product.originCity}</span>
          </span>
          {product.reviewCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Star className="w-3 h-3 fill-[#C8922A] text-[#C8922A]" />
              <span>{`${product.rating} (${product.reviewCount})`}</span>
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-[#5C645E]">
              {product.soldCount > 0 ? `${product.soldCount} sold` : 'Small Batch'}
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="block group/title">
          <h3 className="font-bold text-[#141A16] text-base leading-snug line-clamp-2 group-hover/title:text-[#0B5D3B] transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-[#5C645E] line-clamp-2 mt-1.5 flex-1">
          {product.shortDesc}
        </p>

        {/* Color Swatches */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#F2EDE2]">
          <div className="flex items-center gap-1.5 min-w-0">
            {product.colors.map((c, idx) => {
              const active = selectedColorIdx === idx;
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => {
                    setImgLoaded(false);
                    setSelectedColorIdx(idx);
                  }}
                  title={`Select ${c.label}`}
                  aria-label={`Select color ${c.label}`}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer shrink-0 ${
                    active
                      ? 'ring-2 ring-offset-1 ring-[#0B5D3B] border-white scale-110'
                      : 'border-black/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex || '#888' }}
                />
              );
            })}
            <span className="text-[11px] text-[#5C645E] ml-1 truncate">
              {product.colors.length > 1
                ? selectedColor
                : `${product.sizes.length} option${product.sizes.length > 1 ? 's' : ''}`}
            </span>
          </div>
          {product.freeDelivery && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#0B5D3B] bg-[#0B5D3B]/10 px-2 py-0.5 rounded-full shrink-0 ml-2">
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
              <div className="text-xs text-[#5C645E] line-through -mt-0.5">
                {formatPrice(product.originalPricePKR, currency)}
              </div>
            )}
          </div>

          {hasMultipleSizes ? (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => navigate(`/product/${product.slug}`)}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 min-h-[44px]"
            >
              <span>{outOfStock ? 'Sold Out' : 'Select Size'}</span>
              {!outOfStock && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, product.sizes[0], selectedColor)}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 min-h-[44px]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{outOfStock ? 'Sold Out' : 'Add to Bag'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
