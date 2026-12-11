import { CurrencyCode, Product } from '../types';

export const USD_RATE = 278; // 1 USD = 278 PKR reference rate

export function formatPrice(amountPKR: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    const usd = amountPKR / USD_RATE;
    return `$${usd.toFixed(2)}`;
  }
  return `Rs. ${Math.round(amountPKR).toLocaleString('en-PK')}`;
}

export function getDiscountPercent(pricePKR: number, originalPKR?: number): number | null {
  if (!originalPKR || originalPKR <= pricePKR) return null;
  return Math.round(((originalPKR - pricePKR) / originalPKR) * 100);
}

export function getVariantPricePKR(product: Product, size?: string): number {
  const delta = size && product.sizePriceDeltaPKR ? product.sizePriceDeltaPKR[size] || 0 : 0;
  return product.pricePKR + delta;
}

export function getSizeStock(product: Product, size?: string): number {
  if (size && product.sizeStock && typeof product.sizeStock[size] === 'number') {
    return product.sizeStock[size];
  }
  return product.stock;
}

export function getEstimatedDateRange(minDays: number, maxDays: number): string {
  const pktNow = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const start = new Date(pktNow);
  start.setUTCDate(start.getUTCDate() + minDays);
  const end = new Date(pktNow);
  end.setUTCDate(end.getUTCDate() + maxDays);

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  return `${fmt(start)} – ${fmt(end)}`;
}
