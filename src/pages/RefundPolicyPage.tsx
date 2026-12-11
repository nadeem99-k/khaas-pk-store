import React from 'react';
import { Link } from '../context/RouterContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

export const RefundPolicyPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Refund Policy' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Refund, Breakage & Return Policy | Khaas.pk"
        description="Learn how Khaas.pk handles damaged or wrong-item refunds, 7-day exchanges, refund timelines, and hygiene exclusions."
        canonicalPath="/refund-policy"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <Breadcrumbs items={breadcrumbs} />

      <article className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-10 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Buyer Protection
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-1">
            Refund &amp; Return Policy
          </h1>
        </div>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">1. Damaged, Defective, or Wrong Items</h2>
          <p>
            If your parcel arrives damaged (including pottery or glass honey jars in transit) or you receive an incorrect item/size, share a clear photo on WhatsApp (+92 300 5422775) or email <a href="mailto:salam@khaas.pk" className="text-[#0B5D3B] font-semibold underline">salam@khaas.pk</a> within <strong>48 hours of delivery</strong>. We arrange free reverse pickup and issue either a free replacement or a full refund.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">2. Refund Method &amp; Timeline</h2>
          <p>
            Approved refunds are processed within <strong>5–7 working days</strong> after inspection via your choice of Raast/Bank IBFT, JazzCash, Easypaisa, or original card reversal. For Cash on Delivery (COD) orders, refunds are transferred directly to your nominated IBAN, JazzCash, or Easypaisa account.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">3. Return Pickup &amp; Exchange Costs</h2>
          <p>
            Return pickup is <strong>100% free</strong> for damaged, defective, or wrong-item claims. For 7-day voluntary size exchanges or change-of-mind returns (unworn, unwashed, original tags &amp; packaging intact), a flat Rs. 250 courier pickup fee applies.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">4. Hygiene &amp; Custom-Stitched Exclusions</h2>
          <p>
            For hygiene and food safety, <strong>Attar &amp; Oud fragrances</strong> and <strong>Desi Gourmet jars/hampers</strong> cannot be returned or exchanged once their tamper-evident seal is broken (unless damaged in transit). Custom-stitched lawn suits tailored to order are eligible for alteration support rather than cash refunds unless defective.
          </p>
        </section>

        <div className="pt-2">
          <Link
            to="/shipping-returns"
            className="text-sm font-bold text-[#0B5D3B] hover:underline"
          >
            Read Shipping, COD &amp; International Delivery Details →
          </Link>
        </div>
      </article>
    </div>
  );
};
