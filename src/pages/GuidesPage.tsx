import React from 'react';
import { BookOpen, ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { CARE_GUIDES } from '../data/seoContent';
import { PRODUCTS } from '../data/storeData';
import { Link } from '../context/RouterContext';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { OptimizedImage } from '../components/OptimizedImage';
import { ProductCard } from '../components/ProductCard';

interface GuidesPageProps {
  slug?: string;
}

export const GuidesPage: React.FC<GuidesPageProps> = ({ slug }) => {
  if (slug) {
    const article = CARE_GUIDES.find((g) => g.slug === slug);
    if (!article) {
      return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
          <SeoHead
            title="Guide Not Found | Khaas.pk"
            description="The requested Khaas.pk care guide could not be found."
            canonicalPath={`/guides/${slug}`}
            noindex
          />
          <h1 className="font-serif-editorial text-3xl font-bold text-[#141A16]">
            Guide Not Found
          </h1>
          <Link
            to="/guides"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            All Care &amp; Sizing Guides
          </Link>
        </div>
      );
    }

    const breadcrumbs = [
      { label: 'Home', to: '/' },
      { label: 'Care Guides', to: '/guides' },
      { label: article.title },
    ];
    const relatedProducts = PRODUCTS.filter((p) =>
      article.relatedProductSlugs.includes(p.slug)
    );

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <SeoHead
          title={`${article.title} | Khaas.pk`}
          description={article.summary}
          canonicalPath={`/guides/${article.slug}`}
          ogType="article"
          ogImage={article.image}
          jsonLd={[
            buildBreadcrumbJsonLd(breadcrumbs),
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: article.title,
              description: article.summary,
              image: `${SITE_URL}${article.image}`,
              url: `${SITE_URL}/guides/${article.slug}`,
              publisher: { '@type': 'Organization', name: 'Khaas.pk' },
            },
          ]}
        />

        <Breadcrumbs items={breadcrumbs} />

        <article className="rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden shadow-xs">
          <div className="aspect-[16/7] bg-[#EAE2D1]">
            <OptimizedImage
              src={article.image}
              alt={article.title}
              priority
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-10 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#0B5D3B]">
                <Link to={article.categoryLink} className="hover:underline">
                  {article.categoryLabel}
                </Link>
                <span className="text-[#8E958F]">•</span>
                <span className="inline-flex items-center gap-1 text-[#5C645E]">
                  <Clock className="w-3.5 h-3.5" />
                  {article.readTime}
                </span>
              </div>
              <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-2">
                {article.title}
              </h1>
              <p className="text-sm sm:text-base text-[#4A524C] mt-2 leading-relaxed">
                {article.summary}
              </p>
            </div>

            <div className="space-y-5 pt-2 border-t border-[#F2EDE2]">
              {article.sections.map((sec) => (
                <section key={sec.heading} className="space-y-1.5">
                  <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#141A16]">
                    {sec.heading}
                  </h2>
                  <p className="text-sm text-[#323A34] leading-relaxed">{sec.body}</p>
                </section>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-[#F2EDE2]">
              <Link
                to={article.categoryLink}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0B5D3B] text-white text-xs sm:text-sm font-bold"
              >
                Shop {article.categoryLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/guides"
                className="px-5 py-2.5 rounded-full bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] text-xs sm:text-sm font-semibold"
              >
                All Guides
              </Link>
            </div>
          </div>
        </article>

        {relatedProducts.length > 0 && (
          <section className="mt-10">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16] mb-4">
              Featured Pieces From This Guide
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const breadcrumbs = [{ label: 'Home', to: '/' }, { label: 'Care & Buying Guides' }];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Pakistani Craft Care, Chappal Sizing & COD Delivery Guides | Khaas.pk"
        description="Practical care and buying guides for Charsadda Peshawari chappals, embroidered 100-count Swiss lawn, Multani blue pottery, Swat wool shawls, Sindhi Ajrak, and oud attar."
        canonicalPath="/guides"
        jsonLd={[
          buildBreadcrumbJsonLd(breadcrumbs),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Khaas.pk Care & Buying Guides',
            url: `${SITE_URL}/guides`,
          },
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="max-w-2xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B] flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          Care &amp; Buying Guides
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          Pakistani Craft Care, Sizing &amp; Delivery Guides
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2">
          Learn how to size leather chappals accurately, preserve hand-embroidered lawn and vegetable-dyed Ajrak, and calculate COD working-day arrivals.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CARE_GUIDES.map((g) => (
          <article
            key={g.slug}
            className="rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
          >
            <Link to={`/guides/${g.slug}`} className="block aspect-[16/10] bg-[#EAE2D1]">
              <OptimizedImage src={g.image} alt={g.title} className="w-full h-full object-cover" />
            </Link>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#0B5D3B] mb-1">
                  <span>{g.categoryLabel}</span>
                  <span className="text-[#5C645E]">{g.readTime}</span>
                </div>
                <h2 className="font-serif-editorial text-xl font-bold text-[#141A16] leading-snug">
                  <Link to={`/guides/${g.slug}`} className="hover:text-[#0B5D3B]">
                    {g.title}
                  </Link>
                </h2>
                <p className="text-xs text-[#5C645E] mt-1.5 leading-relaxed">{g.summary}</p>
              </div>
              <Link
                to={`/guides/${g.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5D3B] hover:underline"
              >
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
