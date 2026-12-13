import React from 'react';
import { Truck, RefreshCw, Globe, Wallet, ShieldCheck } from 'lucide-react';
import {
  CITY_DELIVERY_ESTIMATES,
  COD_MAX_LIMIT_PKR,
  FREE_DELIVERY_THRESHOLD_PKR,
  STANDARD_SHIPPING_FEE_PKR,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { formatPrice, getEstimatedDateRange, USD_RATE } from '../utils/currency';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

const FAQS = [
  {
    q: 'What is the standard delivery fee and free-shipping threshold?',
    a: `Standard nationwide shipping via TCS Express or Leopards Courier is Rs. ${STANDARD_SHIPPING_FEE_PKR}. Orders with a post-discount subtotal of Rs. ${FREE_DELIVERY_THRESHOLD_PKR.toLocaleString('en-PK')} or more qualify for free standard delivery across Pakistan.`,
  },
  {
    q: 'Are there Cash on Delivery (COD) limits and a confirmation process?',
    a: `Cash on Delivery is available across our 53 supported cities up to Rs. ${COD_MAX_LIMIT_PKR.toLocaleString('en-PK')} with zero extra COD surcharge. Orders above Rs. ${COD_MAX_LIMIT_PKR.toLocaleString('en-PK')} require manual advance payment via JazzCash, Easypaisa, or Raast IBFT (verified by staff before dispatch). Every COD order is confirmed via call or WhatsApp within 2 business hours before dispatch.`,
  },
  {
    q: 'How do damaged/wrong-item refunds and 7-day size exchanges work?',
    a: 'If an item arrives damaged or incorrect, message us within 48 hours for free reverse pickup and a full refund (within 5–7 working days via IBFT, JazzCash, or Easypaisa) or free replacement. For 7-day voluntary size exchanges (unworn, tags intact), a Rs. 250 courier pickup fee applies. Attar & unsealed gourmet items are excluded for hygiene unless damaged in transit.',
  },
  {
    q: 'Do you ship internationally and what currency is displayed?',
    a: `Checkout currently serves 53 verified cities across Pakistan and is always billed in PKR. International shipping is not integrated at checkout; currency can be toggled to USD for reference only at 1 USD = Rs. ${USD_RATE}.`,
  },
];

export const ShippingReturnsPage: React.FC = () => {
  const { currency } = useStore();

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Shipping & Returns' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Shipping, Cash on Delivery & 7-Day Returns Policy | Khaas.pk"
        description="Standard shipping Rs. 250 (free on orders of Rs. 4,999 or more post-discount) via TCS & Leopards COD across 53 Pakistani cities. Read our 7-day exchange and COD confirmation rules."
        canonicalPath="/shipping-returns"
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            url: `${SITE_URL}/shipping-returns`,
            name: 'Shipping & Returns — Khaas.pk',
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="max-w-2xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
          Pakistan Courier Coverage
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          Shipping, COD &amp; 7-Day Easy Exchange
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2">
          Transparent delivery fees across 53 verified Pakistani cities, COD confirmation rules, and return pickup policy.
        </p>
      </div>

      {/* Highlights */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          {
            icon: <Truck className="w-5 h-5" />,
            title: `Free ≥ ${formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)}`,
            desc: `On orders of ${formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)} or more (post-discount); ${formatPrice(STANDARD_SHIPPING_FEE_PKR, currency)} flat shipping otherwise.`,
          },
          {
            icon: <Wallet className="w-5 h-5" />,
            title: `COD Up to ${formatPrice(COD_MAX_LIMIT_PKR, currency)}`,
            desc: 'Confirmed by call/WhatsApp within 2 hours prior to courier dispatch.',
          },
          {
            icon: <RefreshCw className="w-5 h-5" />,
            title: '7-Day Exchange',
            desc: 'Free pickup for defective/wrong items; Rs. 250 courier fee for size swaps.',
          },
          {
            icon: <Globe className="w-5 h-5" />,
            title: '53 Verified Cities',
            desc: 'Checkout serves 53 verified TCS Express & Leopards COD cities in Pakistan.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl bg-white border border-[#E7E0D0] p-5 space-y-2"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center">
              {card.icon}
            </div>
            <h2 className="font-bold text-sm text-[#141A16]">{card.title}</h2>
            <p className="text-xs text-[#5C645E] leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* City Delivery Table */}
      <section className="rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-8 mb-10">
        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mb-1">
          Estimated Delivery Dates by City (Order Today)
        </h2>
        <p className="text-xs text-[#5C645E] mb-4">
          Estimates include 1–2 working days dispatch prep (5–7 working days for custom-stitched lawn) plus courier transit across Mon–Fri working days, excluding Saturdays, Sundays, and gazetted Pakistan public holidays. Other verified cities ship in 3–5 working days transit.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {Object.entries(CITY_DELIVERY_ESTIMATES).map(([city, info]) => (
            <div
              key={city}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3.5 rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1]"
            >
              <div>
                <span className="font-bold text-sm text-[#141A16]">{city}</span>
                <p className="text-[11px] text-[#4A524C]">{info.label}</p>
              </div>
              <span className="text-xs font-bold text-[#0B5D3B]">
                {getEstimatedDateRange(1 + info.minDays, 2 + info.maxDays)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
          Shipping, COD &amp; Return Policy FAQ
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl bg-white border border-[#E7E0D0] p-5 space-y-1.5"
            >
              <h3 className="font-bold text-sm sm:text-base text-[#141A16] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-1" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#5C645E] leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/refund-policy"
          className="px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
        >
          View Full Refund Policy
        </Link>
        <Link
          to="/track-order"
          className="px-6 py-3 rounded-full bg-white border border-[#DED6C4] text-[#141A16] text-sm font-bold"
        >
          Track Your Order
        </Link>
      </div>
    </div>
  );
};
