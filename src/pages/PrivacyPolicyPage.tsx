import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

export const PrivacyPolicyPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Privacy Policy' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Privacy Policy | Khaas.pk"
        description="How Khaas.pk collects, uses, and protects your order details, delivery address, and mobile number in Pakistan."
        canonicalPath="/privacy-policy"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <Breadcrumbs items={breadcrumbs} />

      <article className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-10 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Data Protection • Effective December 2026
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-1">
            Privacy Policy
          </h1>
        </div>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">1. Information We Collect</h2>
          <p>
            When you place an order or contact Khaas Heritage Retail (Khaas.pk), we collect only the details necessary to fulfill your parcel: your full name, mobile number (for COD confirmation and courier SMS/WhatsApp dispatch updates), delivery address, city, province, and optional email address.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">2. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>To confirm Cash on Delivery (COD) orders via phone call or WhatsApp prior to dispatch.</li>
            <li>To book and track shipments within Pakistan via TCS Express or Leopards Courier.</li>
            <li>To process 7-day size exchanges, breakage replacements, or refunds.</li>
            <li>Submitted orders, customer delivery details, promo redemptions, and verified product reviews are persisted securely in our server database. Your shopping bag and saved wishlist stay in your browser local storage until checked out.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">3. Order Lookup Privacy</h2>
          <p>
            Parcel tracking on Khaas.pk requires both your Order ID and your registered mobile number so customer names, addresses, and contact numbers are never exposed publicly.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#323A34] leading-relaxed">
          <h2 className="font-bold text-base text-[#141A16]">4. Contact &amp; Data Requests</h2>
          <p>
            To request deletion or correction of your contact records, email{' '}
            <a href="mailto:salam@khaas.pk" className="text-[#0B5D3B] font-semibold underline">
              salam@khaas.pk
            </a>{' '}
            or message our WhatsApp Concierge at +92 300 5422775 (Mon–Sun, 10:00 AM – 10:00 PM PKT).
          </p>
        </section>
      </article>
    </div>
  );
};
