import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

export const TermsPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Terms of Service' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Terms of Service | Khaas.pk"
        description="Terms governing orders, pricing in PKR, promo code rules, COD limits, and artisanal variations on Khaas.pk."
        canonicalPath="/terms"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <Breadcrumbs items={breadcrumbs} />

      <article className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-10 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Khaas Heritage Retail • Terms
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-1">
            Terms of Service
          </h1>
        </div>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">1. Pricing &amp; Billing Currency</h2>
          <p>
            All orders on Khaas.pk are billed in Pakistani Rupees (PKR). When USD display is selected, prices and thresholds are converted using our reference display rate (1 USD = Rs. 278 PKR) for convenience only.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">2. Cash on Delivery (COD) Confirmation</h2>
          <p>
            COD is available nationwide up to a maximum order value of Rs. 35,000. Orders above Rs. 35,000 require advance payment via JazzCash, Easypaisa, Raast IBFT, or Card. All COD orders are confirmed via phone call or WhatsApp within 2 business hours prior to dispatch.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">3. Promo Code &amp; Bundle Policy</h2>
          <p>
            Promo codes do not stack with bundle set discounts or existing seasonal markdowns unless explicitly stated in the code terms. Minimum eligible order values are evaluated before shipping fees.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">4. Handcrafted Variations</h2>
          <p>
            Because many pieces (such as Multani Kashikari pottery, Bhit Shah Ajrak, and Chiniot wood inlay) are hand-finished in small batches, minor variations in brushstroke, block alignment, or wood grain are natural marks of workshop craft.
          </p>
        </section>
      </article>
    </div>
  );
};
