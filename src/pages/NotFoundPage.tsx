import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { SeoHead } from '../components/SeoHead';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
      <SeoHead
        title="Page Not Found | Khaas.pk"
        description="The page you requested could not be found on Khaas.pk."
        canonicalPath="/404"
        noindex
      />
      <p className="text-xs font-bold uppercase tracking-widest text-[#C8922A]">404</p>
      <h1 className="font-serif-editorial text-4xl sm:text-5xl font-bold text-[#141A16]">
        Page Not Found
      </h1>
      <p className="text-sm text-[#5C645E] max-w-md mx-auto">
        The link you followed may have moved. Browse our curated Pakistani crafts, fashion, and gift sets below.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/shop"
          className="px-6 py-3 rounded-full bg-white border border-[#DED6C4] text-[#141A16] text-sm font-bold"
        >
          Explore Shop
        </Link>
      </div>
    </div>
  );
};
