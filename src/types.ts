export type CategoryId =
  | 'all'
  | 'fashion'
  | 'footwear'
  | 'craft'
  | 'shawls'
  | 'gourmet';

export type CurrencyCode = 'PKR' | 'USD';

export interface ProductReview {
  id: string;
  productId?: string;
  orderId?: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  status?: 'pending' | 'approved' | 'rejected';
}

export interface ProductVariant {
  label: string;
  hex?: string;
  images?: string[];
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  urduTag: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  originCity: string;
  artisanWorkshop: string;
  pricePKR: number;
  originalPricePKR?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  soldCount: number;
  image: string;
  images: string[];
  badge?: 'Seasonal Offer' | 'Handcrafted' | 'New Arrival' | 'Small Batch';
  codEligible: boolean;
  freeDelivery: boolean;
  sizes: string[];
  sizeStock?: Record<string, number>;
  sizePriceDeltaPKR?: Record<string, number>;
  sizeLeadTime?: Record<string, string>;
  colors: ProductVariant[];
  shortDesc: string;
  description: string;
  highlights: string[];
  reviews: ProductReview[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  unitPricePKR: number;
}

export type PaymentMethod = 'cod' | 'jazzcash' | 'easypaisa' | 'bank';

export type OrderStatusCode =
  | 'pending_confirmation'
  | 'confirmed'
  | 'packed'
  | 'dispatched'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface OrderTimelineEntry {
  status: string;
  label: string;
  at: string;
  note?: string;
}

export type DeliveryMethod = 'standard' | 'express';

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName?: string;
  phone?: string;
  email?: string;
  city: string;
  province: string;
  address?: string;
  landmark?: string;
  paymentMethod: PaymentMethod;
  paymentStatus?: string;
  walletNumber?: string;
  paymentProofNote?: string;
  deliveryMethod: DeliveryMethod;
  items: {
    productId: string;
    name: string;
    image: string;
    size: string;
    sizeKey?: string;
    color: string;
    quantity: number;
    pricePKR: number;
  }[];
  subtotalPKR: number;
  bundleDiscountPKR?: number;
  promoDiscountPKR?: number;
  discountPKR: number;
  shippingPKR: number;
  totalPKR: number;
  promoCode?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  giftWrapFeePKR?: number;
  status?: OrderStatusCode;
  statusStep: number; // 0: Pending/Confirmed, 1: Confirmed, 2: Packed, 3: Shipped, 4: Out for Delivery, 5: Delivered
  courier: string;
  trackingNumber: string;
  estimatedDeliveryText?: string;
  timeline?: OrderTimelineEntry[];
}

export interface BundleOffer {
  id: string;
  title: string;
  urduTitle: string;
  subtitle: string;
  badge: string;
  discountPercent: number;
  productIds: string[];
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  type?: 'success' | 'info' | 'warning';
  dedupeKey?: string;
}
