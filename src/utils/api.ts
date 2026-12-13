import {
  DeliveryMethod,
  OrderRecord,
  OrderStatusCode,
  PaymentMethod,
  Product,
  ProductReview,
} from '../types';

export interface ApiErrorResult {
  ok: false;
  status: number;
  error: string;
  code?: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<({ ok: true; status: number } & T) | ApiErrorResult> {
  try {
    const res = await fetch(url, {
      credentials: 'include',
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
    const text = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      data = {};
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          (typeof data.error === 'string' && data.error) ||
          `Request failed with status ${res.status}`,
        code: typeof data.code === 'string' ? data.code : undefined,
      };
    }
    return {
      ...(data as T),
      ok: true,
      status: res.status,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Unable to reach store server. Please check your connection and try again.',
    };
  }
}

export function fetchLiveCatalogApi() {
  return requestJson<{ products: Product[] }>('/api/products', { method: 'GET' });
}

export function fetchApprovedReviewsApi(productId?: string) {
  const qs = productId ? `?productId=${encodeURIComponent(productId)}` : '';
  return requestJson<{ reviews: ProductReview[] }>(`/api/reviews${qs}`, { method: 'GET' });
}

export interface CreateOrderPayload {
  customerName: string;
  phone: string;
  email: string;
  province: string;
  city: string;
  address: string;
  landmark?: string;
  paymentMethod: PaymentMethod;
  walletNumber?: string;
  paymentProofRef?: string;
  deliveryMethod: DeliveryMethod;
  promoCode?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  idempotencyKey?: string;
  isTest?: boolean;
  items: {
    productId: string;
    selectedSize: string;
    selectedColor: string;
    quantity: number;
  }[];
}

export function createOrderApi(payload: CreateOrderPayload) {
  return requestJson<{
    order: OrderRecord;
    updatedStocks?: Record<string, { stock: number; soldCount: number; sizeStock: Record<string, number> }>;
  }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function trackOrderApi(orderId: string, mobile: string) {
  const qs = `?orderId=${encodeURIComponent(orderId.trim())}&mobile=${encodeURIComponent(mobile.trim())}`;
  return requestJson<{ order: OrderRecord }>(`/api/track-order${qs}`, { method: 'GET' });
}

export function submitReviewApi(payload: {
  productId: string;
  orderId: string;
  mobile: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
}) {
  return requestJson<{ reviewId: string; status: string; message: string }>('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAdminSessionApi() {
  return requestJson<{ authenticated: boolean; username?: string; authConfigured: boolean }>(
    '/api/admin/session',
    { method: 'GET' }
  );
}

export function loginAdminApi(username: string, password: string) {
  return requestJson<{ authenticated: boolean; username: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function logoutAdminApi() {
  return requestJson<{ authenticated: boolean }>('/api/admin/logout', { method: 'POST' });
}

export function getAdminOrdersApi() {
  return requestJson<{ orders: OrderRecord[] }>('/api/admin/orders', { method: 'GET' });
}

export function updateAdminOrderApi(payload: {
  orderId: string;
  status?: OrderStatusCode;
  paymentStatus?: string;
  courier?: string;
  trackingNumber?: string;
  note?: string;
}) {
  return requestJson<{ order: OrderRecord }>('/api/admin/orders', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminOrderApi(orderId: string) {
  return requestJson<{ deletedOrderId: string; stockRestored: boolean }>(
    `/api/admin/orders?orderId=${encodeURIComponent(orderId)}`,
    { method: 'DELETE' }
  );
}

export function getAdminReviewsApi() {
  return requestJson<{ reviews: ProductReview[] }>('/api/admin/reviews', { method: 'GET' });
}

export function moderateAdminReviewApi(reviewId: string, status: 'approved' | 'rejected') {
  return requestJson<{ review: ProductReview }>('/api/admin/reviews', {
    method: 'PATCH',
    body: JSON.stringify({ reviewId, status }),
  });
}

export function submitContactApi(payload: { name: string; phone?: string; message: string }) {
  return requestJson<{ inquiryId: string; message: string }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function subscribeNewsletterApi(email: string) {
  return requestJson<{ message: string }>('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function getAdminInquiriesApi() {
  return requestJson<{
    inquiries: { id: string; created_at: string; name: string; phone: string; message: string; status: string }[];
    subscribers: { id: number; created_at: string; email: string }[];
  }>('/api/admin/inquiries', { method: 'GET' });
}
