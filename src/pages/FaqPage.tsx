import React from 'react';
import { HelpCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { STORE_FAQS, CARE_GUIDES } from '../data/seoContent';
import { Link } from '../context/RouterContext';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

export const FaqPage: React.FC = () => {
  const breadcrumbs = [{ label: 'Home', to: '/' }, { label: 'FAQ' }];
  const flatFaqs = STORE_FAQS.flatMap((g) => g.items);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Frequently Asked Questions — COD, Shipping & Sizing | Khaas.pk"
        description="Answers to common questions about Cash on Delivery limits, Rs. 4,999 free shipping, promo code rules, working-day estimates, and 7-day size exchanges on Khaas.pk."
        canonicalPath="/faq"
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: flatFaqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'FAQ — Khaas.pk',
            url: `${SITE_URL}/faq`,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="max-w-2xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B] flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5" />
          Customer Help Center
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2">
          Everything about Pakistani Cash on Delivery verification, Rs. 4,999 free shipping, promo eligibility, and 7-day exchanges.
        </p>
      </div>

      <div className="space-y-8">
        {STORE_FAQS.map((group) => (
          <section key={group.category} className="space-y-3">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
              {group.category}
            </h2>
            <div className="space-y-3">
              {group.items.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl bg-white border border-[#E7E0D0] p-5 space-y-1.5"
                >
                  <h3 className="font-bold text-sm sm:text-base text-[#141A16] flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-1" />
                    <span>{item.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A524C] leading-relaxed pl-6">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10 rounded-3xl bg-[#FAF8F3] border border-[#E7E0D0] p-6 space-y-4">
        <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
          Product Care &amp; Sizing Guides
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CARE_GUIDES.map((g) => (
            <Link
              key={g.slug}
              to={`/guides/${g.slug}`}
              className="rounded-2xl bg-white border border-[#DED6C4] hover:border-[#0B5D3B] p-4 flex flex-col justify-between gap-2 transition-colors"
            >
              <span className="text-sm font-bold text-[#141A16] leading-snug">{g.title}</span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5D3B]">
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
