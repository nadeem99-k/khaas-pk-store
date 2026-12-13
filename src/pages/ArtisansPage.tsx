import React from 'react';
import { MapPin, ArrowRight, Award, Users, ShieldCheck } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { ARTISAN_WORKSHOPS } from '../data/seoContent';
import { OptimizedImage } from '../components/OptimizedImage';

export const ArtisansPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Artisans & Heritage' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Pakistani Artisans & Regional Craft Workshops | Khaas.pk"
        description="Meet the master workshops behind Khaas.pk — from Lahore Zardozi tailors and Peshawar cobblers to Multan Kashikari potters, Swat weavers, and Bhit Shah Ajrak guilds."
        canonicalPath="/artisans"
        keywords="Pakistani artisans, Lahore embroidery, Multani blue pottery makers, Charsadda chappal cobblers, Swat Islampur weavers, Sindhi Ajrak Bhit Shah"
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: 'Pakistani Artisans & Workshops — Khaas.pk',
            url: `${SITE_URL}/artisans`,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="max-w-3xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
          Direct from Master Workshops
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          From Khyber to Karachi — Every Piece Tells a Pakistani Story
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2 leading-relaxed">
          We partner directly with family-run ateliers across Pakistan, eliminating middlemen to ensure fair artisan wages and rigorous 3-step quality checks before nationwide dispatch.
        </p>
      </div>

      {/* Impact Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#141A16]">9 Craft Cities</p>
            <p className="text-xs text-[#5C645E]">Direct atelier commissions across Pakistan</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#C8922A]/15 text-[#85580A] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#141A16]">Workshop Stamped</p>
            <p className="text-xs text-[#5C645E]">Named origin guild on every product page</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#141A16]">Upfront Workshop Pay</p>
            <p className="text-xs text-[#5C645E]">Artisans paid upfront on batch delivery to Lahore hub</p>
          </div>
        </div>
      </div>

      {/* Regional Workshop Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ARTISAN_WORKSHOPS.map((item) => (
          <article
            key={item.slug}
            className="group rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
          >
            <Link to={`/artisans/${item.slug}`} className="block aspect-[16/10] bg-[#F2EFE7] overflow-hidden relative">
              <OptimizedImage
                src={item.image}
                alt={`${item.workshopName} in ${item.city}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#141A16]/80 backdrop-blur-sm px-3 py-1 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-[#F4C465]" />
                {item.city}
              </span>
            </Link>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                  <Link to={`/artisans/${item.slug}`} className="hover:text-[#0B5D3B]">
                    {item.workshopName}
                  </Link>
                </h2>
                <p className="text-xs font-semibold text-[#85580A] mt-0.5">{item.craftFocus}</p>
                <p className="text-xs sm:text-sm text-[#5C645E] mt-2 leading-relaxed">
                  {item.overview}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-[#F2EDE2]">
                <Link
                  to={`/artisans/${item.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5D3B] hover:underline"
                >
                  Workshop Profile
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/shop?city=${encodeURIComponent(item.city.split(' ')[0])}`}
                  className="text-xs font-semibold text-[#5C645E] hover:text-[#141A16]"
                >
                  Shop Creations →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
