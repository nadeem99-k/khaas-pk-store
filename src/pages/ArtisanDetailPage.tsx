import React from 'react';
import { MapPin, ArrowLeft, ShieldCheck } from 'lucide-react';
import { ARTISAN_WORKSHOPS } from '../data/seoContent';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { OptimizedImage } from '../components/OptimizedImage';
import { ProductCard } from '../components/ProductCard';

interface ArtisanDetailPageProps {
  slug: string;
}

export const ArtisanDetailPage: React.FC<ArtisanDetailPageProps> = ({ slug }) => {
  const { products } = useStore();
  const workshop = ARTISAN_WORKSHOPS.find((w) => w.slug === slug);

  if (!workshop) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <SeoHead
          title="Artisan Workshop Not Found | Khaas.pk"
          description="Workshop profile not found."
          canonicalPath={`/artisans/${slug}`}
          noindex
        />
        <h1 className="font-serif-editorial text-3xl font-bold text-[#141A16]">
          Workshop Not Found
        </h1>
        <Link
          to="/artisans"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Artisan Workshops
        </Link>
      </div>
    );
  }

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Artisans & Heritage', to: '/artisans' },
    { label: workshop.workshopName },
  ];

  const workshopProducts = products.filter((p) => workshop.productIds.includes(p.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      <SeoHead
        title={`${workshop.workshopName} (${workshop.city}) | Khaas.pk`}
        description={workshop.overview}
        canonicalPath={`/artisans/${workshop.slug}`}
        ogImage={workshop.image}
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: `${workshop.workshopName} — Khaas.pk`,
            url: `${SITE_URL}/artisans/${workshop.slug}`,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden grid md:grid-cols-12 shadow-xs">
        <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-[#EAE2D1]">
          <OptimizedImage
            src={workshop.image}
            alt={`${workshop.workshopName} in ${workshop.city}`}
            priority
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {workshop.city} • {workshop.regionLabel}
            </span>
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16]">
            {workshop.workshopName}
          </h1>
          <p className="text-xs font-bold text-[#85580A]">{workshop.craftFocus}</p>
          <p className="text-sm text-[#323A34] leading-relaxed">{workshop.overview}</p>
          <div className="rounded-xl bg-[#FAF8F3] border border-[#E7E0D0] p-3.5 flex items-start gap-2.5 text-xs text-[#4A524C]">
            <ShieldCheck className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-0.5" />
            <span>{workshop.qualityNote}</span>
          </div>
        </div>
      </div>

      {workshopProducts.length > 0 && (
        <section>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mb-4">
            Creations From This Workshop
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {workshopProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
