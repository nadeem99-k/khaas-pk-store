import React from 'react';
import { Home, Store, Search, Heart, ShoppingBag } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const { isActive } = useRouter();
  const { cartCount, wishlist } = useStore();

  const openSearchMenu = () => {
    window.dispatchEvent(
      new CustomEvent('khaas:open-mobile-menu', { detail: { focusSearch: true } })
    );
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E7E0D0] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            isActive('/', true) ? 'text-[#0B5D3B]' : 'text-[#5C645E]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            isActive('/shop') || isActive('/product') ? 'text-[#0B5D3B]' : 'text-[#5C645E]'
          }`}
        >
          <Store className="w-5 h-5" />
          <span>Shop</span>
        </Link>

        <button
          type="button"
          onClick={openSearchMenu}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#5C645E] cursor-pointer"
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <Link
          to="/wishlist"
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            isActive('/wishlist') ? 'text-[#B42318]' : 'text-[#5C645E]'
          }`}
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#C8922A] text-white text-[9px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </div>
          <span>Saved</span>
        </Link>

        <Link
          to="/cart"
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            isActive('/cart') || isActive('/checkout') ? 'text-[#0B5D3B]' : 'text-[#5C645E]'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#0B5D3B] text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span>Bag</span>
        </Link>
      </div>
    </nav>
  );
};
