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
import { BUNDLE_OFFERS, PRODUCTS, PROMO_CODES } from '../data/storeData';
import { formatPrice, getSizeStock, getVariantPricePKR } from '../utils/currency';

export interface PromoResult {
  ok: boolean;
  message: string;
  discountPKR: number;
}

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
  trackedOrderId: string;
  setTrackedOrderId: (id: string) => void;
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
  addOrder: (order: OrderRecord) => void;
  updateOrderStatus: (orderId: string, statusStep: number, trackingNumber?: string) => void;
  deleteOrder: (orderId: string) => void;
  verifyOrderForReview: (productId: string, orderId: string, phone: string) => boolean;
  addProductReview: (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date'>
  ) => void;
  addProduct: (
    product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount' | 'reviews'>
  ) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  resetCatalog: () => void;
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
  CATALOG: 'khaas_pk_catalog_v3',
  CART: 'khaas_pk_cart_v3',
  WISHLIST: 'khaas_pk_wishlist_v3',
  ORDERS: 'khaas_pk_orders_v3',
  CURRENCY: 'khaas_pk_currency_v3',
  REVIEWS: 'khaas_pk_reviews_v3',
  PROMO: 'khaas_pk_promo_v3',
  USED_PROMOS: 'khaas_pk_used_promos_v3',
  RECENT: 'khaas_pk_recent_v3',
  GIFT: 'khaas_pk_gift_v3',
  STOCK: 'khaas_pk_stock_v3',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function normalizePkPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) return `0${digits.slice(2)}`;
  if (digits.startsWith('3') && digits.length === 10) return `0${digits}`;
  return digits;
}

