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

export function isStitchedVariant(product: Product, size?: string): boolean {
  if (!size) return false;
  return Boolean(product.sizeLeadTime?.[size]?.toLowerCase().includes('stitched'));
}

export function formatSelectedSizeLabel(product: Product, size: string): string {
  if (!size) return '';
  if (isStitchedVariant(product, size)) {
    return `Stitched (${size})`;
  }
  return size;
}

/**
 * Adds `workingDays` Mon–Fri working days from current PKT (UTC+5) date,
 * strictly skipping Saturdays (6) and Sundays (0).
 */
export function addWorkingDaysPkt(workingDays: number): Date {
  const pktNow = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const cursor = new Date(
    Date.UTC(pktNow.getUTCFullYear(), pktNow.getUTCMonth(), pktNow.getUTCDate())
  );

  let remaining = Math.max(0, Math.round(workingDays));
  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }
  return cursor;
}

export function getEstimatedDateRange(minWorkingDays: number, maxWorkingDays: number): string {
  const start = addWorkingDaysPkt(minWorkingDays);
  const end = addWorkingDaysPkt(maxWorkingDays);

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  return `${fmt(start)} – ${fmt(end)}`;
}
