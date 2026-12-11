import React from 'react';
import { Link } from '../context/RouterContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { MapPin, ShieldCheck, Users } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'About Us' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="About Khaas.pk — Curated Pakistani Craft & Fashion | Lahore & Karachi"
        description="Learn about Khaas Heritage Retail (Khaas.pk), our direct workshop partnerships across Pakistan, and our quality inspection process in Lahore and Karachi."
        canonicalPath="/about"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-10 space-y-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Our Story • Khaas Heritage Retail
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
            Connecting Pakistani Workshops Directly With Modern Homes
          </h1>
          <p className="text-sm sm:text-base text-[#4B544E] mt-3 leading-relaxed">
            Khaas.pk was founded in Lahore to offer a curated, small-batch catalog of Pakistani craft and everyday wardrobe staples—without inflated retail markups or opaque sourcing.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 pt-2">
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-5 space-y-2">
            <Users className="w-5 h-5 text-[#0B5D3B]" />
            <h2 className="font-bold text-sm text-[#141A16]">Direct Workshop Sourcing</h2>
            <p className="text-xs text-[#5C645E] leading-relaxed">
              We commission small runs directly with family ateliers in Lahore, Peshawar, Multan, Swat, Bhit Shah, Bahawalpur, Chiniot, and Hunza at agreed upfront workshop pricing.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#0B5D3B]" />
            <h2 className="font-bold text-sm text-[#141A16]">3-Step Lahore Hub Check</h2>
            <p className="text-xs text-[#5C645E] leading-relaxed">
              Every suit, pair of chappals, ceramic vase, and honey jar is inspected for finish, sizing accuracy, and shock-resistant packaging before courier handover.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-5 space-y-2">
            <MapPin className="w-5 h-5 text-[#85580A]" />
            <h2 className="font-bold text-sm text-[#141A16]">Lahore &amp; Karachi Studios</h2>
            <p className="text-xs text-[#5C645E] leading-relaxed">
              Suite 14, MM Alam Road, Gulberg III, Lahore and Building 8-C, Block 4, Clifton, Karachi. Open 7 days a week, 10 AM – 10 PM PKT.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/artisans"
            className="px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
          >
            Explore Partner Workshops
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-full bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] text-sm font-bold"
          >
            Browse Curated Drop
          </Link>
        </div>
      </div>
    </div>
  );
};
