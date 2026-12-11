import React, { useState } from 'react';
import { MapPin, Award, RefreshCw, Headphones, Mail, CheckCircle2, Star, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const CRAFTS_BY_CITY = [
  {
    city: 'Lahore',
    filterCity: 'Lahore',
    craft: 'Walled City Zardozi & Tailoring',
    desc: '100-count Swiss lawn, bridal embroidery & bespoke cotton-karandi tailoring.',
  },
  {
    city: 'Peshawar',
    filterCity: 'Peshawar',
    craft: 'Charsadda & Namak Mandi Leather',
    desc: 'Hand-welted cowhide Peshawari chappals crafted by third-generation cobblers.',
  },
  {
    city: 'Multan',
    filterCity: 'Multan',
    craft: 'Hussain Agahi Blue Kashikari',
    desc: 'Mineral-oxide cobalt blue & turquoise glazed ceramics fired in traditional kilns.',
  },
  {
    city: 'Hunza & Swat',
    filterCity: 'Hunza',
    craft: 'Islampur Looms & Karakoram Harvest',
    desc: 'Pure sheep-wool handloom shawls, raw Himalayan Sidr honey, and organic delicacies.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Mahnoor Zubair',
    city: 'DHA Phase 6, Karachi',
    quote:
      'Ordered the Emerald Lawn suit and Multani pottery vase on Thursday — received both on Friday afternoon via TCS. Packaging and fabric quality easily beat high-street malls.',
  },
  {
    name: 'Omer Farooq Cheema',
    city: 'F-7/2, Islamabad',
    quote:
      'Finally an online Pakistani store that respects authentic artisans. The Swati wool shawl and Sultan-e-Oud attar are extraordinary gifts.',
  },
  {
    name: 'Sadia & Tariq',
    city: 'Model Town, Lahore',
    quote:
      'Paid via JazzCash on checkout and got instant WhatsApp confirmation. The Peshawari chappal sizing was accurate and super comfortable.',
  },
];

export const ArtisansAndTrust: React.FC = () => {
  const { pushToast, setOriginCity, setSelectedCategory, applyPromoCode } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('khaas_pk_newsletter_v1') === 'true';
    } catch {
      return false;
    }
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    try {
      localStorage.setItem('khaas_pk_newsletter_v1', 'true');
    } catch {
      // ignore
    }
    pushToast('Welcome to Khaas Club!', 'Use code KHAAS500 for Rs. 500 off your order.', 'success');
    setEmail('');
  };

  const handleCityClick = (city: string) => {
    setSelectedCategory('all');
    setOriginCity(city);
    const el = document.getElementById('catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Craft Origin Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-10 shadow-xs">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
              Direct from Workshops
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-1">
              From Khyber to Karachi — Every Piece Tells a Pakistani Story
            </h2>
            <p className="text-sm text-[#5C645E] mt-2">
              We partner directly with family-run ateliers across Pakistan, ensuring fair artisan wages and rigorous 3-step quality checks before dispatch.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CRAFTS_BY_CITY.map((item) => (
              <button
                key={item.city}
                type="button"
                onClick={() => handleCityClick(item.filterCity)}
                className="group text-left rounded-2xl bg-[#FAF8F3] border border-[#EAE2D1] p-5 hover:border-[#0B5D3B] hover:bg-white hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5D3B] bg-[#0B5D3B]/10 px-2.5 py-1 rounded-full mb-3">
                    <MapPin className="w-3.5 h-3.5" />
                    {item.city}
                  </div>
                  <h3 className="font-bold text-base text-[#141A16]">{item.craft}</h3>
                  <p className="text-xs text-[#5C645E] mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5D3B] mt-3 group-hover:translate-x-0.5 transition-transform">
                  Explore {item.filterCity} Crafts
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>

          {/* 3 Guarantee Pillars */}
          <div className="grid md:grid-cols-3 gap-4 mt-8 pt-8 border-t border-[#EFEAE0]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#141A16]">100% Genuine Craft Guarantee</h4>
                <p className="text-xs text-[#6B736C] mt-0.5">
                  No mass-produced knockoffs. Every item carries workshop provenance.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#C8922A]/15 text-[#9C6C15] flex items-center justify-center shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#141A16]">7-Day Size Exchange &amp; Return</h4>
                <p className="text-xs text-[#6B736C] mt-0.5">
                  Easy doorstep pickup via TCS or Leopards if sizing isn’t perfect.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#141A16]">Lahore &amp; Karachi Support</h4>
                <p className="text-xs text-[#6B736C] mt-0.5">
                  Live Urdu &amp; English concierge on WhatsApp 7 days a week.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="text-center max-w-xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Trusted Nationwide
          </p>
          <h2 className="font-serif-editorial text-3xl font-bold text-[#141A16] mt-1">
            Loved Across 120+ Pakistani Cities
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-3xl bg-white border border-[#E7E0D0] p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="w-4 h-4 fill-[#C8922A] text-[#C8922A]"
                    />
                  ))}
                </div>
                <p className="text-sm text-[#323A34] leading-relaxed">
                  “{t.quote}”
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EDE2]">
                <p className="text-sm font-bold text-[#141A16]">{t.name}</p>
                <p className="text-xs text-[#0B5D3B] font-medium">{t.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-3xl bg-[#0B5D3B] text-white p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="max-w-xl text-center lg:text-left">
            <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold">
              Join Khaas Club — Unlock Eid Drops &amp; Rs. 500 Off
            </h3>
            <p className="text-sm text-emerald-100 mt-1.5">
              Early access to limited-edition lawn launches, Swati winter shawls, and exclusive promo codes.
            </p>
          </div>

          {subscribed ? (
            <button
              type="button"
              onClick={() => applyPromoCode('KHAAS500')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 text-[#F4C465]" />
              <span>
                Subscribed! Click to apply <strong className="text-[#F4C465] underline">KHAAS500</strong>
              </span>
            </button>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 min-w-[300px]"
            >
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-emerald-200 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full sm:w-72 pl-10 pr-4 py-3 rounded-xl bg-white/15 border border-white/25 text-white placeholder:text-emerald-100/80 text-sm outline-none focus:bg-white/20"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#C8922A] hover:bg-[#B27F1F] text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
};
