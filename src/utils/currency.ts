import { CurrencyCode, Product } from '../types';
import {
  addWorkingDaysPkt,
  formatSelectedSizeLabel,
  getEstimatedDateRange,
  getVariantPricePKR,
  isStitchedVariant,
} from '../../shared/catalogData';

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

export function getSizeStock(product: Product, size?: string): number {
  if (size && product.sizeStock && typeof product.sizeStock[size] === 'number') {
    return product.sizeStock[size];
  }
  return product.stock;
}

export {
  addWorkingDaysPkt,
  formatSelectedSizeLabel,
  getEstimatedDateRange,
  getVariantPricePKR,
  isStitchedVariant,
};
