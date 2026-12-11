import React from 'react';
import { Lock } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export const AdminPage: React.FC = () => {
  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <SeoHead
        title="Restricted Access | Khaas.pk"
        description="Server-side authentication required for store administration."
        canonicalPath="/admin"
        noindex
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Restricted' }]} />

      <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-10 shadow-xs text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
          Restricted Access
        </h1>
        <p className="text-xs sm:text-sm text-[#4A524C] leading-relaxed">
          Store &amp; inventory management is disabled in the public client bundle and requires server-side authentication.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 rounded-full bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold transition-colors"
        >
          Return to Khaas.pk Storefront
        </Link>
      </div>
    </div>
  );
};
