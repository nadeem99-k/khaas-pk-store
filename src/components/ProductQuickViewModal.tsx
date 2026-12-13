import React, { useState, useEffect } from 'react';
import {
  X,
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
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useRouter } from '../context/RouterContext';
import { CITY_DELIVERY_ESTIMATES, DEFAULT_CITY_ESTIMATE, PAKISTAN_CITIES } from '../data/storeData';
import { formatPrice, getDiscountPercent, getEstimatedDateRange, getSizeStock, getVariantPricePKR } from '../utils/currency';

const ALL_REVIEW_CITIES = Array.from(new Set(Object.values(PAKISTAN_CITIES).flat())).sort();

export const ProductQuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
    submitProductReview,
    products,
    pushToast,
  } = useStore();
  const { navigate } = useRouter();

  // Keep synced with latest reviews & stock
  const product = quickViewProduct
    ? products.find((p) => p.id === quickViewProduct.id) || quickViewProduct
    : null;

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [etaCity, setEtaCity] = useState('Lahore');
  const [activeTab, setActiveTab] = useState<'details' | 'size' | 'reviews'>('details');
  const [sizeErr, setSizeErr] = useState('');

  // New review form state
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revOrderId, setRevOrderId] = useState('');
  const [revPhone, setRevPhone] = useState('');
  const [revErr, setRevErr] = useState('');
  const [revSuccess, setRevSuccess] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (product) {
      const defaultSize =
        product.sizes.length === 1 || !['fashion', 'footwear', 'shawls'].includes(product.category)
          ? product.sizes.find((s) => getSizeStock(product, s) > 0) || product.sizes[0]
          : '';
      setSelectedSize(defaultSize);
      setSelectedColor(product.colors[0]?.label || 'Standard');
      setQty(1);
      setSizeErr('');
      setActiveTab('details');
    }
  }, [product?.id]);

  if (!product) return null;

  const activeVariant = product.colors.find((c) => c.label === selectedColor) || product.colors[0];
  const displayImg = activeVariant?.images?.[0] || product.image;
  const activeUnitPrice = getVariantPricePKR(product, selectedSize);
  const activeStock = selectedSize ? getSizeStock(product, selectedSize) : product.stock;
  const cityEst = CITY_DELIVERY_ESTIMATES[etaCity] || DEFAULT_CITY_ESTIMATE;
  const isCustomStitched =
    Boolean(selectedSize) &&
    Boolean(product.sizeLeadTime?.[selectedSize]?.toLowerCase().includes('stitched'));
  const dispatchMin = isCustomStitched ? 5 : 1;
  const dispatchMax = isCustomStitched ? 7 : 2;
  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(activeUnitPrice, product.originalPricePKR);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.stock > 0)
    .sort(
      (a, b) =>
        Number(a.category === product.category) -
        Number(b.category === product.category)
    )
    .slice(0, 2);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingReview) return;
    setRevSuccess('');
    if (!revName.trim() || !revComment.trim() || !revOrderId.trim() || !revPhone.trim()) {
      setRevErr('Enter your name, review, Order ID, and order mobile number.');
      return;
    }
    setRevErr('');
    setSubmittingReview(true);
    const res = await submitProductReview({
      productId: product.id,
      orderId: revOrderId.trim().toUpperCase(),
      mobile: revPhone.trim(),
      author: revName.trim(),
      city: revCity,
      rating: revRating,
      comment: revComment.trim(),
    });
    setSubmittingReview(false);
    if (!res.ok) {
      setRevErr(res.error || 'Order ID & mobile must match a delivered order for this product.');
      return;
    }
    setRevSuccess(
      res.message || 'Submitted for moderation — Verified Buyer reviews publish after staff approval.'
    );
    setRevName('');
    setRevComment('');
    setRevOrderId('');
    setRevPhone('');
    setRevRating(5);
  };

  const handleCopySku = () => {
    navigator.clipboard?.writeText(product.sku).catch(() => {});
    pushToast('SKU Copied', `${product.sku} copied to clipboard`, 'info');
  };

  const handleShareWhatsApp = () => {
    const text = `Check out ${product.name} (${formatPrice(product.pricePKR, currency)}) from Khaas.pk — Made in ${product.originCity}!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="bg-[#FAF8F3] rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#E7E0D0] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E7E0D0] gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5C645E] min-w-0">
            <button
              type="button"
              onClick={handleCopySku}
              className="inline-flex items-center gap-1 hover:text-[#0B5D3B] cursor-pointer shrink-0"
              title="Copy SKU"
            >
              <span>SKU: {product.sku}</span>
              <Copy className="w-3 h-3" />
            </button>
            <span className="hidden sm:inline">•</span>
            <span className="text-[#0B5D3B] truncate hidden sm:inline">
              {product.artisanWorkshop}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const target = `/product/${product.slug}`;
                setQuickViewProduct(null);
                navigate(target);
              }}
              className="px-3 py-1.5 rounded-full bg-[#0B5D3B]/10 hover:bg-[#0B5D3B] text-[#0B5D3B] hover:text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Full Product Page →
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#DED6C4] hover:border-[#0B5D3B] text-xs font-semibold text-[#141A16] cursor-pointer"
              title="Share on WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5 text-[#0B5D3B]" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              onClick={() => setQuickViewProduct(null)}
              className="p-2 rounded-full hover:bg-[#EFEAE0] text-[#141A16] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-12 gap-6 p-5 sm:p-7">
          {/* Left Image */}
          <div className="md:col-span-5 space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#E7E0D0]">
              <img
                src={displayImg}
                alt={`${product.name} (${selectedColor})`}
                className="w-full h-full object-cover"
              />
              {discount && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#B42318] text-white text-xs font-bold">
                  Save {discount}%
                </span>
              )}
            </div>

            {/* City Delivery Estimator */}
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-[#141A16] flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#0B5D3B]" />
                  Delivery Estimator
                </span>
                <select
                  value={etaCity}
                  onChange={(e) => setEtaCity(e.target.value)}
                  className="text-xs font-semibold bg-[#FAF8F3] border border-[#DED6C4] rounded-lg px-2 py-1 outline-none cursor-pointer"
                >
                  {Object.keys(CITY_DELIVERY_ESTIMATES).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-[#0B5D3B] font-medium">
                {`${getEstimatedDateRange(dispatchMin + cityEst.minDays, dispatchMax + cityEst.maxDays)} (${isCustomStitched ? '5–7 w.d. stitching + ' : '1–2 w.d. dispatch + '}${cityEst.minDays}–${cityEst.maxDays} w.d. transit)`}
              </p>
            </div>

            {/* Pair It With */}
            {relatedProducts.length > 0 && (
              <div className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C645E]">
                  Complete the Heritage Look
                </p>
                <div className="space-y-2">
                  {relatedProducts.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => setQuickViewProduct(rel)}
                      className="w-full flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#FAF8F3] transition-colors text-left cursor-pointer"
                    >
                      <img
                        src={rel.image}
                        alt={rel.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#141A16] truncate">{rel.name}</p>
                        <p className="text-[11px] font-semibold text-[#0B5D3B]">
                          {formatPrice(rel.pricePKR, currency)} • {rel.originCity}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Details */}
          <div className="md:col-span-7 flex flex-col">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B5D3B]">
              <MapPin className="w-3.5 h-3.5" />
              Made in {product.originCity}
              <span className="text-[#8E958F]">•</span>
              <span className="text-[#6B736C]">{product.urduTag}</span>
            </div>

            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mt-1">
              {product.name}
            </h2>

            <div className="flex flex-wrap items-center gap-3 mt-2">
              {product.reviewCount > 0 ? (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-[#C8922A] text-[#C8922A]" />
                  <span className="text-sm font-bold">{product.rating}</span>
                  <span className="text-xs text-[#6B736C]">
                    ({product.reviewCount} review{product.reviewCount > 1 ? 's' : ''})
                  </span>
                </div>
              ) : (
                <span className="text-xs font-semibold text-[#6B736C]">
                  No reviews yet
                </span>
              )}
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  product.stock <= 10
                    ? 'text-[#92400E] bg-[#FEF3C7]'
                    : 'text-[#0B5D3B] bg-[#0B5D3B]/10'
                }`}
              >
                {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                {product.soldCount > 0 ? ` • ${product.soldCount} sold` : ''}
              </span>
            </div>

            <div className="flex items-baseline gap-3 mt-4 pb-4 border-b border-[#E7E0D0]">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#141A16]">
                {formatPrice(product.pricePKR, currency)}
              </span>
              {product.originalPricePKR && (
                <span className="text-base text-[#8E958F] line-through">
                  {formatPrice(product.originalPricePKR, currency)}
                </span>
              )}
              <span className="text-xs font-semibold text-[#0B5D3B]">
                Incl. all taxes
              </span>
            </div>

            {/* Color Selection */}
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5C645E] mb-2">
                Shade / Finish: <span className="text-[#141A16]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.label}
                    onClick={() => setSelectedColor(c.label)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selectedColor === c.label
                        ? 'border-[#0B5D3B] bg-[#0B5D3B]/10 text-[#0B5D3B]'
                        : 'border-[#DED6C4] bg-white text-[#141A16]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex || '#777' }}
                    />
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Size / Option Selection */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C645E]">
                  Size / Variant
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('size')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5D3B] hover:underline cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  View Size &amp; Care Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const sStock = getSizeStock(product, size);
                  const out = sStock <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={out}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizeErr('');
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                        out
                          ? 'bg-[#F2EFE7] text-[#8E958F] border-[#E7E0D0] line-through cursor-not-allowed'
                          : selectedSize === size
                          ? 'bg-[#141A16] text-white border-[#141A16] cursor-pointer'
                          : 'bg-white text-[#141A16] border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {sizeErr && (
                <p className="text-xs font-semibold text-[#B42318] mt-2">{sizeErr}</p>
              )}
            </div>

            {/* Quantity & Add to Bag */}
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <div className="inline-flex items-center rounded-xl bg-white border border-[#DED6C4]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 text-[#141A16] hover:bg-[#FAF8F3] rounded-l-xl cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, activeStock), q + 1))}
                  className="p-3 text-[#141A16] hover:bg-[#FAF8F3] rounded-r-xl cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={() => {
                  if (!selectedSize) {
                    setSizeErr('Please select a size first.');
                    return;
                  }
                  const ok = addToCart(product, selectedSize, selectedColor, qty);
                  if (ok) setQuickViewProduct(null);
                }}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {activeStock > 0
                  ? `Add to Bag • ${formatPrice(activeUnitPrice * qty, currency)}`
                  : 'Out of Stock'}
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#B42318] text-white border-[#B42318]'
                    : 'bg-white text-[#141A16] border-[#DED6C4] hover:border-[#B42318]'
                }`}
                aria-label="Save to wishlist"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            </div>

            {/* Tabs: Details vs Size Guide vs Reviews */}
            <div className="mt-6 pt-4 border-t border-[#E7E0D0]">
              <div className="flex gap-4 border-b border-[#E7E0D0] mb-4 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'details'
                      ? 'border-[#0B5D3B] text-[#0B5D3B]'
                      : 'border-transparent text-[#6B736C]'
                  }`}
                >
                  Craft &amp; Details
                </button>
                <button
                  onClick={() => setActiveTab('size')}
                  className={`pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'size'
                      ? 'border-[#0B5D3B] text-[#0B5D3B]'
                      : 'border-transparent text-[#6B736C]'
                  }`}
                >
                  Size &amp; Care Guide
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'reviews'
                      ? 'border-[#0B5D3B] text-[#0B5D3B]'
                      : 'border-transparent text-[#6B736C]'
                  }`}
                >
                  Reviews ({product.reviews.length})
                </button>
              </div>

              {activeTab === 'details' && (
                <div className="space-y-3">
                  <p className="text-sm text-[#4B544E] leading-relaxed">
                    {product.description}
                  </p>
                  <ul className="space-y-1.5">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs sm:text-sm text-[#141A16]">
                        <Check className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-2 text-xs text-[#5C645E] pt-2">
                    <ShieldCheck className="w-4 h-4 text-[#0B5D3B]" />
                    7-Day Hassle-Free Exchange • Cash on Delivery &amp; JazzCash/Easypaisa Accepted
                  </div>
                </div>
              )}

              {activeTab === 'size' && (
                <div className="space-y-3 text-xs">
                  {product.category === 'footwear' ? (
                    <div className="rounded-2xl bg-white border border-[#E7E0D0] overflow-hidden">
                      <table className="w-full text-left">
                        <thead className="bg-[#FAF8F3] text-[#5C645E] uppercase text-[10px]">
                          <tr>
                            <th className="py-2 px-3">EU Size</th>
                            <th className="py-2 px-3">UK Size</th>
                            <th className="py-2 px-3">Foot Length</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F2EDE2] text-[#141A16]">
                          {[
                            ['36–37', 'UK 3.5–4.5', '23.0 – 23.8 cm'],
                            ['38–39', 'UK 5.5–6.5', '24.2 – 25.0 cm'],
                            ['40–41', 'UK 6.5–7.5', '25.5 – 26.2 cm'],
                            ['42–43', 'UK 8–9', '26.8 – 27.6 cm'],
                            ['44–45', 'UK 10–11', '28.3 – 29.0 cm'],
                          ].map((row) => (
                            <tr key={row[0]}>
                              <td className="py-2 px-3 font-bold">{row[0]}</td>
                              <td className="py-2 px-3">{row[1]}</td>
                              <td className="py-2 px-3">{row[2]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="p-3 bg-[#FAF8F3] text-[11px] text-[#5C645E]">
                        Tip: Genuine Pakistani cowhide &amp; khussa leather stretches ~3% after 2 wears. If between sizes, choose the snug fit.
                      </p>
                    </div>
                  ) : product.category === 'fashion' ? (
                    <div className="rounded-2xl bg-white border border-[#E7E0D0] overflow-hidden">
                      <table className="w-full text-left">
                        <thead className="bg-[#FAF8F3] text-[#5C645E] uppercase text-[10px]">
                          <tr>
                            <th className="py-2 px-3">Size</th>
                            <th className="py-2 px-3">Chest (in)</th>
                            <th className="py-2 px-3">Shirt Length</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F2EDE2] text-[#141A16]">
                          {[
                            ['S (38)', '39"', '41"'],
                            ['M (40)', '41"', '42.5"'],
                            ['L (42)', '43.5"', '44"'],
                            ['XL (44)', '46"', '45"'],
                          ].map((row) => (
                            <tr key={row[0]}>
                              <td className="py-2 px-3 font-bold">{row[0]}</td>
                              <td className="py-2 px-3">{row[1]}</td>
                              <td className="py-2 px-3">{row[2]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="p-3 bg-[#FAF8F3] text-[11px] text-[#5C645E]">
                        Care: Cold hand wash or gentle dry-clean inside out. Steam press embroidered zari borders on low heat.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4 space-y-2 text-[#4B544E]">
                      <p className="font-bold text-[#141A16]">Artisanal Specs &amp; Care Instructions</p>
                      <p>
                        Crafted in small batches at <strong>{product.artisanWorkshop}</strong> ({product.originCity}).
                        Every piece undergoes a 3-point authenticity &amp; finish inspection before protective packaging.
                      </p>
                      <p className="text-[11px] text-[#0B5D3B] font-semibold">
                        Free breakage or defect replacement within 7 days via TCS / Leopards pickup.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {product.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl bg-white border border-[#E7E0D0] p-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#141A16]">
                              {rev.author}
                            </span>
                            <span className="text-[11px] text-[#0B5D3B] bg-[#0B5D3B]/10 px-2 py-0.5 rounded-full">
                              {rev.city}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#8E958F]">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5 my-1">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="w-3 h-3 fill-[#C8922A] text-[#C8922A]"
                            />
                          ))}
                        </div>
                        <p className="text-xs text-[#4B544E]">{rev.comment}</p>
                      </div>
                    ))}
                  </div>

                  {/* Write a review */}
                  <form
                    onSubmit={handleSubmitReview}
                    className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 space-y-2.5"
                  >
                    <p className="text-xs font-bold text-[#141A16]">
                      Verified Buyer Review
                    </p>
                    <p className="text-[11px] text-[#4A524C]">
                      Order ID &amp; mobile are verified against delivered orders in our database. Reviews enter moderation and publish after staff approval.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        placeholder="Your name *"
                        className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                      />
                      <select
                        value={revCity}
                        onChange={(e) => setRevCity(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none"
                      >
                        {ALL_REVIEW_CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={revOrderId}
                        onChange={(e) => {
                          setRevOrderId(e.target.value);
                          setRevErr('');
                        }}
                        placeholder="Order ID (KHS-XXXX) *"
                        className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] text-xs uppercase outline-none focus:border-[#0B5D3B]"
                      />
                      <input
                        type="tel"
                        required
                        value={revPhone}
                        onChange={(e) => {
                          setRevPhone(e.target.value);
                          setRevErr('');
                        }}
                        placeholder="Order Mobile *"
                        className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                      />
                    </div>
                    {revErr && <p className="text-[11px] font-semibold text-[#B42318]">{revErr}</p>}
                    {revSuccess && <p className="text-[11px] font-semibold text-[#0B5D3B]">{revSuccess}</p>}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#5C645E]">Rating:</span>
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRevRating(num)}
                          className="cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              num <= revRating
                                ? 'fill-[#C8922A] text-[#C8922A]'
                                : 'text-stone-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={revComment}
                        onChange={(e) => setRevComment(e.target.value)}
                        placeholder="Share fabric, fit or delivery experience..."
                        className="flex-1 px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#0B5D3B] disabled:opacity-60 text-white text-xs font-bold hover:bg-[#08472D] cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        {submittingReview ? 'Saving...' : 'Submit'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
