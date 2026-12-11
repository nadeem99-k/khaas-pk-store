import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Wallet,
  MapPin,
  Star,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Shirt,
  Footprints,
  Lamp,
  Sparkles,
  Droplets,
  Coffee,
  Flame,
  Clock,
  ShoppingBag,
  Gift,
  Mail,
  CheckCircle2,
  Award,
  RefreshCw,
  Headphones,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { CATEGORIES, BUNDLE_OFFERS } from '../data/storeData';
import { CategoryId } from '../types';
import { formatPrice, getDiscountPercent } from '../utils/currency';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { ProductCard } from '../components/ProductCard';

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  all: <LayoutGrid className="w-5 h-5" />,
  fashion: <Shirt className="w-5 h-5" />,
  footwear: <Footprints className="w-5 h-5" />,
  craft: <Lamp className="w-5 h-5" />,
  shawls: <Sparkles className="w-5 h-5" />,
  fragrance: <Droplets className="w-5 h-5" />,
  gourmet: <Coffee className="w-5 h-5" />,
};

function getSecondsUntilPktMidnight(): number {
  const pktOffsetMs = 5 * 60 * 60 * 1000;
  const nowPkt = new Date(Date.now() + pktOffsetMs);
  const secondsPassed =
    nowPkt.getUTCHours() * 3600 +
    nowPkt.getUTCMinutes() * 60 +
    nowPkt.getUTCSeconds();
  return Math.max(0, 86400 - secondsPassed);
}

