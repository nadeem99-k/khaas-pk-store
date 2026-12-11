import React, { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck, Truck, Wallet, MapPin, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';

export const HeroSection: React.FC = () => {
  const { setSelectedCategory, setOriginCity, products, setQuickViewProduct, currency } = useStore();
  const spotlightList = products.filter((p) =>
    ['prod-1', 'prod-10', 'prod-11', 'prod-9'].includes(p.id)
  );
  const [spotIdx, setSpotIdx] = useState(0);

  useEffect(() => {
    if (spotlightList.length <= 1) return;
    const timer = setInterval(() => {
      setSpotIdx((i) => (i + 1) % spotlightList.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [spotlightList.length]);

  const spotlightProduct = spotlightList[spotIdx] || products[0];

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="relative overflow-hidden bg-jaali-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:py-14">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B5D3B]/10 border border-[#0B5D3B]/20 text-[#0B5D3B] text-xs font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#0B5D3B] animate-pulse" />
              NEW SEASON • LAHORE • MULTAN • PESHAWAR • HUNZA
            </div>

            <h1 className="font-serif-editorial text-4xl sm:text-5xl xl:text-6xl font-bold text-[#141A16] leading-[1.08] tracking-tight">
              Pakistan’s Finest{' '}
              <span className="text-[#0B5D3B] italic font-semibold">Craft, Fashion</span>{' '}
              &amp; Everyday Heritage.
            </h1>

            <p className="text-base sm:text-lg text-[#4B544E] max-w-xl leading-relaxed">
              Curated directly from master workshops across Pakistan — embroidered Swiss lawn, Charsadda Peshawari chappals, Multani blue pottery &amp; Swati wool shawls, delivered nationwide with Cash on Delivery.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setOriginCity('All Cities');
                  scrollToCatalog();
                }}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#0B5D3B] hover:bg-[#08472D] text-white font-semibold text-sm sm:text-base shadow-lg shadow-[#0B5D3B]/20 transition-all cursor-pointer group"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => {
                  const bundles = document.getElementById('bundles-section');
                  if (bundles) bundles.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#F3EFE5] text-[#141A16] border border-[#DED6C4] font-semibold text-sm sm:text-base transition-all cursor-pointer"
              >
                Gift Bundles (Save 15%)
              </button>
            </div>

            {/* Pakistani Trust Strip */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E6DFCF]">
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
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#E4DCCB] bg-[#EDE7D9] aspect-[16/11] sm:aspect-[16/10]">
              <img
                src="/images/hero-banner.jpg"
                alt="Khaas.pk Pakistani Fashion & Artisanal Showcase"
                className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141A16]/75 via-[#141A16]/15 to-transparent" />

              {/* Top Right Rating Pill */}
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2">
                <Star className="w-4 h-4 fill-[#C8922A] text-[#C8922A]" />
                <div className="text-xs">
                  <span className="font-bold text-[#141A16]">4.9 / 5.0</span>
                  <span className="text-[#6B736C] ml-1">(12,400+ orders)</span>
                </div>
              </div>

              {/* Bottom Interactive Product Spotlight Card */}
              {spotlightProduct && (
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:min-w-[360px] sm:max-w-md bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-white/60 flex items-center justify-between gap-3">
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
                    <button
                      onClick={() => setQuickViewProduct(spotlightProduct)}
                      className="px-3 py-2 rounded-xl bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-semibold transition-colors cursor-pointer ml-1"
                    >
                      Quick View
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
