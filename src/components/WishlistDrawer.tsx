import React from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';

export const WishlistDrawer: React.FC = () => {
  const {
    products,
    wishlist,
    toggleWishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    addToCart,
    setQuickViewProduct,
    currency,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={() => setIsWishlistOpen(false)}
    >
      <aside
        className="w-full max-w-md bg-[#FAF8F3] h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-[#E7E0D0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-[#E7E0D0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B42318]/10 text-[#B42318] flex items-center justify-center">
              <Heart className="w-5 h-5 fill-[#B42318]" />
            </div>
            <div>
              <h2 className="font-bold text-base text-[#141A16]">Saved Wishlist</h2>
              <p className="text-xs text-[#6B736C]">{savedProducts.length} favorites saved</p>
            </div>
          </div>
          <button
            onClick={() => setIsWishlistOpen(false)}
            className="p-2 rounded-full hover:bg-[#EFEAE0] text-[#141A16] cursor-pointer"
            aria-label="Close wishlist"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#EFEAE0] flex items-center justify-center mb-4">
                <Heart className="w-7 h-7 text-[#6B736C]" />
              </div>
              <p className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                No saved favorites yet
              </p>
              <p className="text-sm text-[#6B736C] mt-1 max-w-xs">
                Tap the heart icon on any item to save it here for Eid or gift shopping.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-[#E7E0D0] p-3.5 flex gap-3.5 items-center"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  onClick={() => {
                    setQuickViewProduct(product);
                    setIsWishlistOpen(false);
                  }}
                  className="w-20 h-20 rounded-xl object-cover bg-[#F2EFE7] shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-[#0B5D3B]">
                    {product.originCity}
                  </p>
                  <h3
                    onClick={() => {
                      setQuickViewProduct(product);
                      setIsWishlistOpen(false);
                    }}
                    className="text-sm font-bold text-[#141A16] truncate cursor-pointer hover:text-[#0B5D3B]"
                  >
                    {product.name}
                  </h3>
                  <p className="text-sm font-extrabold text-[#141A16] mt-1">
                    {formatPrice(product.pricePKR, currency)}
                  </p>
                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      onClick={() => addToCart(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Move to Bag
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="p-1.5 rounded-lg border border-[#DED6C4] text-[#8E958F] hover:text-[#B42318] hover:border-[#B42318] transition-colors cursor-pointer"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
