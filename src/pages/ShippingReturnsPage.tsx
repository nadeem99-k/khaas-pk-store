import React from 'react';
import { Truck, RefreshCw, Globe, Wallet, ShieldCheck } from 'lucide-react';
import { CITY_DELIVERY_ESTIMATES, FREE_DELIVERY_THRESHOLD_PKR } from '../data/storeData';
import { Link } from '../context/RouterContext';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

const FAQS = [
  {
    q: 'How long does Cash on Delivery take across Pakistan?',
    a: 'Lahore, Karachi, Islamabad, and Rawalpindi orders arrive in 1–2 working days (with same-day rider dispatch before 2 PM). Multan, Peshawar, Faisalabad, and Hyderabad take 2–3 working days, while Quetta and Gilgit-Baltistan take 3–5 working days via TCS / Leopards.',
  },
  {
    q: 'Is Cash on Delivery available nationwide with no extra fee?',
    a: 'Yes! COD is available across 120+ Pakistani cities with zero extra COD surcharge. Orders above Rs. 4,999 enjoy completely free nationwide shipping.',
  },
  {
    q: 'How does the 7-day easy size exchange work?',
    a: 'If your kurta, lawn, or Peshawari chappal size is not ideal, message our WhatsApp concierge within 7 days of delivery. We arrange doorstep pickup via TCS or Leopards and ship your replacement size.',
  },
  {
    q: 'Do you ship Pakistani crafts overseas to the UK, UAE, or US?',
    a: 'Yes, we ship worldwide via DHL Express from Lahore. Contact our concierge on WhatsApp or email salam@khaas.pk for international air-freight quotes.',
  },
];

export const ShippingReturnsPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Shipping & Returns' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Shipping, Cash on Delivery & 7-Day Returns Policy | Khaas.pk"
        description="Free nationwide delivery above Rs. 4,999 across 120+ Pakistani cities via TCS & Leopards COD. Learn about same-day metro delivery and 7-day easy size exchanges."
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
          Nationwide Logistics &amp; Guarantees
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          Shipping, COD &amp; 7-Day Easy Exchange
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2">
          Fast, insured courier delivery across 120+ Pakistani cities with zero-hassle exchanges.
        </p>
      </div>

      {/* Highlights */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          {
            icon: <Truck className="w-5 h-5" />,
            title: `Free Above Rs. ${FREE_DELIVERY_THRESHOLD_PKR.toLocaleString('en-PK')}`,
            desc: 'Flat Rs. 250 standard shipping below threshold.',
          },
          {
            icon: <Wallet className="w-5 h-5" />,
            title: 'Zero-Fee COD',
            desc: 'Pay cash at doorstep, JazzCash, Easypaisa, or Raast.',
          },
          {
            icon: <RefreshCw className="w-5 h-5" />,
            title: '7-Day Exchange',
            desc: 'Hassle-free doorstep courier pickup for size swaps.',
          },
          {
            icon: <Globe className="w-5 h-5" />,
            title: 'Overseas DHL',
            desc: 'Worldwide shipping to UK, UAE, USA, and Canada.',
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
            <p className="text-xs text-[#6B736C] leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* City Delivery Table */}
      <section className="rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-8 mb-10">
        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mb-4">
          Estimated Delivery Times by City
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {Object.entries(CITY_DELIVERY_ESTIMATES).map(([city, estimate]) => (
            <div
              key={city}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3.5 rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1]"
            >
              <span className="font-bold text-sm text-[#141A16]">{city}</span>
              <span className="text-xs font-medium text-[#0B5D3B]">{estimate}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
          Frequently Asked Questions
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
          to="/track-order"
          className="px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
        >
          Track Your Order
        </Link>
        <Link
          to="/contact"
          className="px-6 py-3 rounded-full bg-white border border-[#DED6C4] text-[#141A16] text-sm font-bold"
        >
          Contact Concierge
        </Link>
      </div>
    </div>
  );
};
