import type { BundleOffer, CategoryId, Product } from '../src/types';

export const STANDARD_SHIPPING_FEE_PKR: number;
export const FREE_DELIVERY_THRESHOLD_PKR: number;
export const COD_MAX_LIMIT_PKR: number;
export const GIFT_WRAP_FEE_PKR: number;
export const GIFT_WRAP_FREE_THRESHOLD_PKR: number;
export const EXPRESS_METRO_FEE_PKR: number;
export const EXPRESS_OTHER_FEE_PKR: number;

export interface CityEstimate {
  label: string;
  minDays: number;
  maxDays: number;
}

export const DEFAULT_CITY_ESTIMATE: CityEstimate;
export const CITY_DELIVERY_ESTIMATES: Record<string, CityEstimate>;

export interface PromoRule {
  type: 'percent' | 'flat';
  value: number;
  label: string;
  terms: string;
  minOrderPKR: number;
  eligibleCategories?: Exclude<CategoryId, 'all'>[];
  excludeSaleItems: boolean;
  singleUsePerCustomer?: boolean;
  expiresAt: string;
}

export const PROMO_CODES: Record<string, PromoRule>;
export const PAKISTAN_PROVINCES: readonly string[];
export const PAKISTAN_CITIES: Record<string, string[]>;
export const EXPRESS_ELIGIBLE_CITIES: readonly string[];
export const SUPPORTED_PAYMENT_METHODS: readonly string[];
export const PK_PUBLIC_HOLIDAYS: Set<string>;

export function normalizePkPhone(phone: string): string;
export function isValidPkPhone(phone: string): boolean;
export function isVerifiedCity(province: string, city: string): boolean;
export function addWorkingDaysPkt(workingDays: number, baseNowMs?: number): Date;
export function getEstimatedDateRange(
  minWorkingDays: number,
  maxWorkingDays: number,
  baseNowMs?: number
): string;

export const CATALOG_PRODUCTS: Product[];
export const BUNDLE_OFFERS: BundleOffer[];
export function getCatalogProductById(id: string): Product | null;
export function getVariantPricePKR(product: Product, selectedSize?: string): number;
export function isStitchedVariant(product: Product, selectedSize?: string): boolean;
export function formatSelectedSizeLabel(product: Product, selectedSize: string): string;
export function getSizeStock(product: Product, selectedSize?: string): number;
