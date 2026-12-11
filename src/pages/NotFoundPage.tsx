import React, { useState } from 'react';
import { ArrowLeft, Search, PackageSearch, MessageCircle } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { SeoHead } from '../components/SeoHead';

export const NotFoundPage: React.FC = () => {
  const { navigate } = useRouter();
  const [q, setQ] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = q.trim();
    navigate(clean ? `/shop?q=${encodeURIComponent(clean)}` : '/shop');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center space-y-5">
      <SeoHead
        title="Page Not Found | Khaas.pk"
        description="The page you requested could not be found on Khaas.pk."
        canonicalPath="/404"
        noindex
      />
      <div className="w-14 h-14 rounded-2xl bg-[#0B5D3B] text-white font-serif-editorial text-3xl font-bold flex items-center justify-center mx-auto shadow-md">
        خ
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#85580A]">Error 404</p>
      <h1 className="font-serif-editorial text-3xl sm:text-5xl font-bold text-[#141A16]">
        We Couldn’t Find That Page
      </h1>
      <p className="text-sm text-[#5C645E] max-w-md mx-auto">
        The link you followed may have moved. Search our catalog below or jump straight to our store pages.
      </p>

      <form onSubmit={handleSearch} className="max-w-md mx-auto flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B736C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search kurta, chappal, Multani pottery..."
            aria-label="Search store"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold cursor-pointer"
        >
          Search
        </button>
      </form>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141A16] hover:bg-[#0B5D3B] text-white text-sm font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Shop All Collections
        </Link>
        <Link
          to="/track-order"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-[#DED6C4] text-[#141A16] text-sm font-bold"
        >
          <PackageSearch className="w-4 h-4 text-[#0B5D3B]" />
          Track Order
        </Link>
        <a
          href="https://wa.me/923005422775?text=Assalam-o-Alaikum%20Khaas.pk%2C%20I%20need%20help%20finding%20a%20product."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366]/15 border border-[#25D366]/40 text-[#0B5D3B] text-sm font-bold"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp Help
        </a>
      </div>
    </div>
  );
};
