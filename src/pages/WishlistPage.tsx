import React from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { products, wishlist } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Saved Wishlist | Khaas.pk"
        description="View your saved Pakistani fashion, footwear, and artisan crafts on Khaas.pk."
        canonicalPath="/wishlist"
        noindex
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Saved Wishlist' }]} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#B42318]">
            Personal Collection
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-0.5">
            Saved Wishlist ({savedProducts.length})
          </h1>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B5D3B] hover:underline"
        >
          Browse More Crafts
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-[#EFEAE0] flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7 text-[#6B736C]" />
          </div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
            No saved favorites yet
          </h2>
          <p className="text-sm text-[#6B736C] max-w-md mx-auto">
            Tap the heart icon on any item while browsing to save it for Eid, weddings, or gift shopping.
          </p>
          <Link
            to="/shop"
            className="inline-block mt-2 px-6 py-3 rounded-full bg-[#0B5D3B] text-white text-sm font-bold"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
