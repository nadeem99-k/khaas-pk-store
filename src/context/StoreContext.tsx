import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  CategoryId,
  CurrencyCode,
  OrderRecord,
  Product,
  ProductReview,
  ToastMessage,
} from '../types';
import { BUNDLE_OFFERS, INITIAL_SAMPLE_ORDERS, PRODUCTS, PROMO_CODES } from '../data/storeData';

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  orders: OrderRecord[];
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  selectedCategory: CategoryId;
  setSelectedCategory: (cat: CategoryId) => void;
  originCity: string;
  setOriginCity: (city: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isTrackerOpen: boolean;
  setIsTrackerOpen: (open: boolean) => void;
  trackedOrderId: string;
  setTrackedOrderId: (id: string) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  recordProductView: (productId: string) => void;
  promoCode: string;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  giftWrap: boolean;
  setGiftWrap: (v: boolean) => void;
  giftMessage: string;
  setGiftMessage: (msg: string) => void;
  addToCart: (product: Product, size?: string, color?: string, qty?: number) => void;
  addBundleToCart: (productIds: string[], bundleTitle: string) => void;
  updateCartQty: (productId: string, size: string, color: string, delta: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  addOrder: (order: OrderRecord) => void;
  advanceOrderStatus: (orderId: string) => void;
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => void;
  cartCount: number;
  cartSubtotalPKR: number;
  bundleDiscountPKR: number;
  promoDiscountPKR: number;
  discountPKR: number;
  toasts: ToastMessage[];
  pushToast: (title: string, subtitle?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  CART: 'khaas_pk_cart_v1',
  WISHLIST: 'khaas_pk_wishlist_v1',
  ORDERS: 'khaas_pk_orders_v1',
  CURRENCY: 'khaas_pk_currency_v1',
  REVIEWS: 'khaas_pk_reviews_v1',
  PROMO: 'khaas_pk_promo_v1',
  RECENT: 'khaas_pk_recent_v1',
  GIFT: 'khaas_pk_gift_v1',
  STOCK: 'khaas_pk_stock_v1',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>(() =>
    readJsonStorage(STORAGE_KEYS.REVIEWS, {})
  );

  const [stockOverrides, setStockOverrides] = useState<
    Record<string, { stock: number; soldCount: number }>
  >(() => readJsonStorage(STORAGE_KEYS.STOCK, {}));

  const products: Product[] = PRODUCTS.map((p) => {
    const extra = customReviews[p.id] || [];
    const stockState = stockOverrides[p.id];
    const merged = extra.length > 0 ? [...extra, ...p.reviews] : p.reviews;
    const avg =
      extra.length > 0
        ? Number((merged.reduce((acc, r) => acc + r.rating, 0) / merged.length).toFixed(1))
        : p.rating;

    return {
      ...p,
      reviews: merged,
      reviewCount: p.reviewCount + extra.length,
      rating: avg,
      stock: stockState ? stockState.stock : p.stock,
      soldCount: stockState ? stockState.soldCount : p.soldCount,
    };
  });

  const [cart, setCart] = useState<CartItem[]>(() => readJsonStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.WISHLIST, ['prod-1', 'prod-3'])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.RECENT, ['prod-2', 'prod-5', 'prod-11'])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJsonStorage(STORAGE_KEYS.ORDERS, INITIAL_SAMPLE_ORDERS)
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENCY);
      return saved === 'USD' ? 'USD' : 'PKR';
    } catch {
      return 'PKR';
    }
  });

  const [promoCode, setPromoCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROMO);
      return saved && PROMO_CODES[saved] ? saved : '';
    } catch {
      return '';
    }
  });

  const initialGift = readJsonStorage<{ giftWrap: boolean; giftMessage: string }>(
    STORAGE_KEYS.GIFT,
    { giftWrap: false, giftMessage: '' }
  );
  const [giftWrap, setGiftWrap] = useState<boolean>(initialGift.giftWrap);
  const [giftMessage, setGiftMessage] = useState<string>(initialGift.giftMessage);

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [originCity, setOriginCity] = useState<string>('All Cities');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState('KHS-1042');
  const [quickViewProduct, setQuickViewProductState] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const recordProductView = (productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  };

  const setQuickViewProduct = (p: Product | null) => {
    setQuickViewProductState(p);
    if (p) {
      recordProductView(p.id);
    }
  };

  // Persist states
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentlyViewed));
    } catch {
      // ignore
    }
  }, [recentlyViewed]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(customReviews));
    } catch {
      // ignore
    }
  }, [customReviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROMO, promoCode);
    } catch {
      // ignore
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GIFT, JSON.stringify({ giftWrap, giftMessage }));
    } catch {
      // ignore
    }
  }, [giftWrap, giftMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stockOverrides));
    } catch {
      // ignore
    }
  }, [stockOverrides]);

  // Escape key & body scroll lock when overlays are open
  const anyOverlayOpen =
    isCartOpen || isWishlistOpen || isCheckoutOpen || isTrackerOpen || quickViewProduct !== null;

  useEffect(() => {
    if (anyOverlayOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (quickViewProduct) setQuickViewProductState(null);
        else if (isCheckoutOpen) setIsCheckoutOpen(false);
        else if (isTrackerOpen) setIsTrackerOpen(false);
        else if (isCartOpen) setIsCartOpen(false);
        else if (isWishlistOpen) setIsWishlistOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quickViewProduct, isCheckoutOpen, isTrackerOpen, isCartOpen, isWishlistOpen]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (
    title: string,
    subtitle?: string,
    type: ToastMessage['type'] = 'success'
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 3400);
  };

  const addToCart = (
    product: Product,
    size?: string,
    color?: string,
    qty = 1
  ) => {
    if (product.stock <= 0) {
      pushToast('Out of Stock', `${product.name} is currently sold out.`, 'warning');
      return;
    }
    const chosenSize = size || product.sizes[0];
    const chosenColor = color || product.colors[0]?.label || 'Standard';

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === chosenSize &&
          item.selectedColor === chosenColor
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(product.stock, updated[idx].quantity + qty),
        };
        return updated;
      }
      return [
        ...prev,
        {
          product,
          quantity: Math.min(product.stock, qty),
          selectedSize: chosenSize,
          selectedColor: chosenColor,
        },
      ];
    });
    pushToast(
      `Added to Bag`,
      `${product.name} (${chosenSize} • ${chosenColor})`,
      'success'
    );
  };

  const addBundleToCart = (productIds: string[], bundleTitle: string) => {
    const matched = productIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p && p.stock > 0));
    if (matched.length === 0) return;

    setCart((prev) => {
      const next = [...prev];
      for (const product of matched) {
        const chosenSize = product.sizes[0];
        const chosenColor = product.colors[0]?.label || 'Standard';
        const idx = next.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.selectedSize === chosenSize &&
            item.selectedColor === chosenColor
        );
        if (idx > -1) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(product.stock, next[idx].quantity + 1),
          };
        } else {
          next.push({
            product,
            quantity: 1,
            selectedSize: chosenSize,
            selectedColor: chosenColor,
          });
        }
      }
      return next;
    });
    pushToast('Bundle Added to Bag!', `${bundleTitle} (${matched.length} items)`, 'success');
    setIsCartOpen(true);
  };

  const updateCartQty = (
    productId: string,
    size: string,
    color: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor === color
          ) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return {
              ...item,
              quantity: Math.min(item.product.stock, nextQty),
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor === color
          )
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
    setGiftWrap(false);
    setGiftMessage('');
  };

  const toggleWishlist = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        pushToast('Removed from Wishlist', prod?.name, 'info');
        return prev.filter((id) => id !== productId);
      } else {
        pushToast('Saved to Wishlist', prod?.name, 'success');
        return [productId, ...prev];
      }
    });
  };

  const applyPromoCode = (rawCode: string): boolean => {
    const code = rawCode.trim().toUpperCase();
    if (!code || !PROMO_CODES[code]) {
      pushToast('Invalid Promo Code', 'Try PAKISTAN10, EID20 or KHAAS500', 'warning');
      return false;
    }
    setPromoCode(code);
    pushToast('Promo Applied!', PROMO_CODES[code].label, 'success');
    return true;
  };

  const removePromoCode = () => {
    setPromoCode('');
    pushToast('Promo Code Removed', undefined, 'info');
  };

  const addOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setTrackedOrderId(order.orderId);
    setStockOverrides((prev) => {
      const next = { ...prev };
      for (const item of order.items) {
        const base = PRODUCTS.find((p) => p.id === item.productId);
        if (!base) continue;
        const curr = next[item.productId] || {
          stock: base.stock,
          soldCount: base.soldCount,
        };
        next[item.productId] = {
          stock: Math.max(0, curr.stock - item.quantity),
          soldCount: curr.soldCount + item.quantity,
        };
      }
      return next;
    });
  };

  const advanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderId !== orderId) return o;
        if (o.statusStep >= 4) return o;
        return { ...o, statusStep: o.statusStep + 1 };
      })
    );
    pushToast('Courier Scan Updated', `Tracking status refreshed for ${orderId}`, 'info');
  };

  const addProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date' | 'verified'>
  ) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'Just now',
      verified: true,
    };
    setCustomReviews((prev) => ({
      ...prev,
      [productId]: [newReview, ...(prev[productId] || [])],
    }));
    pushToast('Shukriya! Review Published', 'Your feedback helps Pakistani shoppers.', 'success');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalPKR = cart.reduce(
    (sum, item) => sum + item.product.pricePKR * item.quantity,
    0
  );

  // Calculate automatic bundle savings for complete bundle sets present in the cart
  let bundleDiscountPKR = 0;
  for (const bundle of BUNDLE_OFFERS) {
    const qtyByProduct = bundle.productIds.map((pid) =>
      cart
        .filter((item) => item.product.id === pid)
        .reduce((sum, item) => sum + item.quantity, 0)
    );
    const completeSets = Math.min(...qtyByProduct);
    if (completeSets > 0) {
      const oneSetTotal = bundle.productIds.reduce((sum, pid) => {
        const prod = products.find((p) => p.id === pid);
        return sum + (prod ? prod.pricePKR : 0);
      }, 0);
      bundleDiscountPKR += Math.round((oneSetTotal * completeSets * bundle.discountPercent) / 100);
    }
  }

  let promoDiscountPKR = 0;
  const afterBundleSubtotal = Math.max(0, cartSubtotalPKR - bundleDiscountPKR);
  if (promoCode && PROMO_CODES[promoCode] && afterBundleSubtotal > 0) {
    const rule = PROMO_CODES[promoCode];
    promoDiscountPKR =
      rule.type === 'percent'
        ? Math.round((afterBundleSubtotal * rule.value) / 100)
        : Math.min(afterBundleSubtotal, rule.value);
  }
  const discountPKR = bundleDiscountPKR + promoDiscountPKR;

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        wishlist,
        recentlyViewed,
        orders,
        currency,
        setCurrency,
        selectedCategory,
        setSelectedCategory,
        originCity,
        setOriginCity,
        searchQuery,
        setSearchQuery,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isTrackerOpen,
        setIsTrackerOpen,
        trackedOrderId,
        setTrackedOrderId,
        quickViewProduct,
        setQuickViewProduct,
        recordProductView,
        promoCode,
        applyPromoCode,
        removePromoCode,
        giftWrap,
        setGiftWrap,
        giftMessage,
        setGiftMessage,
        addToCart,
        addBundleToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        addOrder,
        advanceOrderStatus,
        addProductReview,
        cartCount,
        cartSubtotalPKR,
        bundleDiscountPKR,
        promoDiscountPKR,
        discountPKR,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
