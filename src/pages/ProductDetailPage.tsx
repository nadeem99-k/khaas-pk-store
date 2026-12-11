import React, { useEffect, useState } from 'react';
import {
  Star,
  MapPin,
  ShieldCheck,
  Truck,
  Check,
  ShoppingBag,
  Heart,
  Minus,
  Plus,
  Send,
  Ruler,
  Share2,
  Copy,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { CITY_DELIVERY_ESTIMATES, PAKISTAN_CITIES } from '../data/storeData';
import { formatPrice, getDiscountPercent } from '../utils/currency';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';

const ALL_REVIEW_CITIES = Array.from(new Set(Object.values(PAKISTAN_CITIES).flat())).sort();

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    products,
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
    addProductReview,
    pushToast,
    recordProductView,
  } = useStore();

  const product = products.find((p) => p.slug === slug);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [etaCity, setEtaCity] = useState('Lahore');
  const [activeTab, setActiveTab] = useState<'details' | 'size' | 'reviews'>('details');
  const [zoomOpen, setZoomOpen] = useState(false);

  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0]);
      setSelectedColor(product.colors[0]?.label || 'Standard');
      setQty(1);
      setActiveTab('details');
      recordProductView(product.id);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <SeoHead
          title="Product Not Found | Khaas.pk"
          description="The requested Pakistani artisan product could not be found."
          canonicalPath={`/product/${slug}`}
          noindex
        />
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16]">
          Product Not Found
        </h1>
        <p className="text-sm text-[#5C645E] mt-2 mb-6">
          This piece may have moved or sold out. Explore our full collection of Pakistani crafts.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.pricePKR, product.originalPricePKR);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.stock > 0)
    .sort(
      (a, b) =>
        Number(b.category === product.category) - Number(a.category === product.category)
    )
    .slice(0, 4);

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: product.categoryLabel, to: `/shop/${product.category}` },
    { label: product.name },
  ];

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addProductReview(product.id, {
      author: revName.trim(),
      city: revCity,
      rating: revRating,
      comment: revComment.trim(),
    });
    setRevName('');
    setRevComment('');
    setRevRating(5);
  };

  const handleCopySku = () => {
    navigator.clipboard?.writeText(product.sku).catch(() => {});
    pushToast('SKU Copied', `${product.sku} copied to clipboard`, 'info');
  };

  const handleShareWhatsApp = () => {
    const text = `Check out ${product.name} (${formatPrice(product.pricePKR, currency)}) from Khaas.pk — Made in ${product.originCity}! ${SITE_URL}/product/${product.slug}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [`${SITE_URL}${product.image}`],
    description: product.description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: product.artisanWorkshop,
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'PKR',
      price: product.pricePKR,
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
          review: product.reviews.slice(0, 3).map((r) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.author },
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
            reviewBody: r.comment,
          })),
        }
      : {}),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <SeoHead
        title={`${product.name} — ${product.originCity} | Khaas.pk`}
        description={`${product.shortDesc} Handcrafted by ${product.artisanWorkshop}. Cash on Delivery across Pakistan.`}
        canonicalPath={`/product/${product.slug}`}
        ogType="product"
        ogImage={product.image}
        keywords={`${product.name}, ${product.originCity}, ${product.categoryLabel}, Pakistani craft, Khaas.pk`}
        jsonLd={[buildBreadcrumbJsonLd(breadcrumbItems), productSchema]}
      />

      <Breadcrumbs items={breadcrumbItems} />

      <div className="bg-white rounded-3xl border border-[#E7E0D0] shadow-xs p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Image Gallery */}
          <div className="min-w-0 lg:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#F2EFE7] border border-[#E7E0D0] block cursor-zoom-in group"
              aria-label={`Zoom image of ${product.name}`}
            >
              <img
                src={product.image}
                alt={`${product.name} — ${product.originCity}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {discount && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#B42318] text-white text-xs font-extrabold">
                  Save {discount}%
                </span>
              )}
              {product.badge && (
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#141A16]/85 text-white text-xs font-bold">
                  {product.badge}
                </span>
              )}
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/90 text-[#141A16] text-[10px] font-bold shadow-xs">
                Tap to zoom
              </span>
            </button>

            <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-3.5 flex items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-[#141A16]">{product.artisanWorkshop}</p>
                <p className="text-[#6B736C]">
                  {product.soldCount > 0 ? `${product.soldCount} sold • ` : ''}
                  <strong className={product.stock <= 10 ? 'text-[#B42318]' : 'text-[#0B5D3B]'}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySku}
                  className="p-2 rounded-xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer"
                  title={`Copy SKU ${product.sku}`}
                  aria-label="Copy product SKU"
                >
                  <Copy className="w-3.5 h-3.5 text-[#5C645E]" />
                </button>
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] font-semibold text-[#141A16] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#0B5D3B]" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Product Controls */}
          <div className="min-w-0 lg:col-span-7 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0B5D3B]">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B5D3B]/10">
                  <MapPin className="w-3.5 h-3.5" />
                  Made in {product.originCity}
                </span>
                <span className="text-[#5C645E]">{product.urduTag}</span>
                <span className="text-[#8E958F]">• SKU: {product.sku}</span>
              </div>

              <h1 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-[#141A16] mt-2 leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-2.5">
                {product.reviewCount > 0 ? (
                  <>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= Math.round(product.rating)
                              ? 'fill-[#C8922A] text-[#C8922A]'
                              : 'text-[#DED6C4]'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('reviews')}
                      className="text-xs font-semibold text-[#5C645E] hover:text-[#0B5D3B] underline cursor-pointer"
                    >
                      {product.rating} ({product.reviewCount} review{product.reviewCount > 1 ? 's' : ''})
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                  >
                    No customer reviews yet — Be the first to review →
                  </button>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-baseline gap-3 pb-4 border-b border-[#E7E0D0]">
              <span className="text-3xl font-extrabold text-[#141A16]">
                {formatPrice(product.pricePKR, currency)}
              </span>
              {product.originalPricePKR && (
                <span className="text-base text-[#8E958F] line-through">
                  {formatPrice(product.originalPricePKR, currency)}
                </span>
              )}
              {product.freeDelivery && (
                <span className="text-xs font-bold text-[#0B5D3B] bg-[#0B5D3B]/10 px-2.5 py-1 rounded-full">
                  Free Nationwide Shipping
                </span>
              )}
            </div>

            <p className="text-sm text-[#4B544E] leading-relaxed">{product.shortDesc}</p>

            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C645E] mb-2">
                  Color / Finish: <span className="text-[#141A16]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => {
                    const active = selectedColor === c.label;
                    return (
                      <button
                        key={c.label}
                        type="button"
                        onClick={() => setSelectedColor(c.label)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'border-[#0B5D3B] bg-[#0B5D3B]/10 text-[#0B5D3B]'
                            : 'border-[#DED6C4] bg-white text-[#141A16] hover:border-[#0B5D3B]/50'
                        }`}
                      >
                        {c.hex && (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                        )}
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C645E]">
                  Size / Option: <span className="text-[#141A16]">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('size')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#141A16] text-white border-[#141A16]'
                          : 'bg-white text-[#141A16] border-[#DED6C4] hover:border-[#0B5D3B]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Qty + Add to Bag + Wishlist */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center rounded-xl bg-[#FAF8F3] border border-[#DED6C4] p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-10 h-10 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, selectedSize, selectedColor, qty)}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock <= 0 ? 'Currently Sold Out' : 'Add to Shopping Bag'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#B42318] text-white border-[#B42318]'
                    : 'bg-white text-[#141A16] border-[#DED6C4] hover:border-[#B42318]'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            </div>

            {/* City Delivery Estimator */}
            <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141A16]">
                  <Truck className="w-4 h-4 text-[#0B5D3B]" />
                  Delivery Estimate for Your City:
                </span>
                <select
                  value={etaCity}
                  onChange={(e) => setEtaCity(e.target.value)}
                  className="text-xs font-bold bg-white border border-[#DED6C4] rounded-lg px-2.5 py-1.5 outline-none"
                  aria-label="Select city for delivery estimate"
                >
                  {Object.keys(CITY_DELIVERY_ESTIMATES).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-[#0B5D3B] font-semibold">
                {CITY_DELIVERY_ESTIMATES[etaCity]} • Cash on Delivery Available
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#6B736C] pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B5D3B]" />
                <span>7-Day Easy Size Exchange via TCS / Leopards</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabs Section */}
        <div className="mt-10 pt-8 border-t border-[#E7E0D0]">
          <div className="flex gap-2 overflow-x-auto pb-2 border-b border-[#E7E0D0]">
            {[
              { id: 'details', label: 'Craft & Highlights' },
              { id: 'size', label: 'Size & Care Guide' },
              { id: 'reviews', label: `Customer Reviews (${product.reviewCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as 'details' | 'size' | 'reviews')}
                className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0B5D3B] text-white'
                    : 'text-[#5C645E] hover:bg-[#FAF8F3]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {activeTab === 'details' && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                    Artisan Provenance
                  </h2>
                  <p className="text-sm text-[#323A34] leading-relaxed">{product.description}</p>
                </div>
                <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C645E] mb-3">
                    Key Craftsmanship Highlights
                  </h3>
                  <ul className="space-y-2.5">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-sm text-[#141A16]">
                        <Check className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'size' && (
              <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-5 text-sm text-[#323A34] space-y-3 max-w-3xl">
                {product.category === 'footwear' ? (
                  <>
                    <p className="font-bold text-[#141A16]">
                      Pakistani / EU Footwear Conversion &amp; Fit Advice
                    </p>
                    <p>
                      EU 40 = UK 6 (25.5 cm) • EU 41 = UK 7 (26.2 cm) • EU 42 = UK 8 (27.0 cm) • EU 43 = UK 9 (27.8 cm) • EU 44 = UK 10 (28.5 cm).
                    </p>
                    <p className="text-xs text-[#6B736C]">
                      Handcrafted cowhide leather relaxes slightly after 2–3 wears. If you are between sizes, choose your standard Pakistani dress-shoe size.
                    </p>
                  </>
                ) : product.category === 'fashion' ? (
                  <>
                    <p className="font-bold text-[#141A16]">
                      Standard Pakistani Pret Chest &amp; Length Sizing
                    </p>
                    <p>
                      S: Chest 38" • M: Chest 40" • L: Chest 42" • XL: Chest 44" • XXL: Chest 46".
                    </p>
                    <p className="text-xs text-[#6B736C]">
                      Care: Cold gentle wash separately; dry in shade to preserve natural dyes and zari embroidery.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-[#141A16]">
                      Authentic Craft Care &amp; Dimensions
                    </p>
                    <p>
                      Available options: {product.sizes.join(' • ')}. Every fragile and heritage item ships in triple-layered protective packaging with free transit breakage replacement.
                    </p>
                  </>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-3">
                  {product.reviews.length === 0 ? (
                    <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-6 text-center">
                      <p className="text-sm font-bold text-[#141A16]">
                        No customer reviews yet for {product.name}
                      </p>
                      <p className="text-xs text-[#6B736C] mt-1">
                        Share your genuine feedback on fabric, craft quality, or delivery using the form.
                      </p>
                    </div>
                  ) : (
                    product.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4"
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-bold text-[#141A16]">
                            {rev.author} • <span className="text-[#0B5D3B]">{rev.city}</span>
                          </span>
                          <span className="text-[#8E958F]">{rev.date}</span>
                        </div>
                        <div className="flex gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= rev.rating
                                  ? 'fill-[#C8922A] text-[#C8922A]'
                                  : 'text-[#DED6C4]'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-[#323A34]">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleSubmitReview}
                  className="lg:col-span-5 rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-5 space-y-3 h-fit"
                >
                  <p className="text-sm font-bold text-[#141A16]">Write a Customer Review</p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Your Name"
                      className="px-3 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                    />
                    <select
                      value={revCity}
                      onChange={(e) => setRevCity(e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-white border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                    >
                      {ALL_REVIEW_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-[#5C645E] font-medium mr-1">Rating:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRevRating(n)}
                        className="cursor-pointer p-0.5"
                        aria-label={`Rate ${n} stars`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            n <= revRating
                              ? 'fill-[#C8922A] text-[#C8922A]'
                              : 'text-[#DED6C4]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share fabric, fit or delivery experience..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                  />
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Review
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-12">
        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mb-5">
          Pairs Beautifully With
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${product.name}`}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={product.image}
              alt={product.name}
              className="w-full max-h-[85vh] object-contain rounded-2xl bg-white"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="mt-3 mx-auto block px-5 py-2 rounded-full bg-white text-[#141A16] text-xs font-bold cursor-pointer"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