export function evaluatePromoForCart(
  rawCode: string,
  cart: CartItem[],
  bundleDiscountPKR: number,
  usedPromos: string[],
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

  if (rule.singleUsePerCustomer && usedPromos.includes(code)) {
    return {
      ok: false,
      message: `Code ${code} is single-use and has already been redeemed.`,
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
  const [baseCatalog, setBaseCatalog] = useState<Product[]>(() =>
    readJsonStorage<Product[]>(STORAGE_KEYS.CATALOG, PRODUCTS)
  );

  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>(() =>
    readJsonStorage(STORAGE_KEYS.REVIEWS, {})
  );

  const [stockOverrides, setStockOverrides] = useState<
    Record<string, { stock: number; soldCount: number; sizeStock?: Record<string, number> }>
  >(() => readJsonStorage(STORAGE_KEYS.STOCK, {}));

  const products: Product[] = baseCatalog.map((p) => {
    const extra = customReviews[p.id] || [];
    const stockState = stockOverrides[p.id];
    const merged = extra.length > 0 ? [...extra, ...p.reviews] : p.reviews;
    const avg =
      merged.length > 0
        ? Number((merged.reduce((acc, r) => acc + r.rating, 0) / merged.length).toFixed(1))
        : 0;

    return {
      ...p,
      reviews: merged,
      reviewCount: merged.length,
      rating: avg,
      stock: stockState ? stockState.stock : p.stock,
      soldCount: stockState ? stockState.soldCount : p.soldCount,
      sizeStock: stockState?.sizeStock || p.sizeStock,
    };
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = readJsonStorage<CartItem[]>(STORAGE_KEYS.CART, []);
    return saved.map((item) => ({
      ...item,
      unitPricePKR: item.unitPricePKR || getVariantPricePKR(item.product, item.selectedSize),
    }));
  });
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.WISHLIST, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.RECENT, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJsonStorage(STORAGE_KEYS.ORDERS, [])
  );
  const [usedPromos, setUsedPromos] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.USED_PROMOS, [])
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
  const [trackedOrderId, setTrackedOrderId] = useState<string>('');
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
      localStorage.setItem(STORAGE_KEYS.CATALOG, JSON.stringify(baseCatalog));
    } catch {
      // ignore
    }
  }, [baseCatalog]);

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
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USED_PROMOS, JSON.stringify(usedPromos));
    } catch {
      // ignore
    }
  }, [usedPromos]);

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
      const filtered = dedupeKey
        ? prev.filter((t) => t.dedupeKey !== dedupeKey)
        : prev;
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
    pushToast('Added to Bag', `${product.name} (${chosenSize} • ${chosenColor})`, 'success');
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
    pushToast('Bundle Added to Bag!', `${bundleTitle} (${resolved.length} items)`, 'success');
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

  // Automatic bundle savings for complete bundle sets in cart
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
    ? evaluatePromoForCart(promoCode, cart, bundleDiscountPKR, usedPromos, currency)
    : { ok: false, message: '', discountPKR: 0 };

  const promoDiscountPKR = promoEval.ok ? promoEval.discountPKR : 0;
  const promoNote = promoCode ? promoEval.message : '';
  const discountPKR = bundleDiscountPKR + promoDiscountPKR;

  // Automatically clear invalidated promo codes when cart drops below threshold or becomes ineligible
  useEffect(() => {
    if (promoCode && !promoEval.ok) {
      setPromoCode('');
      pushToast('Promo Removed', promoEval.message, 'info', 'promo');
    }
  }, [promoCode, promoEval.ok, promoEval.message]);

  const applyPromoCode = (rawCode: string): PromoResult => {
    const result = evaluatePromoForCart(rawCode, cart, bundleDiscountPKR, usedPromos, currency);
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

  const addOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setTrackedOrderId(order.orderId);
    if (order.promoCode && PROMO_CODES[order.promoCode]?.singleUsePerCustomer) {
      setUsedPromos((prev) =>
        prev.includes(order.promoCode as string) ? prev : [...prev, order.promoCode as string]
      );
    }
    setStockOverrides((prev) => {
      const next = { ...prev };
      for (const item of order.items) {
        const base = products.find((p) => p.id === item.productId);
        if (!base) continue;
        const curr = next[item.productId] || {
          stock: base.stock,
          soldCount: base.soldCount,
          sizeStock: base.sizeStock ? { ...base.sizeStock } : undefined,
        };
        const updatedSizeStock = curr.sizeStock ? { ...curr.sizeStock } : undefined;
        if (updatedSizeStock && typeof updatedSizeStock[item.size] === 'number') {
          updatedSizeStock[item.size] = Math.max(0, updatedSizeStock[item.size] - item.quantity);
        }
        next[item.productId] = {
          stock: Math.max(0, curr.stock - item.quantity),
          soldCount: curr.soldCount + item.quantity,
          sizeStock: updatedSizeStock,
        };
      }
      return next;
    });
  };

  const updateOrderStatus = (
    orderId: string,
    statusStep: number,
    trackingNumber?: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderId !== orderId) return o;
        return {
          ...o,
          statusStep: Math.max(0, Math.min(4, statusStep)),
          ...(trackingNumber ? { trackingNumber } : {}),
        };
      })
    );
    pushToast('Order Updated', `Order ${orderId} status updated.`, 'info');
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    if (trackedOrderId === orderId) setTrackedOrderId('');
    pushToast('Order Removed', `Order ${orderId} removed.`, 'info');
  };

  const verifyOrderForReview = (productId: string, orderId: string, phone: string): boolean => {
    const cleanId = orderId.trim().toUpperCase();
    const cleanPhone = normalizePkPhone(phone);
    if (!cleanId || !cleanPhone) return false;
    return orders.some(
      (o) =>
        o.orderId.toUpperCase() === cleanId &&
        normalizePkPhone(o.phone) === cleanPhone &&
        o.items.some((item) => item.productId === productId)
    );
  };

  const addProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date'>
  ) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    setCustomReviews((prev) => ({
      ...prev,
      [productId]: [newReview, ...(prev[productId] || [])],
    }));
    pushToast('Shukriya! Review Published', 'Your review is now live on this product.', 'success');
  };

  const addProduct = (
    input: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount' | 'reviews'>
  ) => {
    const id = `prod-${Date.now()}`;
    const newProduct: Product = {
      ...input,
      id,
      rating: 0,
      reviewCount: 0,
      soldCount: 0,
      reviews: [],
    };
    setBaseCatalog((prev) => [newProduct, ...prev]);
    pushToast('Product Added', newProduct.name, 'success');
  };

  const updateProduct = (productId: string, patch: Partial<Product>) => {
    setBaseCatalog((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...patch } : p))
    );
    if (typeof patch.stock === 'number') {
      setStockOverrides((prev) => ({
        ...prev,
        [productId]: {
          stock: patch.stock as number,
          soldCount: prev[productId]?.soldCount ?? 0,
          sizeStock: prev[productId]?.sizeStock,
        },
      }));
    }
    pushToast('Catalog Updated', 'Product details saved.', 'success');
  };

  const deleteProduct = (productId: string) => {
    setBaseCatalog((prev) => prev.filter((p) => p.id !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    pushToast('Product Deleted', 'Removed from active catalog.', 'info');
  };

  const resetCatalog = () => {
    setBaseCatalog(PRODUCTS);
    setStockOverrides({});
    pushToast('Catalog Restored', 'Default catalog items restored.', 'info');
  };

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
        trackedOrderId,
        setTrackedOrderId,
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
        addOrder,
        updateOrderStatus,
        deleteOrder,
        verifyOrderForReview,
        addProductReview,
        addProduct,
        updateProduct,
        deleteProduct,
        resetCatalog,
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
