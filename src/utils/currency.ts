import { CurrencyCode } from '../types';

const USD_RATE = 278; // 1 USD = 278 PKR reference rate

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
