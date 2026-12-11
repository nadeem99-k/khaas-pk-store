export type CategoryId =
  | 'all'
  | 'fashion'
  | 'footwear'
  | 'craft'
  | 'shawls'
  | 'fragrance'
  | 'gourmet';

export type CurrencyCode = 'PKR' | 'USD';

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface ProductVariant {
  label: string;
  hex?: string;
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
  badge?: 'Best Seller' | 'Flash Deal' | 'Handcrafted' | 'New Arrival' | 'Limited';
  codEligible: boolean;
  freeDelivery: boolean;
  sizes: string[];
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
}

export type PaymentMethod = 'cod' | 'jazzcash' | 'easypaisa' | 'bank' | 'card';

export type DeliveryMethod = 'standard' | 'express';

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  province: string;
  address: string;
  landmark?: string;
  paymentMethod: PaymentMethod;
  deliveryMethod: DeliveryMethod;
  items: {
    productId: string;
    name: string;
    image: string;
    size: string;
    color: string;
    quantity: number;
    pricePKR: number;
  }[];
  subtotalPKR: number;
  discountPKR: number;
  shippingPKR: number;
  totalPKR: number;
  promoCode?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  giftWrapFeePKR?: number;
  statusStep: number; // 0: Confirmed, 1: Packed, 2: Dispatched via TCS/Leopards, 3: Out for Delivery, 4: Delivered
  courier: string;
  trackingNumber: string;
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
}
