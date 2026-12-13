import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  CategoryId,
  CurrencyCode,
  OrderRecord,
  Product,
  ProductReview,
  ToastMessage,
} from '../types';
import { BUNDLE_OFFERS, PRODUCTS, PROMO_CODES } from '../data/storeData';
import { normalizePkPhone } from '../../shared/catalogData';
import {
  formatPrice,
  formatSelectedSizeLabel,
  getSizeStock,
  getVariantPricePKR,
} from '../utils/currency';
import {
  CreateOrderPayload,
  createOrderApi,
  fetchApprovedReviewsApi,
  fetchLiveCatalogApi,
  submitReviewApi,
} from '../utils/api';
import { trackEvent } from '../utils/analytics';

export interface PromoResult {
  ok: boolean;
  message: string;
  discountPKR: number;
}

interface StoreContextValue {
  products: Product[];
  refreshCatalog: () => Promise<void>;
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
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
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  recordProductView: (productId: string) => void;
  promoCode: string;
  promoNote: string;
  applyPromoCode: (code: string) => PromoResult;
  removePromoCode: () => void;
  giftWrap: boolean;
  setGiftWrap: (v: boolean) => void;
  giftMessage: string;
  setGiftMessage: (msg: string) => void;
  addToCart: (
    product: Product,
    size?: string,
    color?: string,
    qty?: number,
    options?: { openDrawer?: boolean }
  ) => boolean;
  addBundleToCart: (
    selections: { productId: string; size: string; color: string }[],
    bundleTitle: string
  ) => void;
  updateCartQty: (productId: string, size: string, color: string, delta: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeServerOrder: (
    payload: CreateOrderPayload
  ) => Promise<{ ok: boolean; order?: OrderRecord; error?: string }>;
  submitProductReview: (payload: {
    productId: string;
    orderId: string;
    mobile: string;
    author: string;
    city: string;
    rating: number;
    comment: string;
  }) => Promise<{ ok: boolean; message?: string; error?: string }>;
  cartCount: number;
  cartSubtotalPKR: number;
  bundleDiscountPKR: number;
  promoDiscountPKR: number;
  discountPKR: number;
  toasts: ToastMessage[];
  pushToast: (
    title: string,
    subtitle?: string,
    type?: ToastMessage['type'],
    dedupeKey?: string
  ) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  CART: 'khaas_pk_cart_v4',
  WISHLIST: 'khaas_pk_wishlist_v4',
  CURRENCY: 'khaas_pk_currency_v4',
  PROMO: 'khaas_pk_promo_v4',
  RECENT: 'khaas_pk_recent_v4',
  GIFT: 'khaas_pk_gift_v4',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export { normalizePkPhone };

export function evaluatePromoForCart(
  rawCode: string,
  cart: CartItem[],
  bundleDiscountPKR: number,
  currency: CurrencyCode
): PromoResult {
  const code = rawCode.trim().toUpperCase();
  const rule = PROMO_CODES[code];
  if (!code || !rule) {
    return {
      ok: false,
      message: 'Promo code not recognized.',
      discountPKR: 0,
    };
  }

  const expiry = new Date(`${rule.expiresAt}T23:59:59+05:00`);
  if (Date.now() > expiry.getTime()) {
    return {
      ok: false,
      message: `Code ${code} expired on ${rule.expiresAt}.`,
      discountPKR: 0,
    };
  }

  if (bundleDiscountPKR > 0) {
    return {
      ok: false,
      message: 'Promo codes cannot be stacked with automatic Bundle Set discounts.',
      discountPKR: 0,
    };
  }

  if (cart.length === 0) {
    return {
      ok: false,
      message: 'Add items to your bag before applying a promo code.',
      discountPKR: 0,
    };
  }

  const eligibleLines = cart.filter((item) => {
    const isOnSale =
      Boolean(item.product.originalPricePKR) &&
      (item.product.originalPricePKR as number) > item.product.pricePKR;
    if (rule.excludeSaleItems && isOnSale) return false;
    if (rule.eligibleCategories && !rule.eligibleCategories.includes(item.product.category)) {
      return false;
    }
    return true;
  });

  const eligibleSubtotalPKR = eligibleLines.reduce(
    (sum, item) => sum + item.unitPricePKR * item.quantity,
    0
  );

  if (eligibleSubtotalPKR === 0) {
    return {
      ok: false,
      message: `${code} is not eligible for sale items or this category. (${rule.terms})`,
      discountPKR: 0,
    };
  }

  if (eligibleSubtotalPKR < rule.minOrderPKR) {
    return {
      ok: false,
      message: `${code} requires at least ${formatPrice(rule.minOrderPKR, currency)} in eligible items.`,
      discountPKR: 0,
    };
  }

  const discountPKR =
    rule.type === 'percent'
      ? Math.round((eligibleSubtotalPKR * rule.value) / 100)
      : Math.min(eligibleSubtotalPKR, rule.value);

  return {
    ok: true,
    message: `${rule.label} applied (${rule.terms})`,
    discountPKR,
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [liveStockMap, setLiveStockMap] = useState<
    Record<string, { stock: number; soldCount: number; sizeStock?: Record<string, number>; rating?: number; reviewCount?: number }>
  >({});
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<string, ProductReview[]>>({});

  const refreshCatalog = useCallback(async () => {
    const [catRes, revRes] = await Promise.all([
      fetchLiveCatalogApi(),
      fetchApprovedReviewsApi(),
    ]);

    if (catRes.ok && Array.isArray(catRes.products)) {
      const stockMap: Record<
        string,
        { stock: number; soldCount: number; sizeStock?: Record<string, number>; rating?: number; reviewCount?: number }
      > = {};
      for (const p of catRes.products) {
        stockMap[p.id] = {
          stock: p.stock,
          soldCount: p.soldCount,
          sizeStock: p.sizeStock,
          rating: p.rating,
          reviewCount: p.reviewCount,
        };
      }
      setLiveStockMap(stockMap);
    }

    if (revRes.ok && Array.isArray(revRes.reviews)) {
      const grouped: Record<string, ProductReview[]> = {};
      for (const r of revRes.reviews) {
        const pid = r.productId || '';
        if (!pid) continue;
        if (!grouped[pid]) grouped[pid] = [];
        grouped[pid].push(r);
      }
      setReviewsByProduct(grouped);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const products: Product[] = PRODUCTS.map((p) => {
    const live = liveStockMap[p.id];
    const approved = reviewsByProduct[p.id] || [];
    const avg =
      approved.length > 0
        ? Number((approved.reduce((acc, r) => acc + r.rating, 0) / approved.length).toFixed(1))
        : live?.rating ?? 0;

    return {
      ...p,
      reviews: approved,
      reviewCount: approved.length > 0 ? approved.length : live?.reviewCount ?? 0,
      rating: avg,
      stock: live ? live.stock : p.stock,
      soldCount: live ? live.soldCount : p.soldCount,
      sizeStock: live?.sizeStock || p.sizeStock,
    };
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = readJsonStorage<unknown>(STORAGE_KEYS.CART, []);
      if (!Array.isArray(saved)) return [];
      const merged = new Map<string, CartItem>();
      for (const raw of saved) {
        const item = raw as Partial<CartItem> | null;
        const pid = item?.product?.id;
        if (!pid || typeof item?.quantity !== 'number' || item.quantity <= 0) continue;
        const canonical = PRODUCTS.find((p) => p.id === pid);
        if (!canonical) continue;
        const size =
          typeof item.selectedSize === 'string' && canonical.sizes.includes(item.selectedSize)
            ? item.selectedSize
            : canonical.sizes[0];
        if (!size) continue;
        const avail = getSizeStock(canonical, size);
        if (avail <= 0) continue;
        const color =
          typeof item.selectedColor === 'string' && item.selectedColor
            ? item.selectedColor
            : canonical.colors[0]?.label || 'Standard';
        const key = `${canonical.id}::${size}::${color}`;
        const existing = merged.get(key);
        const qty = Math.min(avail, Math.max(1, Math.floor(item.quantity)));
        if (existing) {
          existing.quantity = Math.min(avail, existing.quantity + qty);
        } else {
          merged.set(key, {
            product: canonical,
            quantity: qty,
            selectedSize: size,
            selectedColor: color,
            unitPricePKR: getVariantPricePKR(canonical, size),
          });
        }
      }
      return Array.from(merged.values());
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.WISHLIST, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.RECENT, [])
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
  const [quickViewProduct, setQuickViewProductState] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const recordProductView = (productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  };

  const setQuickViewProduct = (p: Product | null) => {
    setQuickViewProductState(p);
    if (p) recordProductView(p.id);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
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
      localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
    } catch {
      // ignore
    }
  }, [currency]);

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

  const anyOverlayOpen = isCartOpen || quickViewProduct !== null;

  useEffect(() => {
    const val = anyOverlayOpen ? 'hidden' : '';
    document.body.style.overflow = val;
    document.documentElement.style.overflow = val;
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (quickViewProduct) setQuickViewProductState(null);
        else if (isCartOpen) setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quickViewProduct, isCartOpen]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (
    title: string,
    subtitle?: string,
    type: ToastMessage['type'] = 'success',
    dedupeKey?: string
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => {
      const filtered = dedupeKey ? prev.filter((t) => t.dedupeKey !== dedupeKey) : prev;
      return [...filtered.slice(-2), { id, title, subtitle, type, dedupeKey }];
    });
    setTimeout(() => dismissToast(id), 3400);
  };

  const addToCart = (
    product: Product,
    size?: string,
    color?: string,
    qty = 1,
    options?: { openDrawer?: boolean }
  ): boolean => {
    const chosenSize = size || (product.sizes.length === 1 ? product.sizes[0] : '');
    if (!chosenSize) {
      pushToast('Select a Size', `Please choose a size for ${product.name}.`, 'warning');
      return false;
    }

    const availableStock = getSizeStock(product, chosenSize);
    if (availableStock <= 0) {
      pushToast('Size Sold Out', `${product.name} (${chosenSize}) is currently sold out.`, 'warning');
      return false;
    }

    const chosenColor = color || product.colors[0]?.label || 'Standard';
    const unitPricePKR = getVariantPricePKR(product, chosenSize);
    const sizeLabel = formatSelectedSizeLabel(product, chosenSize);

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
          unitPricePKR,
          quantity: Math.min(availableStock, updated[idx].quantity + qty),
        };
        return updated;
      }
      return [
        ...prev,
        {
          product,
          quantity: Math.min(availableStock, qty),
          selectedSize: chosenSize,
          selectedColor: chosenColor,
          unitPricePKR,
        },
      ];
    });

    if (options?.openDrawer !== false) {
      setIsCartOpen(true);
    }
    trackEvent('add_to_cart', {
      currency: 'PKR',
      value: unitPricePKR * Math.min(availableStock, qty),
      items: [
        {
          item_id: product.sku,
          item_name: product.name,
          item_variant: `${sizeLabel} • ${chosenColor}`,
          price: unitPricePKR,
          quantity: Math.min(availableStock, qty),
        },
      ],
    });
    pushToast('Added to Bag', `${product.name} (${sizeLabel} • ${chosenColor})`, 'success');
    return true;
  };

  const addBundleToCart = (
    selections: { productId: string; size: string; color: string }[],
    bundleTitle: string
  ) => {
    const resolved = selections
      .map((sel) => {
        const prod = products.find((p) => p.id === sel.productId);
        if (!prod) return null;
        if (getSizeStock(prod, sel.size) <= 0) return null;
        return { prod, size: sel.size, color: sel.color };
      })
      .filter((x): x is { prod: Product; size: string; color: string } => Boolean(x));

    if (resolved.length !== selections.length) {
      pushToast('Bundle Unavailable', 'One or more selected sizes are out of stock.', 'warning');
      return;
    }

    setCart((prev) => {
      const next = [...prev];
      for (const { prod, size, color } of resolved) {
        const avail = getSizeStock(prod, size);
        const unitPricePKR = getVariantPricePKR(prod, size);
        const idx = next.findIndex(
          (item) =>
            item.product.id === prod.id &&
            item.selectedSize === size &&
            item.selectedColor === color
        );
        if (idx > -1) {
          next[idx] = {
            ...next[idx],
            unitPricePKR,
            quantity: Math.min(avail, next[idx].quantity + 1),
          };
        } else {
          next.push({
            product: prod,
            quantity: 1,
            selectedSize: size,
            selectedColor: color,
            unitPricePKR,
          });
        }
      }
      return next;
    });

    const summary = resolved
      .map((x) => formatSelectedSizeLabel(x.prod, x.size))
      .join(' • ');
    pushToast('Bundle Added to Bag!', `${bundleTitle} (${summary})`, 'success');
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
            const maxAvail = getSizeStock(item.product, size);
            return {
              ...item,
              quantity: Math.min(maxAvail, nextQty),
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
      }
      pushToast('Saved to Wishlist', prod?.name, 'success');
      return [productId, ...prev];
    });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalPKR = cart.reduce(
    (sum, item) => sum + item.unitPricePKR * item.quantity,
    0
  );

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
        const line = cart.find((item) => item.product.id === pid);
        const prod = products.find((p) => p.id === pid);
        return sum + (line ? line.unitPricePKR : prod ? prod.pricePKR : 0);
      }, 0);
      bundleDiscountPKR += Math.round((oneSetTotal * completeSets * bundle.discountPercent) / 100);
    }
  }

  const promoEval = promoCode
    ? evaluatePromoForCart(promoCode, cart, bundleDiscountPKR, currency)
    : { ok: false, message: '', discountPKR: 0 };

  const promoDiscountPKR = promoEval.ok ? promoEval.discountPKR : 0;
  const promoNote = promoCode ? promoEval.message : '';
  const discountPKR = bundleDiscountPKR + promoDiscountPKR;

  useEffect(() => {
    if (promoCode && !promoEval.ok) {
      setPromoCode('');
      pushToast('Promo Removed', promoEval.message, 'info', 'promo');
    }
  }, [promoCode, promoEval.ok, promoEval.message]);

  const applyPromoCode = (rawCode: string): PromoResult => {
    const result = evaluatePromoForCart(rawCode, cart, bundleDiscountPKR, currency);
    if (!result.ok) {
      pushToast('Promo Not Applied', result.message, 'warning', 'promo');
      return result;
    }
    const clean = rawCode.trim().toUpperCase();
    setPromoCode(clean);
    pushToast(`Promo ${clean} Applied!`, result.message, 'success', 'promo');
    return result;
  };

  const removePromoCode = () => {
    setPromoCode('');
    pushToast('Promo Code Removed', undefined, 'info', 'promo');
  };

  const placeServerOrder = async (payload: CreateOrderPayload) => {
    const res = await createOrderApi(payload);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    if (res.updatedStocks) {
      setLiveStockMap((prev) => ({
        ...prev,
        ...res.updatedStocks,
      }));
    }
    void refreshCatalog();
    return { ok: true, order: res.order };
  };

  const submitProductReview = async (payload: {
    productId: string;
    orderId: string;
    mobile: string;
    author: string;
    city: string;
    rating: number;
    comment: string;
  }) => {
    const res = await submitReviewApi(payload);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    pushToast('Submitted for Moderation', res.message, 'success');
    return { ok: true, message: res.message };
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        refreshCatalog,
        cart,
        wishlist,
        recentlyViewed,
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
        quickViewProduct,
        setQuickViewProduct,
        recordProductView,
        promoCode,
        promoNote,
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
        placeServerOrder,
        submitProductReview,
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
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
