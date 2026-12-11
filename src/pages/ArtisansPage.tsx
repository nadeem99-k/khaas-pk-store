import React from 'react';
import { MapPin, ArrowRight, Award, Users, ShieldCheck } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { SeoHead, SITE_URL } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';

const CRAFTS_BY_CITY = [
  {
    city: 'Lahore',
    filterCity: 'Lahore',
    craft: 'Walled City Zardozi & Tailoring',
    image: '/images/womens-lawn.jpg',
    desc: '100-count Swiss lawn, bridal tilla embroidery & bespoke cotton-karandi tailoring crafted by Gulberg and Androon Lahore master tailors.',
  },
  {
    city: 'Peshawar',
    filterCity: 'Peshawar',
    craft: 'Charsadda & Namak Mandi Leather',
    image: '/images/peshawari-chappal.jpg',
    desc: 'Hand-welted vegetable-tanned cowhide Peshawari chappals crafted by third-generation cobblers using solid brass buckles.',
  },
  {
    city: 'Multan',
    filterCity: 'Multan',
    craft: 'Hussain Agahi Blue Kashikari',
    image: '/images/multani-pottery.jpg',
    desc: 'Mineral-oxide cobalt blue & turquoise glazed ceramics hand-painted and fired in traditional Multani kilns.',
  },
  {
    city: 'Hunza & Swat',
    filterCity: 'Hunza',
    craft: 'Islampur Looms & Karakoram Harvest',
    image: '/images/hunza-honey.jpg',
    desc: 'Pure sheep-wool handloom shawls from Swat Valley, raw Himalayan Sidr honey, and sun-dried organic mountain delicacies.',
  },
  {
    city: 'Hyderabad (Bhit Shah)',
    filterCity: 'Hyderabad',
    craft: 'Khatri Block-Printed Sindhi Ajrak',
    image: '/images/sindhi-ajrak.jpg',
    desc: '14-stage vegetable-dyed hand-block printed cotton Ajrak printed with carved acacia wood blocks and natural indigo & madder dyes.',
  },
  {
    city: 'Chiniot & Bahawalpur',
    filterCity: 'Chiniot',
    craft: 'Sheesham Tarkashi & Rohi Tilla',
    image: '/images/chiniot-box.jpg',
    desc: 'Kiln-seasoned rosewood keepsake boxes inlaid with brass wire in Chiniot alongside cushioned tilla khussas from Bahawalpur.',
  },
];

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
        {CRAFTS_BY_CITY.map((item) => (
          <article
            key={item.city}
            className="group rounded-3xl bg-white border border-[#E7E0D0] overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#F2EFE7] overflow-hidden relative">
              <img
                src={item.image}
                alt={`${item.craft} in ${item.city}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#141A16]/80 backdrop-blur-sm px-3 py-1 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-[#F4C465]" />
                {item.city}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                  {item.craft}
                </h2>
                <p className="text-xs sm:text-sm text-[#5C645E] mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <Link
                to={`/shop?city=${encodeURIComponent(item.filterCity)}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5D3B] mt-4 hover:underline"
              >
                Explore {item.filterCity} Crafts
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