export const HomePage: React.FC = () => {
  const { products, orders, currency, addToCart, pushToast, applyPromoCode } = useStore();

  const spotlightList = products.filter((p) =>
    ['prod-1', 'prod-10', 'prod-11', 'prod-9'].includes(p.id)
  );
  const [spotIdx, setSpotIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getSecondsUntilPktMidnight());
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('khaas_pk_newsletter_v1') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (spotlightList.length <= 1) return;
    const timer = setInterval(() => {
      setSpotIdx((i) => (i + 1) % spotlightList.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [spotlightList.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft(getSecondsUntilPktMidnight());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const spotlightProduct = spotlightList[spotIdx] || products[0];
  const flashProducts = products
    .filter((p) => p.badge === 'Flash Deal' || p.badge === 'Best Seller')
    .slice(0, 3);
  const featuredProducts = products.slice(0, 4);

  const uniqueOriginCitiesCount = useMemo(
    () => new Set(products.map((p) => p.originCity)).size,
    [products]
  );

  // Real reviews submitted by shoppers across the catalog
  const liveReviews = useMemo(() => {
    return products
      .flatMap((p) =>
        p.reviews.map((r) => ({
          ...r,
          productName: p.name,
          productSlug: p.slug,
        }))
      )
      .slice(0, 3);
  }, [products]);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    try {
      localStorage.setItem('khaas_pk_newsletter_v1', 'true');
    } catch {
      // ignore
    }
    pushToast('Welcome to Khaas Club!', 'Use code KHAAS500 for Rs. 500 off your order.', 'success');
    setEmail('');
  };

  return (
    <>
      <SeoHead
        title="Khaas.pk — Modern Pakistani Fashion, Craft & Lifestyle Store"
        description="Shop authentic Pakistani crafts, embroidered Swiss lawn, Charsadda Peshawari chappals, Multani blue pottery, Swati wool shawls & Hunza Sidr honey with Cash on Delivery nationwide."
        canonicalPath="/"
        keywords="Khaas.pk, Pakistani fashion online, Peshawari chappal, Multani blue pottery, embroidered lawn, cotton karandi kurta, Swati shawl, Sindhi Ajrak"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: 'Khaas.pk',
          url: SITE_URL,
          description:
            'Curated Pakistani fashion, artisan crafts, leather footwear, oud fragrances & gourmet specialties.',
          priceRange: 'PKR 3,450 - PKR 11,800',
          telephone: '+92-300-5422775',
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-jaali-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="min-w-0 lg:col-span-6 space-y-5 sm:space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B5D3B]/10 border border-[#0B5D3B]/20 text-[#0B5D3B] text-[11px] sm:text-xs font-semibold tracking-wide max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#0B5D3B] animate-pulse shrink-0" />
                <span className="break-words">
                  LAHORE • MULTAN • PESHAWAR • HUNZA • SWAT
                </span>
              </div>

              <h1 className="font-serif-editorial text-3xl sm:text-5xl xl:text-6xl font-bold text-[#141A16] leading-[1.08] tracking-tight">
                Pakistan’s Finest{' '}
                <span className="text-[#0B5D3B] italic font-semibold">Craft, Fashion</span>{' '}
                &amp; Everyday Heritage.
              </h1>

              <p className="text-sm sm:text-lg text-[#4B544E] max-w-xl leading-relaxed">
                Curated directly from master workshops across Pakistan — embroidered Swiss lawn, Charsadda Peshawari chappals, Multani blue pottery &amp; Swati wool shawls, delivered nationwide with Cash on Delivery.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#0B5D3B] hover:bg-[#08472D] text-white font-semibold text-sm sm:text-base shadow-lg shadow-[#0B5D3B]/20 transition-all group"
                >
                  Shop Collection
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  to="/bundles"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#F3EFE5] text-[#141A16] border border-[#DED6C4] font-semibold text-sm sm:text-base transition-all"
                >
                  Gift Bundles (Save 15%)
                </Link>
              </div>

              {/* Pakistani Trust Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E6DFCF]">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#141A16]">COD &amp; JazzCash</p>
                    <p className="text-[11px] text-[#6B736C]">Easypaisa &amp; Raast</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#C8922A]/15 text-[#9C6C15] flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#141A16]">TCS / Leopards</p>
                    <p className="text-[11px] text-[#6B736C]">Same-day Metro</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#141A16]">7-Day Exchange</p>
                    <p className="text-[11px] text-[#6B736C]">100% Authentic</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial Visual */}
            <div className="min-w-0 lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#E4DCCB] bg-[#EDE7D9] aspect-[16/11] sm:aspect-[16/10]">
                <img
                  src="/images/hero-banner.jpg"
                  alt="Khaas.pk Pakistani Fashion and Artisanal Showcase"
                  className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141A16]/70 via-[#141A16]/10 to-transparent" />

                {/* Top Right Real Catalog Pill */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-white/95 backdrop-blur-md px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl shadow-lg flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0B5D3B]" />
                  <div className="text-[11px] sm:text-xs font-bold text-[#141A16]">
                    {products.length} Creations • {uniqueOriginCitiesCount} Cities
                    {orders.length > 0 && (
                      <span className="text-[#0B5D3B] ml-1.5">• {orders.length} Order{orders.length > 1 ? 's' : ''}</span>
                    )}
                  </div>
                </div>

                {/* Desktop Spotlight Overlay */}
                {spotlightProduct && (
                  <div className="hidden sm:flex absolute bottom-4 left-4 right-4 sm:right-auto sm:min-w-[360px] sm:max-w-md bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-white/60 items-center justify-between gap-3">
                    <img
                      src={spotlightProduct.image}
                      alt={spotlightProduct.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#E7E0D0]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0B5D3B]">
                        <MapPin className="w-3 h-3" />
                        Featured from {spotlightProduct.originCity}
                      </div>
                      <p className="text-sm font-bold text-[#141A16] truncate mt-0.5">
                        {spotlightProduct.name}
                      </p>
                      <p className="text-xs font-semibold text-[#9C6C15]">
                        {formatPrice(spotlightProduct.pricePKR, currency)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSpotIdx((i) => (i - 1 + spotlightList.length) % spotlightList.length)
                        }
                        className="p-1.5 rounded-lg hover:bg-[#EFEAE0] text-[#5C645E] cursor-pointer"
                        aria-label="Previous spotlight item"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpotIdx((i) => (i + 1) % spotlightList.length)}
                        className="p-1.5 rounded-lg hover:bg-[#EFEAE0] text-[#5C645E] cursor-pointer"
                        aria-label="Next spotlight item"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/product/${spotlightProduct.slug}`}
                        className="px-3 py-2 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-semibold transition-colors ml-1"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Spotlight Card */}
              {spotlightProduct && (
                <div className="sm:hidden mt-3 bg-white rounded-2xl p-3 shadow-md border border-[#E7E0D0] flex items-center justify-between gap-2.5">
                  <img
                    src={spotlightProduct.image}
                    alt={spotlightProduct.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E7E0D0]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-[#0B5D3B]">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{spotlightProduct.originCity}</span>
                    </div>
                    <p className="text-xs font-bold text-[#141A16] truncate">
                      {spotlightProduct.name}
                    </p>
                    <p className="text-xs font-extrabold text-[#9C6C15]">
                      {formatPrice(spotlightProduct.pricePKR, currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSpotIdx((i) => (i + 1) % spotlightList.length)}
                      className="p-2 rounded-lg bg-[#FAF8F3] text-[#5C645E]"
                      aria-label="Next spotlight item"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/product/${spotlightProduct.slug}`}
                      className="px-3 py-2 rounded-xl bg-[#141A16] text-white text-xs font-semibold"
                    >
                      View
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Heritage Category Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between mb-5 gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
              Explore Departments
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mt-0.5">
              Shop by Heritage Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs sm:text-sm font-bold text-[#0B5D3B] hover:underline inline-flex items-center gap-1 shrink-0"
          >
            All Categories
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {CATEGORIES.map((cat) => {
            const target = cat.id === 'all' ? '/shop' : `/shop/${cat.id}`;
            const itemCount =
              cat.id === 'all'
                ? products.length
                : products.filter((p) => p.category === cat.id).length;

            return (
              <Link
                key={cat.id}
                to={target}
                className="group rounded-2xl p-3.5 text-left border bg-white text-[#141A16] border-[#E7E0D0] hover:border-[#0B5D3B]/50 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#FAF8F3] text-[#0B5D3B] group-hover:bg-[#0B5D3B] group-hover:text-white transition-colors">
                    {CATEGORY_ICONS[cat.id]}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F3] text-[#6B736C] border border-[#EAE2D1]">
                    {itemCount}
                  </span>
                </div>
                <p className="text-sm font-bold leading-tight">{cat.name}</p>
                <p className="text-[11px] mt-0.5 text-[#6B736C]">{cat.countLabel}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Daily PKT Midnight Deals Banner */}
      {flashProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="rounded-3xl bg-gradient-to-br from-[#141A16] via-[#17281F] to-[#0B5D3B] text-white p-5 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8922A]/20 border border-[#C8922A]/40 text-[#F4C465] text-xs font-bold uppercase tracking-wider mb-2">
                  <Flame className="w-3.5 h-3.5 fill-[#F4C465]" />
                  Aaj Ki Khaas Offer • Today’s Deals
                </div>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold">
                  Limited-Batch Pakistani Signatures
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                  <Clock className="w-4 h-4 text-[#F4C465]" />
                  <span>Ends midnight PKT:</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-xs sm:text-base font-bold">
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

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4">
              {flashProducts.map((product) => {
                const discount = getDiscountPercent(product.pricePKR, product.originalPricePKR);

                return (
                  <div
                    key={product.id}
                    className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 flex gap-3.5 items-center hover:bg-white/15 transition-colors"
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-white shrink-0 relative group"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {discount && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#C8922A] text-[#141A16] text-[10px] font-extrabold">
                          -{discount}%
                        </span>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-emerald-200 font-medium">
                        {product.originCity}
                      </p>
                      <h3 className="text-sm font-bold text-white truncate">
                        <Link to={`/product/${product.slug}`} className="hover:text-[#F4C465]">
                          {product.name}
                        </Link>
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

                      <p className="text-[11px] text-emerald-100 mt-1.5">
                        {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                        {product.soldCount > 0 ? ` • ${product.soldCount} sold` : ''}
                      </p>

                      <div className="flex items-center gap-2 mt-2.5">
                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => addToCart(product)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white text-[#141A16] hover:bg-[#F4C465] disabled:opacity-50 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
                        </button>
                        <Link
                          to={`/product/${product.slug}`}
                          className="py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Featured Creations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
              Signature Creations
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-0.5">
              Curated Workshop Releases
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs sm:text-sm font-bold transition-colors w-fit"
          >
            Explore All {products.length} Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Gift Bundles Highlight Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B] flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#C8922A]" />
              Khaas Tohfa • Save Up to 15%
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
              Curated Pakistani Gift &amp; Festive Sets
            </h2>
            <p className="text-sm text-[#5C645E]">
              Pair embroidered kurtas with Charsadda chappals and concentrated oud — {BUNDLE_OFFERS.length} ready-to-gift hampers with automatic savings and free nationwide shipping.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/bundles"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold transition-colors"
            >
              Browse Gift Bundles
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/artisans"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#FAF8F3] hover:bg-[#EFEAE0] text-[#141A16] border border-[#DED6C4] text-sm font-bold transition-colors"
            >
              Meet Our Artisans
            </Link>
          </div>
        </div>
      </section>

      {/* Guarantee Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-8 grid md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#141A16]">100% Genuine Craft Guarantee</h3>
              <p className="text-xs text-[#6B736C] mt-0.5">
                No mass-produced knockoffs. Every item carries workshop provenance.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C8922A]/15 text-[#9C6C15] flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#141A16]">7-Day Size Exchange &amp; Return</h3>
              <p className="text-xs text-[#6B736C] mt-0.5">
                Easy doorstep pickup via TCS or Leopards if sizing isn’t perfect.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#141A16]">Lahore &amp; Karachi Support</h3>
              <p className="text-xs text-[#6B736C] mt-0.5">
                Live Urdu &amp; English concierge on WhatsApp 7 days a week.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Customer Reviews (only renders submitted reviews, never fake testimonials) */}
      {liveReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
          <div className="text-center max-w-xl mx-auto mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
              Verified Feedback
            </p>
            <h2 className="font-serif-editorial text-3xl font-bold text-[#141A16] mt-1">
              Recent Customer Reviews
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {liveReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl bg-white border border-[#E7E0D0] p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= rev.rating
                            ? 'fill-[#C8922A] text-[#C8922A]'
                            : 'text-[#DED6C4]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#323A34] leading-relaxed">“{rev.comment}”</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#F2EDE2] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#141A16]">{rev.author}</p>
                    <p className="text-xs text-[#0B5D3B] font-medium">{rev.city}</p>
                  </div>
                  <Link
                    to={`/product/${rev.productSlug}`}
                    className="text-xs font-semibold text-[#5C645E] hover:text-[#0B5D3B] truncate max-w-[140px]"
                  >
                    {rev.productName}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Newsletter Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-3xl bg-[#0B5D3B] text-white p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="max-w-xl text-center lg:text-left">
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold">
              Join Khaas Club — Unlock Eid Drops &amp; Rs. 500 Off
            </h2>
            <p className="text-sm text-emerald-100 mt-1.5">
              Early access to limited-edition lawn launches, Swati winter shawls, and exclusive promo codes.
            </p>
          </div>

          {subscribed ? (
            <button
              type="button"
              onClick={() => applyPromoCode('KHAAS500')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 text-[#F4C465] shrink-0" />
              <span>
                Subscribed! Click to apply <strong className="text-[#F4C465] underline">KHAAS500</strong>
              </span>
            </button>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 sm:min-w-[320px]"
            >
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-emerald-200 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for Khaas Club"
                  className="w-full sm:w-72 pl-10 pr-4 py-3 rounded-xl bg-white/15 border border-white/25 text-white placeholder:text-emerald-100/80 text-sm outline-none focus:bg-white/20"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#C8922A] hover:bg-[#B27F1F] text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
};
