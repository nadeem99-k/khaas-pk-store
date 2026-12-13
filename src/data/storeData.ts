import { CategoryId } from '../types';
import {
  BUNDLE_OFFERS,
  CATALOG_PRODUCTS,
  CITY_DELIVERY_ESTIMATES,
  COD_MAX_LIMIT_PKR,
  DEFAULT_CITY_ESTIMATE,
  EXPRESS_ELIGIBLE_CITIES,
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  PAKISTAN_CITIES,
  PAKISTAN_PROVINCES,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE_PKR,
} from '../../shared/catalogData';
import type { CityEstimate, PromoRule } from '../../shared/catalogData';

export {
  BUNDLE_OFFERS,
  CITY_DELIVERY_ESTIMATES,
  COD_MAX_LIMIT_PKR,
  DEFAULT_CITY_ESTIMATE,
  EXPRESS_ELIGIBLE_CITIES,
  FREE_DELIVERY_THRESHOLD_PKR,
  GIFT_WRAP_FEE_PKR,
  GIFT_WRAP_FREE_THRESHOLD_PKR,
  PAKISTAN_CITIES,
  PAKISTAN_PROVINCES,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE_PKR,
};
export type { CityEstimate, PromoRule };

export const PRODUCTS = CATALOG_PRODUCTS;

export const CATEGORIES: {
  id: CategoryId;
  name: string;
  urdu: string;
  countLabel: string;
  seoTitle: string;
  seoDescription: string;
}[] = [
  {
    id: 'all',
    name: 'All Collections',
    urdu: 'تمام مصنوعات',
    countLabel: '12 Small-Batch Pieces',
    seoTitle: 'Shop All Pakistani Crafts, Fashion & Gourmet Heritage | Khaas.pk',
    seoDescription:
      'Explore our curated 12-piece Pakistani drop — Lahore embroidered lawn & kurtas, Charsadda Peshawari chappals, Multani blue pottery, Swati shawls, oud attar & Hunza honey.',
  },
  {
    id: 'fashion',
    name: 'Pret & Kurtas',
    urdu: 'ملبوسات',
    countLabel: 'Lawn & Karandi',
    seoTitle: 'Pakistani Pret, Embroidered Lawn & Tailored Kurtas | Khaas.pk',
    seoDescription:
      'Shop breathable 100-count Swiss lawn 3-piece suits, tailored cotton-karandi kurtas, and festive jamawar waistcoat sets crafted in Lahore.',
  },
  {
    id: 'footwear',
    name: 'Footwear',
    urdu: 'جوتے اور چپل',
    countLabel: 'Chappal & Khussa',
    seoTitle: 'Handcrafted Peshawari Chappals & Bahawalpuri Khussas | Khaas.pk',
    seoDescription:
      'Buy full-grain cowhide Charsadda Peshawari chappals and cushioned tilla-embroidered Bahawalpuri leather khussas with Cash on Delivery.',
  },
  {
    id: 'craft',
    name: 'Home, Craft & Attar',
    urdu: 'ہنر، آرائش اور عطر',
    countLabel: 'Multan, Chiniot & Oud',
    seoTitle: 'Multani Blue Pottery, Chiniot Woodcraft & Oud Attar | Khaas.pk',
    seoDescription:
      'Multani Kashikari glazed blue pottery, Chiniot carved Sheesham rosewood boxes with brass inlay, and alcohol-free Sultan-e-Oud attar.',
  },
  {
    id: 'shawls',
    name: 'Shawls & Ajrak',
    urdu: 'شال اور اجرک',
    countLabel: 'Swat & Sindh',
    seoTitle: 'Swat Islampur Wool Shawls & Bhit Shah Sindhi Ajrak | Khaas.pk',
    seoDescription:
      'Handwoven Swati Islampur sheep-wool shawls and vegetable-dyed hand-block printed Sindhi Ajrak from Bhit Shah.',
  },
  {
    id: 'gourmet',
    name: 'Desi Gourmet',
    urdu: 'خالص ذائقے',
    countLabel: 'Hunza & Khewra',
    seoTitle: 'Hunza Sidr Honey, Kashmiri Chai & Khewra Salt | Khaas.pk',
    seoDescription:
      'Raw Himalayan wildflower Sidr honey, sun-dried Hunza apricots, Khewra pink salt & Kashmiri pink chai gift hampers.',
  },
];

export const ORIGIN_CITIES = [
  'All Cities',
  'Lahore',
  'Peshawar',
  'Multan',
  'Karachi',
  'Swat',
  'Hunza',
  'Hyderabad',
  'Bahawalpur',
  'Chiniot',
];
