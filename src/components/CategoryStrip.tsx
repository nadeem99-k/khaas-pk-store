import React from 'react';
import {
  LayoutGrid,
  Shirt,
  Footprints,
  Lamp,
  Sparkles,
  Droplets,
  Coffee,
} from 'lucide-react';
import { CATEGORIES } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { CategoryId } from '../types';

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  all: <LayoutGrid className="w-5 h-5" />,
  fashion: <Shirt className="w-5 h-5" />,
  footwear: <Footprints className="w-5 h-5" />,
  craft: <Lamp className="w-5 h-5" />,
  shawls: <Sparkles className="w-5 h-5" />,
  fragrance: <Droplets className="w-5 h-5" />,
  gourmet: <Coffee className="w-5 h-5" />,
};

export const CategoryStrip: React.FC = () => {
  const { selectedCategory, setSelectedCategory, products } = useStore();

  const handleSelect = (id: CategoryId) => {
    setSelectedCategory(id);
    const el = document.getElementById('catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-end justify-between mb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Explore Departments
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16] mt-0.5">
            Shop by Heritage Category
          </h2>
        </div>
        <span className="hidden sm:inline text-xs font-medium text-[#6B736C]">
          Authentic Pakistani Crafts &amp; Modern Pret
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          const itemCount =
            cat.id === 'all'
              ? products.length
              : products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => handleSelect(cat.id)}
              className={`group rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0B5D3B] text-white border-[#0B5D3B] shadow-md shadow-[#0B5D3B]/15 -translate-y-0.5'
                  : 'bg-white text-[#141A16] border-[#E7E0D0] hover:border-[#0B5D3B]/40 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-white/15 text-[#F4C465]'
                      : 'bg-[#FAF8F3] text-[#0B5D3B] group-hover:bg-[#0B5D3B]/10'
                  }`}
                >
                  {CATEGORY_ICONS[cat.id]}
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white/15 text-emerald-100'
                      : 'bg-[#FAF8F3] text-[#6B736C] border border-[#EAE2D1]'
                  }`}
                >
                  {itemCount}
                </span>
              </div>
              <p className="text-sm font-bold leading-tight">{cat.name}</p>
              <p
                className={`text-[11px] mt-0.5 ${
                  isActive ? 'text-emerald-100' : 'text-[#6B736C]'
                }`}
              >
                {cat.countLabel}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
