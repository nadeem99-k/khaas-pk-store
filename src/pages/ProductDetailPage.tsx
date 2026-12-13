import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import {
  CITY_DELIVERY_ESTIMATES,
  DEFAULT_CITY_ESTIMATE,
  FREE_DELIVERY_THRESHOLD_PKR,
  PAKISTAN_CITIES,
  STANDARD_SHIPPING_FEE_PKR,
} from '../data/storeData';
import {
  formatPrice,
  getDiscountPercent,
  getEstimatedDateRange,
  getSizeStock,
  getVariantPricePKR,
} from '../utils/currency';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { OptimizedImage } from '../components/OptimizedImage';
import { ARTISAN_WORKSHOPS } from '../data/seoContent';
import { trackEvent } from '../utils/analytics';

const ALL_REVIEW_CITIES = Array.from(
  new Set(Object.values(PAKISTAN_CITIES).flat().filter((c) => !c.startsWith('Other')))
).sort();

const FOOTWEAR_SIZE_CHART = [
  { eu: '36', uk: '3.5', cm: '22.8 cm' },
  { eu: '37', uk: '4.5', cm: '23.5 cm' },
  { eu: '38', uk: '5.5', cm: '24.1 cm' },
  { eu: '39', uk: '6.5', cm: '24.8 cm' },
  { eu: '40', uk: '6–7.5', cm: '25.5 cm' },
  { eu: '41', uk: '7–8.5', cm: '26.2 cm' },
  { eu: '42', uk: '8', cm: '27.0 cm' },
  { eu: '43', uk: '9', cm: '27.8 cm' },
  { eu: '44', uk: '10', cm: '28.5 cm' },
  { eu: '45', uk: '11', cm: '29.2 cm' },
];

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
    submitProductReview,
    pushToast,
    recordProductView,
  } = useStore();
  const { navigate } = useRouter();

  const product = products.find((p) => p.slug === slug);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [etaCity, setEtaCity] = useState('Lahore');
  const [activeTab, setActiveTab] = useState<'details' | 'size' | 'reviews'>('details');
  const [sizeError, setSizeError] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [visibleReviews, setVisibleReviews] = useState(5);

  const touchStartX = useRef<number | null>(null);

  // Review form state
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revOrderId, setRevOrderId] = useState('');
  const [revPhone, setRevPhone] = useState('');
  const [revError, setRevError] = useState('');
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
      setActivePhotoIdx(0);
      setQty(1);
      setSizeError('');
      setActiveTab('details');
      setVisibleReviews(5);
      recordProductView(product.id);
      trackEvent('view_item', {
        currency: 'PKR',
        value: product.pricePKR,
        items: [{ item_id: product.sku, item_name: product.name, price: product.pricePKR }],
      });
    }
  }, [product?.id]);

  const activeVariant = useMemo(
    () => product?.colors.find((c) => c.label === selectedColor) || product?.colors[0],
    [product, selectedColor]
  );

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const variantImgs = activeVariant?.images;
    if (variantImgs && variantImgs.length > 0) return variantImgs;
    if (product.images && product.images.length > 0) return product.images;
    return [product.image];
  }, [product, activeVariant]);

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

  const activeUnitPricePKR = getVariantPricePKR(product, selectedSize);
  const activeStock = selectedSize ? getSizeStock(product, selectedSize) : product.stock;
  const activeLeadTime =
    selectedSize && product.sizeLeadTime ? product.sizeLeadTime[selectedSize] : undefined;

  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(activeUnitPricePKR, product.originalPricePKR);
  const freeGapPKR = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - activeUnitPricePKR);
  const cityEst = CITY_DELIVERY_ESTIMATES[etaCity] || DEFAULT_CITY_ESTIMATE;
  const isCustomStitched =
    Boolean(selectedSize) &&
    Boolean(product.sizeLeadTime?.[selectedSize]?.toLowerCase().includes('stitched'));
  const dispatchMinDays = isCustomStitched ? 5 : 1;
  const dispatchMaxDays = isCustomStitched ? 7 : 2;
  const dateRangeText = getEstimatedDateRange(
    dispatchMinDays + cityEst.minDays,
    dispatchMaxDays + cityEst.maxDays
  );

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

  const handleSelectColor = (label: string) => {
    setSelectedColor(label);
    setActivePhotoIdx(0);
  };

  const handleGalleryKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActivePhotoIdx((i) => (i + 1) % galleryImages.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActivePhotoIdx((i) => (i - 1 + galleryImages.length) % galleryImages.length);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      setActivePhotoIdx((i) =>
        dx < 0
          ? (i + 1) % galleryImages.length
          : (i - 1 + galleryImages.length) % galleryImages.length
      );
    }
    touchStartX.current = null;
  };

  const handleAdd = (buyNow = false) => {
    if (!selectedSize) {
      setSizeError('Please choose a size / option before continuing.');
      return;
    }
    setSizeError('');
    const ok = addToCart(product, selectedSize, selectedColor, qty, {
      openDrawer: !buyNow,
    });
    if (ok && buyNow) {
      navigate('/checkout');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingReview) return;
    setRevSuccess('');
    if (!revName.trim() || !revComment.trim() || !revOrderId.trim() || !revPhone.trim()) {
      setRevError('Please enter your name, review, Order ID, and registered mobile number.');
      return;
    }
    setRevError('');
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
      setRevError(
        res.error ||
          'No matching delivered order found for this product. Verified reviews require a delivered Order ID and matching mobile number.'
      );
      return;
    }
    setRevSuccess(
      res.message ||
        'Your Verified Buyer review entered our moderation queue and will appear once approved by staff.'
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
    const text = `Check out ${product.name} (${formatPrice(activeUnitPricePKR, currency)}) from Khaas.pk — Made in ${product.originCity}! ${SITE_URL}/product/${product.slug}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: product.reviews.filter((r) => r.rating === stars).length,
  }));

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: galleryImages.map((img) => `${SITE_URL}${img}`),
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
      price: activeUnitPricePKR,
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
        ogImage={galleryImages[0] || product.image}
        keywords={`${product.name}, ${product.originCity}, ${product.categoryLabel}, Pakistani craft, Khaas.pk`}
        jsonLd={[buildBreadcrumbJsonLd(breadcrumbItems), productSchema]}
      />

      <Breadcrumbs items={breadcrumbItems} />

      <div className="bg-white rounded-3xl border border-[#E7E0D0] shadow-xs p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Multi-Image Gallery */}
          <div
            className="min-w-0 lg:col-span-5 space-y-3 outline-none"
            tabIndex={0}
            onKeyDown={handleGalleryKeyDown}
            aria-label={`${product.name} image gallery. Use left and right arrow keys to switch photos.`}
          >
            <div
              className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#EAE2D1] border border-[#E7E0D0] group cursor-zoom-in"
              onClick={() => setZoomOpen(true)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <OptimizedImage
                src={galleryImages[activePhotoIdx] || galleryImages[0]}
                alt={`${product.name} (${selectedColor}) — View ${activePhotoIdx + 1}`}
                priority
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {discount && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#B42318] text-white text-xs font-extrabold">
                  {`Save ${discount}%`}
                </span>
              )}
              {product.badge && (
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#141A16]/85 text-white text-xs font-bold">
                  {product.badge}
                </span>
              )}

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((i) => (i - 1 + galleryImages.length) % galleryImages.length)
                    }
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#141A16] shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((i) => (i + 1) % galleryImages.length)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#141A16] shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[#141A16] text-[10px] font-bold shadow-xs cursor-pointer"
              >
                Tap to zoom
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-2">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#F2EFE7] ${
                    activePhotoIdx === idx
                      ? 'border-[#0B5D3B] ring-2 ring-[#0B5D3B]/20'
                      : 'border-[#E7E0D0] opacity-80 hover:opacity-100'
                  }`}
                >
                  <OptimizedImage
                    src={imgUrl}
                    alt={`${product.name} (${selectedColor}) thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-3.5 flex items-center justify-between gap-2 text-xs">
              <div>
                {(() => {
                  const matchedWorkshop = ARTISAN_WORKSHOPS.find((w) =>
                    w.productIds.includes(product.id)
                  );
                  return matchedWorkshop ? (
                    <Link
                      to={`/artisans/${matchedWorkshop.slug}`}
                      className="font-bold text-[#141A16] hover:text-[#0B5D3B] hover:underline block"
                    >
                      {product.artisanWorkshop} →
                    </Link>
                  ) : (
                    <p className="font-bold text-[#141A16]">{product.artisanWorkshop}</p>
                  );
                })()}
                <p className="text-[#5C645E]">
                  {product.soldCount > 0 ? `${product.soldCount} sold • ` : ''}
                  <strong className={activeStock <= 5 ? 'text-[#B42318]' : 'text-[#0B5D3B]'}>
                    {activeStock > 0
                      ? selectedSize
                        ? `${activeStock} in stock (${selectedSize})`
                        : `${product.stock} total across sizes`
                      : 'Sold out'}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySku}
                  className="p-2.5 rounded-xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer"
                  title={`Copy SKU ${product.sku}`}
                  aria-label="Copy product SKU"
                >
                  <Copy className="w-3.5 h-3.5 text-[#5C645E]" />
                </button>
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] font-semibold text-[#141A16] cursor-pointer"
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
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{`Made in ${product.originCity}`}</span>
                </span>
                <span lang="ur" dir="rtl" className="text-[#5C645E]">{product.urduTag}</span>
                <span className="text-[#5C645E]">{`• SKU: ${product.sku}`}</span>
              </div>

              <h1 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-[#141A16] mt-2 leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-2">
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
                      {`${product.rating} (${product.reviewCount} review${product.reviewCount > 1 ? 's' : ''})`}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                  >
                    No customer reviews yet — Be the first to review
                  </button>
                )}
              </div>
            </div>

            {/* Price & Explicit Delivery Cost */}
            <div className="space-y-1.5 pb-4 border-b border-[#E7E0D0]">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[#141A16]">
                  {formatPrice(activeUnitPricePKR, currency)}
                </span>
                {product.originalPricePKR && (
                  <span className="text-base text-[#5C645E] line-through">
                    {formatPrice(product.originalPricePKR, currency)}
                  </span>
                )}
                {freeGapPKR === 0 ? (
                  <span className="text-xs font-bold text-[#0B5D3B] bg-[#0B5D3B]/10 px-2.5 py-1 rounded-full">
                    Qualifies for FREE Standard Delivery
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[#5C645E]">
                    + {formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} standard shipping (add{' '}
                    <strong className="text-[#0B5D3B]">{formatPrice(freeGapPKR, currency)}</strong> more for free delivery)
                  </span>
                )}
              </div>
              {currency === 'USD' && (
                <p className="text-[11px] text-[#5C645E]">
                  Display currency in USD; final checkout billing is in PKR ({formatPrice(activeUnitPricePKR, 'PKR')}).
                </p>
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
                        onClick={() => handleSelectColor(c.label)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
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
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection (Explicit — never pre-selected for multi-size items) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C645E]">
                  Size / Option:{' '}
                  <span className={selectedSize ? 'text-[#141A16]' : 'text-[#85580A]'}>
                    {selectedSize || 'Select a size'}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('size')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size &amp; cm Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const sStock = getSizeStock(product, size);
                  const soldOutSize = sStock <= 0;
                  const active = selectedSize === size;
                  const delta = product.sizePriceDeltaPKR?.[size] || 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={soldOutSize}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizeError('');
                        setQty((q) => Math.min(q, Math.max(1, sStock)));
                      }}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        soldOutSize
                          ? 'bg-[#F2EFE7] text-[#8E958F] border-[#E7E0D0] line-through cursor-not-allowed'
                          : active
                          ? 'bg-[#141A16] text-white border-[#141A16] cursor-pointer'
                          : 'bg-white text-[#141A16] border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer'
                      }`}
                    >
                      <span>{size}</span>
                      {delta > 0 && !soldOutSize && (
                        <span className={`ml-1 text-[10px] ${active ? 'text-[#F4C465]' : 'text-[#0B5D3B]'}`}>
                          {`(+${formatPrice(delta, currency)})`}
                        </span>
                      )}
                      {soldOutSize && <span className="ml-1 text-[10px]">(Out)</span>}
                    </button>
                  );
                })}
              </div>

              {activeLeadTime && (
                <p className="text-xs font-semibold text-[#0B5D3B] mt-2">{activeLeadTime}</p>
              )}

              {sizeError && (
                <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3 py-2 rounded-xl mt-2">
                  {sizeError}
                </p>
              )}
            </div>

            {/* Qty + Add to Bag + Buy Now + Wishlist */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="inline-flex items-center rounded-xl bg-[#FAF8F3] border border-[#DED6C4] p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, activeStock), q + 1))}
                  className="w-10 h-10 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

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

              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={() => handleAdd(false)}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-50 text-white font-bold text-sm transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{activeStock <= 0 ? 'Sold Out' : 'Add to Bag'}</span>
              </button>

              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={() => handleAdd(true)}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-[#0B5D3B]/20 transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now (COD)</span>
              </button>
            </div>

            {/* City Delivery Estimator with Exact Dates & Explicit Fee */}
            <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141A16]">
                  <Truck className="w-4 h-4 text-[#0B5D3B]" />
                  Delivery Estimator:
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
                {`Estimated arrival: ${dateRangeText}`}
              </p>
              <p className="text-[11px] text-[#4A524C]">
                {isCustomStitched
                  ? `Dispatch: 5–7 working days (Custom Stitched) + Courier transit: ${cityEst.minDays}–${cityEst.maxDays} working days (${cityEst.label}). Mon–Fri working days (excl. public holidays).`
                  : `Dispatch: 1–2 working days + Courier transit: ${cityEst.minDays}–${cityEst.maxDays} working days (${cityEst.label}). Mon–Fri working days (excl. public holidays).`}
              </p>
              <p className="text-[11px] text-[#4A524C]">
                {`Standard delivery fee: ${formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} • Free on orders of ${formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more (post-discount total).`}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#5C645E] pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B5D3B] shrink-0" />
                <span>7-Day Easy Size Exchange • Cash on Delivery confirmed by call/WhatsApp</span>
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
              <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-5 text-sm text-[#323A34] space-y-4 max-w-3xl">
                {product.category === 'footwear' ? (
                  <>
                    <p className="font-bold text-[#141A16]">
                      Pakistani Footwear Conversion &amp; Foot-Length (cm) Chart
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#DED6C4] text-[#5C645E]">
                            <th className="py-2 pr-4">EU Size</th>
                            <th className="py-2 pr-4">UK Size</th>
                            <th className="py-2">Foot Length (cm)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAE2D1]">
                          {FOOTWEAR_SIZE_CHART.map((row) => (
                            <tr key={row.eu}>
                              <td className="py-1.5 pr-4 font-bold">{row.eu}</td>
                              <td className="py-1.5 pr-4">{row.uk}</td>
                              <td className="py-1.5 font-semibold text-[#0B5D3B]">{row.cm}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-[#5C645E]">
                      Measure heel-to-longest-toe against a wall in centimeters. Full-grain cowhide relaxes slightly after 2–3 wears.
                    </p>
                  </>
                ) : product.category === 'fashion' ? (
                  <>
                    <p className="font-bold text-[#141A16]">
                      Pakistani Pret Chest &amp; Custom Stitching Guide
                    </p>
                    <p>
                      XS: Chest 36" • S: Chest 38" • M: Chest 40" • L: Chest 42" • XL: Chest 44" • XXL: Chest 46".
                    </p>
                    {product.sizePriceDeltaPKR && (
                      <p className="text-xs font-semibold text-[#0B5D3B]">
                        Custom Stitched options include tailored lining &amp; finishing (+Rs. 1,500) and ship in 5–7 working days.
                      </p>
                    )}
                    <p className="text-xs text-[#5C645E]">
                      Care: Cold gentle wash separately; dry in shade to preserve natural dyes and zari embroidery.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-[#141A16]">
                      Dimensions &amp; Craft Care
                    </p>
                    <p>
                      Available options: {product.sizes.join(' • ')}. Fragile items ship in triple-layered protective packaging with free transit breakage replacement.
                    </p>
                  </>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="min-w-0 lg:col-span-7 space-y-4">
                  {/* Rating Breakdown */}
                  {product.reviewCount > 0 && (
                    <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4 grid sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-4 text-center">
                        <p className="text-3xl font-extrabold text-[#141A16]">{product.rating}</p>
                        <p className="text-xs text-[#5C645E]">
                          Based on {product.reviewCount} review{product.reviewCount > 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="sm:col-span-8 space-y-1">
                        {ratingCounts.map((row) => {
                          const pct = Math.round((row.count / product.reviewCount) * 100);
                          return (
                            <div key={row.stars} className="flex items-center gap-2 text-xs">
                              <span className="w-8 font-semibold">{row.stars}★</span>
                              <div className="flex-1 h-2 rounded-full bg-[#E7E0D0] overflow-hidden">
                                <div
                                  className="h-full bg-[#C8922A]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="w-7 text-right text-[#5C645E]">{row.count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {product.reviews.length === 0 ? (
                    <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-6 text-center">
                      <p className="text-sm font-bold text-[#141A16]">
                        No customer reviews yet for {product.name}
                      </p>
                      <p className="text-xs text-[#5C645E] mt-1">
                        Purchased this item? Enter your Order ID and mobile number to post a Verified Buyer review.
                      </p>
                    </div>
                  ) : (
                    <>
                      {product.reviews.slice(0, visibleReviews).map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                            <span className="font-bold text-[#141A16]">
                              {rev.author} • <span className="text-[#0B5D3B]">{rev.city}</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  rev.verified
                                    ? 'bg-[#0B5D3B]/10 text-[#0B5D3B]'
                                    : 'bg-white border border-[#DED6C4] text-[#5C645E]'
                                }`}
                              >
                                {rev.verified ? 'Verified Buyer' : 'Customer Review'}
                              </span>
                              <span className="text-[#5C645E]">{rev.date}</span>
                            </div>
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
                      ))}

                      {product.reviews.length > visibleReviews && (
                        <button
                          type="button"
                          onClick={() => setVisibleReviews((n) => n + 5)}
                          className="px-4 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs font-bold text-[#141A16] hover:border-[#0B5D3B] cursor-pointer"
                        >
                          Load More Reviews
                        </button>
                      )}
                    </>
                  )}
                </div>

                <form
                  onSubmit={handleSubmitReview}
                  className="min-w-0 lg:col-span-5 rounded-2xl bg-[#FAF8F3] border border-[#E7E0D0] p-5 space-y-3 h-fit"
                >
                  <p className="text-sm font-bold text-[#141A16]">Write a Customer Review</p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Your Name *"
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

                  {/* Mandatory Order Verification */}
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={revOrderId}
                      onChange={(e) => {
                        setRevOrderId(e.target.value);
                        setRevError('');
                      }}
                      placeholder="Order ID (e.g. KHS-XXXX) *"
                      className="px-3 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs uppercase outline-none focus:border-[#0B5D3B]"
                    />
                    <input
                      type="tel"
                      required
                      value={revPhone}
                      onChange={(e) => {
                        setRevPhone(e.target.value);
                        setRevError('');
                      }}
                      placeholder="Order Mobile (03XX-...) *"
                      className="px-3 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
                    />
                  </div>
                  <p className="text-[11px] text-[#4A524C]">
                    Verified Buyer Reviews: Order ID + registered mobile are verified against delivered orders in our database. Submitted reviews enter a moderation queue and publish only after staff approval.
                  </p>
                  {revError && (
                    <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3 py-2 rounded-xl">
                      {revError}
                    </p>
                  )}
                  {revSuccess && (
                    <p className="text-xs font-semibold text-[#0B5D3B] bg-[#0B5D3B]/10 px-3 py-2 rounded-xl">
                      {revSuccess}
                    </p>
                  )}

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
                    disabled={submittingReview}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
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
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${product.name}`}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={galleryImages[activePhotoIdx] || galleryImages[0]}
              alt={`${product.name} zoomed preview`}
              className="w-full max-h-[82vh] object-contain rounded-2xl bg-white"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="mt-3 mx-auto block px-5 py-2.5 rounded-full bg-white text-[#141A16] text-xs font-bold cursor-pointer"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
