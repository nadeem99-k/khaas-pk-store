export const STANDARD_SHIPPING_FEE_PKR = 250;
export const FREE_DELIVERY_THRESHOLD_PKR = 4999;
export const COD_MAX_LIMIT_PKR = 35000;
export const GIFT_WRAP_FEE_PKR = 250;
export const GIFT_WRAP_FREE_THRESHOLD_PKR = 10000;
export const EXPRESS_METRO_FEE_PKR = 450;
export const EXPRESS_OTHER_FEE_PKR = 650;

export const DEFAULT_CITY_ESTIMATE = {
  label: 'TCS / Leopards Nationwide COD',
  minDays: 3,
  maxDays: 5,
};

export const CITY_DELIVERY_ESTIMATES = {
  Lahore: { label: 'TCS Express / Leopards COD', minDays: 1, maxDays: 2 },
  Karachi: { label: 'TCS Express / Leopards COD', minDays: 1, maxDays: 2 },
  Islamabad: { label: 'TCS Express / Leopards COD', minDays: 1, maxDays: 2 },
  Rawalpindi: { label: 'TCS Express / Leopards COD', minDays: 1, maxDays: 2 },
  Multan: { label: 'TCS Overland Express', minDays: 2, maxDays: 3 },
  Peshawar: { label: 'Leopards / TCS Courier COD', minDays: 2, maxDays: 3 },
  Faisalabad: { label: 'TCS Express', minDays: 2, maxDays: 3 },
  Gujranwala: { label: 'TCS Express', minDays: 2, maxDays: 3 },
  Sialkot: { label: 'TCS Express', minDays: 2, maxDays: 3 },
  Hyderabad: { label: 'Leopards / TCS Courier', minDays: 2, maxDays: 3 },
  Bahawalpur: { label: 'TCS Overland', minDays: 2, maxDays: 4 },
  Chiniot: { label: 'TCS Express', minDays: 2, maxDays: 3 },
  Abbottabad: { label: 'TCS / Leopards Express', minDays: 2, maxDays: 4 },
  Quetta: { label: 'TCS / M&P Overland', minDays: 3, maxDays: 5 },
  Gilgit: { label: 'TCS Northern Express', minDays: 4, maxDays: 6 },
  Skardu: { label: 'TCS Northern Express', minDays: 4, maxDays: 6 },
};

export const PROMO_CODES = {
  PAKISTAN10: {
    type: 'percent',
    value: 10,
    label: '10% Off Full-Price Items',
    terms: 'Min. order Rs. 3,000 • Full-price items only • Does not stack with sale items or bundles',
    minOrderPKR: 3000,
    excludeSaleItems: true,
    expiresAt: '2026-12-31',
  },
  EID20: {
    type: 'percent',
    value: 20,
    label: '20% Off Pret, Kurtas & Shawls',
    terms: 'Min. Rs. 6,000 in Pret & Kurtas or Shawls & Ajrak • Full-price items only • No bundle stacking',
    minOrderPKR: 6000,
    eligibleCategories: ['fashion', 'shawls'],
    excludeSaleItems: true,
    expiresAt: '2026-12-31',
  },
  KHAAS500: {
    type: 'flat',
    value: 500,
    label: 'Rs. 500 Welcome Discount',
    terms: 'Min. order Rs. 5,000 • Single use per customer • Does not stack with bundles',
    minOrderPKR: 5000,
    excludeSaleItems: false,
    singleUsePerCustomer: true,
    expiresAt: '2026-12-31',
  },
};

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Islamabad Capital Territory',
  'Balochistan',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
];

// 53 verified Pakistani cities served via TCS Express & Leopards COD at flat Rs. 250 (free >= Rs. 4,999)
export const PAKISTAN_CITIES = {
  Punjab: [
    'Lahore',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Gujranwala',
    'Sialkot',
    'Bahawalpur',
    'Sargodha',
    'Chiniot',
    'Sahiwal',
    'Sheikhupura',
    'Gujrat',
    'Jhelum',
    'Rahim Yar Khan',
    'Dera Ghazi Khan',
    'Kasur',
    'Okara',
    'Vehari',
  ],
  Sindh: [
    'Karachi',
    'Hyderabad',
    'Sukkur',
    'Larkana',
    'Nawabshah',
    'Mirpurkhas',
    'Thatta',
    'Jacobabad',
    'Khairpur',
  ],
  'Khyber Pakhtunkhwa': [
    'Peshawar',
    'Abbottabad',
    'Mardan',
    'Swat (Mingora)',
    'Kohat',
    'Mansehra',
    'Dera Ismail Khan',
    'Nowshera',
    'Charsadda',
    'Bannu',
  ],
  'Islamabad Capital Territory': ['Islamabad'],
  Balochistan: ['Quetta', 'Gwadar', 'Turbat', 'Khuzdar', 'Chaman', 'Sibi'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza', 'Chilas'],
  'Azad Jammu & Kashmir': ['Muzaffarabad', 'Mirpur', 'Rawalakot', 'Kotli', 'Bhimber'],
};

export const EXPRESS_ELIGIBLE_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi'];
export const SUPPORTED_PAYMENT_METHODS = ['cod', 'jazzcash', 'easypaisa', 'bank'];

// Gazetted Pakistan public holidays (YYYY-MM-DD in PKT) excluded from working-day estimates
export const PK_PUBLIC_HOLIDAYS = new Set([
  '2026-12-25', // Quaid-e-Azam Day / Christmas
  '2027-02-05', // Kashmir Solidarity Day
  '2027-03-23', // Pakistan Day
  '2027-05-01', // Labour Day
  '2027-08-14', // Independence Day
  '2027-11-09', // Iqbal Day
  '2027-12-25', // Quaid-e-Azam Day / Christmas
]);

export function normalizePkPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) return `0${digits.slice(2)}`;
  if (digits.startsWith('3') && digits.length === 10) return `0${digits}`;
  return digits;
}

export function isValidPkPhone(phone) {
  return /^03\d{9}$/.test(normalizePkPhone(phone));
}

export function isVerifiedCity(province, city) {
  const list = PAKISTAN_CITIES[province];
  if (!Array.isArray(list)) return false;
  return list.includes(city);
}

export function formatUtcYmd(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addWorkingDaysPkt(workingDays, baseNowMs = Date.now()) {
  const pktNow = new Date(baseNowMs + 5 * 60 * 60 * 1000);
  const cursor = new Date(
    Date.UTC(pktNow.getUTCFullYear(), pktNow.getUTCMonth(), pktNow.getUTCDate())
  );

  let remaining = Math.max(0, Math.round(workingDays));
  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const day = cursor.getUTCDay();
    const ymd = formatUtcYmd(cursor);
    if (day !== 0 && day !== 6 && !PK_PUBLIC_HOLIDAYS.has(ymd)) {
      remaining -= 1;
    }
  }
  return cursor;
}

export function getEstimatedDateRange(minWorkingDays, maxWorkingDays, baseNowMs = Date.now()) {
  const start = addWorkingDaysPkt(minWorkingDays, baseNowMs);
  const end = addWorkingDaysPkt(maxWorkingDays, baseNowMs);
  const fmt = (d) =>
    d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  return `${fmt(start)} – ${fmt(end)}`;
}

export const CATALOG_PRODUCTS = [
  {
    id: 'prod-1',
    slug: 'zardozi-emerald-3-piece-festive-lawn',
    sku: 'KHS-FSH-001',
    name: 'Zardozi Emerald 3-Piece Festive Lawn',
    urduTag: 'زمرد ایمبرائیڈڈ لان',
    category: 'fashion',
    categoryLabel: 'Pret & Kurtas',
    originCity: 'Lahore',
    artisanWorkshop: 'Walled City Atelier, Lahore',
    pricePKR: 8950,
    rating: 0,
    reviewCount: 0,
    stock: 14,
    soldCount: 0,
    image: '/images/womens-lawn.jpg',
    images: [
      '/images/womens-lawn.jpg',
      '/images/gallery/womens-lawn-detail.jpg',
      '/images/gallery/womens-lawn-angle.jpg',
      '/images/gallery/womens-lawn-studio.jpg',
    ],
    badge: 'Handcrafted',
    codEligible: true,
    freeDelivery: true,
    sizes: ['Unstitched', 'XS', 'S', 'M', 'L', 'XL'],
    sizeStock: {
      Unstitched: 5,
      XS: 1,
      S: 3,
      M: 3,
      L: 2,
      XL: 0,
    },
    sizePriceDeltaPKR: {
      Unstitched: 0,
      XS: 1500,
      S: 1500,
      M: 1500,
      L: 1500,
      XL: 1500,
    },
    sizeLeadTime: {
      Unstitched: 'Ships in 1–2 working days',
      XS: 'Custom stitched (+Rs. 1,500) • Ships in 5–7 working days',
      S: 'Custom stitched (+Rs. 1,500) • Ships in 5–7 working days',
      M: 'Custom stitched (+Rs. 1,500) • Ships in 5–7 working days',
      L: 'Custom stitched (+Rs. 1,500) • Ships in 5–7 working days',
      XL: 'Currently sold out',
    },
    colors: [
      {
        label: 'Emerald Zari',
        hex: '#0B5D3B',
        images: [
          '/images/womens-lawn.jpg',
          '/images/gallery/womens-lawn-detail.jpg',
          '/images/gallery/womens-lawn-angle.jpg',
          '/images/gallery/womens-lawn-studio.jpg',
        ],
      },
      {
        label: 'Ivory Gold',
        hex: '#E8DFC8',
        images: [
          '/images/gallery/womens-lawn-ivory-gold.jpg',
          '/images/gallery/womens-lawn-ivory-gold-detail.jpg',
          '/images/gallery/womens-lawn-ivory-gold-angle.jpg',
          '/images/gallery/womens-lawn-ivory-gold-studio.jpg',
        ],
      },
    ],
    shortDesc: '100-count Swiss voile lawn with hand-guided antique tilla embroidery & pure organza dupatta.',
    description:
      'Crafted in Lahore using breathable 100-count Pakistani long-staple cotton lawn. Features intricate resham and antique gold tilla borders along the neckline and daman, paired with a scalloped zari organza dupatta and dyed cambric trousers.',
    highlights: [
      'Pakistani Long-Staple Swiss Voile Lawn',
      'Available Unstitched (3m shirt, 2.5m trouser, 2.5m dupatta) or Custom Stitched (+Rs. 1,500)',
      'Colorfast botanical & reactive dyes suited for warm weather',
      '7-day easy size exchange across Pakistan',
    ],
    reviews: [],
  },
  {
    id: 'prod-2',
    slug: 'charsadda-double-sole-peshawari-chappal',
    sku: 'KHS-FTW-002',
    name: 'Charsadda Double-Sole Peshawari Chappal',
    urduTag: 'چارسدہ پشاوری چپل',
    category: 'footwear',
    categoryLabel: 'Footwear',
    originCity: 'Peshawar',
    artisanWorkshop: 'Ustad Gulzar Leatherworks, Peshawar',
    pricePKR: 4650,
    originalPricePKR: 5800,
    rating: 0,
    reviewCount: 0,
    stock: 22,
    soldCount: 0,
    image: '/images/peshawari-chappal.jpg',
    images: [
      '/images/peshawari-chappal.jpg',
      '/images/gallery/peshawari-chappal-detail.jpg',
      '/images/gallery/peshawari-chappal-angle.jpg',
      '/images/gallery/peshawari-chappal-studio.jpg',
    ],
    badge: 'Seasonal Offer',
    codEligible: true,
    freeDelivery: false,
    sizes: ['40 (UK 6)', '41 (UK 7)', '42 (UK 8)', '43 (UK 9)', '44 (UK 10)', '45 (UK 11)'],
    sizeStock: {
      '40 (UK 6)': 4,
      '41 (UK 7)': 5,
      '42 (UK 8)': 6,
      '43 (UK 9)': 4,
      '44 (UK 10)': 3,
      '45 (UK 11)': 0,
    },
    colors: [
      {
        label: 'Saddle Tan',
        hex: '#9A5B2F',
        images: [
          '/images/peshawari-chappal.jpg',
          '/images/gallery/peshawari-chappal-detail.jpg',
          '/images/gallery/peshawari-chappal-angle.jpg',
          '/images/gallery/peshawari-chappal-studio.jpg',
        ],
      },
      {
        label: 'Espresso Brown',
        hex: '#4B2E1E',
        images: [
          '/images/gallery/peshawari-chappal-espresso.jpg',
          '/images/gallery/peshawari-chappal-espresso-detail.jpg',
          '/images/gallery/peshawari-chappal-espresso-angle.jpg',
          '/images/gallery/peshawari-chappal-espresso-studio.jpg',
        ],
      },
      {
        label: 'Charcoal Black',
        hex: '#1F2022',
        images: [
          '/images/gallery/peshawari-chappal-charcoal.jpg',
          '/images/gallery/peshawari-chappal-charcoal-detail.jpg',
          '/images/gallery/peshawari-chappal-charcoal-angle.jpg',
          '/images/gallery/peshawari-chappal-charcoal-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Full-grain cowhide upper with cushioned foam insole, solid brass buckle & hand-stitched tyre sole.',
    description:
      'Authentic Namak Mandi & Charsadda silhouette built for all-day comfort. Vegetable-tanned full-grain cowhide molds naturally to your foot, backed by a soft suede lining and durable hand-welted sole.',
    highlights: [
      'Full-grain vegetable-tanned Pakistani cowhide',
      'Memory-foam padded footbed prevents heel fatigue',
      'Rust-resistant solid brass buckle & double-stitch welt',
      'Includes cotton dust bag for travel',
    ],
    reviews: [],
  },
  {
    id: 'prod-3',
    slug: 'multani-kashikari-blue-pottery-vase-set',
    sku: 'KHS-CRF-003',
    name: 'Multani Kashikari Blue Pottery Vase Set',
    urduTag: 'ملتانی نیلی کاشی کاری',
    category: 'craft',
    categoryLabel: 'Home, Craft & Attar',
    originCity: 'Multan',
    artisanWorkshop: 'Naqash Studio, Hussain Agahi, Multan',
    pricePKR: 5400,
    rating: 0,
    reviewCount: 0,
    stock: 9,
    soldCount: 0,
    image: '/images/multani-pottery.jpg',
    images: [
      '/images/multani-pottery.jpg',
      '/images/gallery/multani-pottery-detail.jpg',
      '/images/gallery/multani-pottery-angle.jpg',
      '/images/gallery/multani-pottery-studio.jpg',
    ],
    badge: 'Handcrafted',
    codEligible: true,
    freeDelivery: true,
    sizes: ['2-Piece Set (Vase + Plate)'],
    sizeStock: { '2-Piece Set (Vase + Plate)': 9 },
    colors: [
      {
        label: 'Cobalt & Turquoise',
        hex: '#164E9B',
        images: [
          '/images/multani-pottery.jpg',
          '/images/gallery/multani-pottery-detail.jpg',
          '/images/gallery/multani-pottery-angle.jpg',
          '/images/gallery/multani-pottery-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Hand-thrown quartz-clay Multani blue pottery glazed with traditional cobalt & turquoise florals.',
    description:
      'Every brushstroke is hand-painted by third-generation Kashigar artisans in Multan using natural mineral oxides of cobalt and copper, fired at high heat for a glass-smooth, water-safe ceramic glaze.',
    highlights: [
      'Traditional Multan Kashikari glazed pottery',
      'Water-tight interior — suitable for fresh floral arrangements',
      'Triple-layered foam & corrugated crash-proof packaging',
      'Free breakage replacement guarantee on arrival',
    ],
    reviews: [],
  },
  {
    id: 'prod-4',
    slug: 'shahzeb-cotton-karandi-tailored-kurta',
    sku: 'KHS-FSH-004',
    name: 'Shahzeb Cotton-Karandi Tailored Kurta',
    urduTag: 'شاہزیب کاٹن کرنڈی کرتا',
    category: 'fashion',
    categoryLabel: 'Pret & Kurtas',
    originCity: 'Lahore',
    artisanWorkshop: 'Gulberg Heritage Tailors, Lahore',
    pricePKR: 5250,
    rating: 0,
    reviewCount: 0,
    stock: 19,
    soldCount: 0,
    image: '/images/mens-kurta.jpg',
    images: [
      '/images/mens-kurta.jpg',
      '/images/gallery/mens-kurta-detail.jpg',
      '/images/gallery/mens-kurta-angle.jpg',
      '/images/gallery/mens-kurta-studio.jpg',
    ],
    badge: 'New Arrival',
    codEligible: true,
    freeDelivery: true,
    sizes: ['S (38)', 'M (40)', 'L (42)', 'XL (44)', 'XXL (46)'],
    sizeStock: {
      'S (38)': 4,
      'M (40)': 6,
      'L (42)': 5,
      'XL (44)': 3,
      'XXL (46)': 1,
    },
    colors: [
      {
        label: 'Warm Ivory',
        hex: '#F3EDE0',
        images: [
          '/images/mens-kurta.jpg',
          '/images/gallery/mens-kurta-detail.jpg',
          '/images/gallery/mens-kurta-angle.jpg',
          '/images/gallery/mens-kurta-studio.jpg',
        ],
      },
      {
        label: 'Slate Charcoal',
        hex: '#2F3633',
        images: [
          '/images/gallery/mens-kurta-charcoal.jpg',
          '/images/gallery/mens-kurta-charcoal-detail.jpg',
          '/images/gallery/mens-kurta-charcoal-angle.jpg',
          '/images/gallery/mens-kurta-charcoal-studio.jpg',
        ],
      },
      {
        label: 'Deep Olive',
        hex: '#394D3B',
        images: [
          '/images/gallery/mens-kurta-olive.jpg',
          '/images/gallery/mens-kurta-olive-detail.jpg',
          '/images/gallery/mens-kurta-olive-angle.jpg',
          '/images/gallery/mens-kurta-olive-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Signature Kamalia-inspired slub cotton-karandi kurta with minimalist geometric ban collar embroidery.',
    description:
      'Designed for Jummah, formal dinners, and everyday refinement. Woven from breathable cotton-karandi yarn with antique brushed-brass placket buttons and French-seamed side pockets.',
    highlights: [
      'Breathable textured cotton-karandi weave',
      'Tonal geometric embroidery on Mandarin ban collar',
      'Pre-shrunk fabric for minimal shrinkage after wash',
      'Tailored fit ready for immediate dispatch',
    ],
    reviews: [],
  },
  {
    id: 'prod-5',
    slug: 'swat-islampur-handloom-sozni-wool-shawl',
    sku: 'KHS-SHW-005',
    name: 'Swat Islampur Handloom Sozni Wool Shawl',
    urduTag: 'سواتی دستکاری پشمینہ شال',
    category: 'shawls',
    categoryLabel: 'Shawls & Ajrak',
    originCity: 'Swat',
    artisanWorkshop: 'Islampur Weaver Collective, Swat Valley',
    pricePKR: 7800,
    rating: 0,
    reviewCount: 0,
    stock: 7,
    soldCount: 0,
    image: '/images/kashmiri-shawl.jpg',
    images: [
      '/images/kashmiri-shawl.jpg',
      '/images/gallery/kashmiri-shawl-detail.jpg',
      '/images/gallery/kashmiri-shawl-angle.jpg',
      '/images/gallery/kashmiri-shawl-studio.jpg',
    ],
    badge: 'Small Batch',
    codEligible: true,
    freeDelivery: true,
    sizes: ['Full Size (44" × 96")'],
    sizeStock: { 'Full Size (44" × 96")': 7 },
    colors: [
      {
        label: 'Crimson Maroon',
        hex: '#6E1E2A',
        images: [
          '/images/kashmiri-shawl.jpg',
          '/images/gallery/kashmiri-shawl-detail.jpg',
          '/images/gallery/kashmiri-shawl-angle.jpg',
          '/images/gallery/kashmiri-shawl-studio.jpg',
        ],
      },
      {
        label: 'Walnut Camel',
        hex: '#8A6642',
        images: [
          '/images/gallery/kashmiri-shawl-camel.jpg',
          '/images/gallery/kashmiri-shawl-camel-detail.jpg',
          '/images/gallery/kashmiri-shawl-camel-angle.jpg',
          '/images/gallery/kashmiri-shawl-camel-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Pure sheep-wool handloom shawl from Islampur village with golden Kashmiri paisley borders.',
    description:
      'Woven on traditional pit-looms in Islampur, Swat — Pakistan’s historic weaving valley. Soft, warm, and finished with fine golden paisley border embroidery suitable for weddings or winter layering.',
    highlights: [
      'Handwoven in Islampur, Swat Valley',
      'Generous 44 × 96 inch drape for men or women',
      'Warm yet lightweight natural wool fibers',
      'Direct workshop sourcing with partner weavers',
    ],
    reviews: [],
  },
  {
    id: 'prod-6',
    slug: 'sultan-e-oud-concentrated-attar-12ml',
    sku: 'KHS-FRG-006',
    name: 'Sultan-e-Oud Concentrated Attar',
    urduTag: 'سلطانِ عود خالص عطر',
    category: 'craft',
    categoryLabel: 'Home, Craft & Attar',
    originCity: 'Karachi',
    artisanWorkshop: 'Bait-ul-Attar Perfumery, Saddar, Karachi',
    pricePKR: 3450,
    rating: 0,
    reviewCount: 0,
    stock: 31,
    soldCount: 0,
    image: '/images/oud-attar.jpg',
    images: [
      '/images/oud-attar.jpg',
      '/images/gallery/oud-attar-detail.jpg',
      '/images/gallery/oud-attar-angle.jpg',
      '/images/gallery/oud-attar-studio.jpg',
    ],
    badge: 'Small Batch',
    codEligible: true,
    freeDelivery: false,
    sizes: ['12ml Crystal Tola', '24ml Collector Decanter'],
    sizeStock: {
      '12ml Crystal Tola': 22,
      '24ml Collector Decanter': 9,
    },
    sizePriceDeltaPKR: {
      '12ml Crystal Tola': 0,
      '24ml Collector Decanter': 2200,
    },
    colors: [
      {
        label: 'Royal Amber Oud',
        hex: '#B46F25',
        images: [
          '/images/oud-attar.jpg',
          '/images/gallery/oud-attar-detail.jpg',
          '/images/gallery/oud-attar-angle.jpg',
          '/images/gallery/oud-attar-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Alcohol-free aged agarwood, Kashmiri saffron & Taif rose oil with long-lasting projection.',
    description:
      'Macerated in small batches in Saddar, Karachi. Opens with warm Kashmiri saffron and bergamot, settling into rich smoky agarwood, sandalwood, and velvety ambergris.',
    highlights: [
      'Alcohol-free pure oil concentrate',
      '12–16 hours longevity on clothing & pulse points',
      'Hand-cut crystal applicator bottle with brass cap',
      'Includes complimentary 2ml Musk Rose tester vial',
    ],
    reviews: [],
  },
  {
    id: 'prod-7',
    slug: 'karakoram-and-khewra-heritage-gourmet-box',
    sku: 'KHS-GMT-007',
    name: 'Karakoram & Khewra Heritage Gourmet Box',
    urduTag: 'ہنزہ و کھیوڑہ سوغات بکس',
    category: 'gourmet',
    categoryLabel: 'Desi Gourmet',
    originCity: 'Hunza',
    artisanWorkshop: 'Northern Harvest Co-op, Gilgit-Baltistan',
    pricePKR: 3950,
    originalPricePKR: 4600,
    rating: 0,
    reviewCount: 0,
    stock: 27,
    soldCount: 0,
    image: '/images/gourmet-chai.jpg',
    images: [
      '/images/gourmet-chai.jpg',
      '/images/gallery/gourmet-chai-detail.jpg',
      '/images/gallery/gourmet-chai-angle.jpg',
      '/images/gallery/gourmet-chai-studio.jpg',
    ],
    badge: 'Seasonal Offer',
    codEligible: true,
    freeDelivery: false,
    sizes: ['750g Gift Hamper', '1.5kg Family Box'],
    sizeStock: {
      '750g Gift Hamper': 19,
      '1.5kg Family Box': 8,
    },
    sizePriceDeltaPKR: {
      '750g Gift Hamper': 0,
      '1.5kg Family Box': 2400,
    },
    colors: [
      {
        label: 'Assorted Harvest',
        hex: '#D67D3E',
        images: [
          '/images/gourmet-chai.jpg',
          '/images/gallery/gourmet-chai-detail.jpg',
          '/images/gallery/gourmet-chai-angle.jpg',
          '/images/gallery/gourmet-chai-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Sun-dried Hunza apricots, food-grade Khewra pink salt, green cardamom & Kashmiri pink chai blend.',
    description:
      'A curated taste of Pakistan’s northern valleys and salt range. Includes sulfur-free Hunza dried apricots, mineral-rich Khewra pink crystal salt, whole green elaichi, and small-batch Kashmiri noon chai leaves.',
    highlights: [
      'Zero preservatives or artificial dyes',
      'Harvested from Hunza Valley & Khewra farms',
      'Hermetically sealed glass jars inside gift-ready box',
      'Ideal gift for Ramadan, Eid, and overseas visitors',
    ],
    reviews: [],
  },
  {
    id: 'prod-8',
    slug: 'badshahi-festive-silk-waistcoat-and-kurta-set',
    sku: 'KHS-FSH-008',
    name: 'Badshahi Festive Silk Waistcoat & Kurta Set',
    urduTag: 'بادشاہی سلک واسکٹ سیٹ',
    category: 'fashion',
    categoryLabel: 'Pret & Kurtas',
    originCity: 'Lahore',
    artisanWorkshop: 'Royal Heritage Menswear, Lahore',
    pricePKR: 11800,
    rating: 0,
    reviewCount: 0,
    stock: 11,
    soldCount: 0,
    image: '/images/hero-banner.jpg',
    images: [
      '/images/hero-banner.jpg',
      '/images/gallery/hero-banner-detail.jpg',
      '/images/gallery/hero-banner-angle.jpg',
      '/images/gallery/hero-banner-studio.jpg',
    ],
    badge: 'New Arrival',
    codEligible: true,
    freeDelivery: true,
    sizes: ['S (38)', 'M (40)', 'L (42)', 'XL (44)'],
    sizeStock: {
      'S (38)': 2,
      'M (40)': 4,
      'L (42)': 3,
      'XL (44)': 2,
    },
    colors: [
      {
        label: 'Emerald & Gold',
        hex: '#0F4D36',
        images: [
          '/images/hero-banner.jpg',
          '/images/gallery/hero-banner-detail.jpg',
          '/images/gallery/hero-banner-angle.jpg',
          '/images/gallery/hero-banner-studio.jpg',
        ],
      },
      {
        label: 'Obsidian Black',
        hex: '#191C1A',
        images: [
          '/images/gallery/hero-banner-obsidian.jpg',
          '/images/gallery/hero-banner-obsidian-detail.jpg',
          '/images/gallery/hero-banner-obsidian-angle.jpg',
          '/images/gallery/hero-banner-obsidian-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Hand-loomed raw silk jamawar waistcoat paired with crisp cotton-silk kurta & tailored trousers.',
    description:
      'A complete 3-piece wedding and Eid ensemble crafted for modern Pakistani festivities. Combines a structured raw-silk waistcoat with antique metallic buttons over a breathable cotton-silk kurta.',
    highlights: [
      'Complete 3-Piece Set: Waistcoat, Kurta & Straight Trouser',
      'Structured shoulder pads & satin Bemberg inner lining',
      'Complimentary matching pocket square included',
      'Free delivery across Pakistan',
    ],
    reviews: [],
  },
  {
    id: 'prod-9',
    slug: 'bhit-shah-hand-block-printed-sindhi-ajrak',
    sku: 'KHS-SHW-009',
    name: 'Bhit Shah Hand-Block Printed Sindhi Ajrak',
    urduTag: 'بھٹ شاہ سندھی اجرک',
    category: 'shawls',
    categoryLabel: 'Shawls & Ajrak',
    originCity: 'Hyderabad',
    artisanWorkshop: 'Khatri Block-Print Guild, Bhit Shah',
    pricePKR: 3850,
    rating: 0,
    reviewCount: 0,
    stock: 16,
    soldCount: 0,
    image: '/images/sindhi-ajrak.jpg',
    images: [
      '/images/sindhi-ajrak.jpg',
      '/images/gallery/sindhi-ajrak-detail.jpg',
      '/images/gallery/sindhi-ajrak-angle.jpg',
      '/images/gallery/sindhi-ajrak-studio.jpg',
    ],
    badge: 'Handcrafted',
    codEligible: true,
    freeDelivery: false,
    sizes: ['Standard Shawl (42" × 92")', 'Double-Width Chadar (54" × 98")'],
    sizeStock: {
      'Standard Shawl (42" × 92")': 11,
      'Double-Width Chadar (54" × 98")': 5,
    },
    sizePriceDeltaPKR: {
      'Standard Shawl (42" × 92")': 0,
      'Double-Width Chadar (54" × 98")': 950,
    },
    colors: [
      {
        label: 'Crimson & Indigo',
        hex: '#8A1C24',
        images: [
          '/images/sindhi-ajrak.jpg',
          '/images/gallery/sindhi-ajrak-detail.jpg',
          '/images/gallery/sindhi-ajrak-angle.jpg',
          '/images/gallery/sindhi-ajrak-studio.jpg',
        ],
      },
      {
        label: 'Deep Indigo',
        hex: '#1B2E4B',
        images: [
          '/images/gallery/sindhi-ajrak-indigo.jpg',
          '/images/gallery/sindhi-ajrak-indigo-detail.jpg',
          '/images/gallery/sindhi-ajrak-indigo-angle.jpg',
          '/images/gallery/sindhi-ajrak-indigo-studio.jpg',
        ],
      },
    ],
    shortDesc: '14-stage vegetable-dyed hand-block printed cotton Ajrak crafted by hereditary Khatri artisans.',
    description:
      'Authentic Sindhi Ajrak printed using hand-carved acacia wood blocks in Bhit Shah, Sindh. Dyed with natural indigo, madder root crimson, and pomegranate rind through 14 washing and sun-drying stages.',
    highlights: [
      'Pure breathable handloom cotton',
      'Natural madder & indigo vegetable dyes',
      'Hand-knotted traditional cotton fringes on both ends',
      'Presented in a heritage kraft gift sleeve',
    ],
    reviews: [],
  },
  {
    id: 'prod-10',
    slug: 'bahawalpuri-tilla-embroidered-leather-khussa',
    sku: 'KHS-FTW-010',
    name: 'Bahawalpuri Tilla Embroidered Leather Khussa',
    urduTag: 'بہاولپوری تلہ کھسہ',
    category: 'footwear',
    categoryLabel: 'Footwear',
    originCity: 'Bahawalpur',
    artisanWorkshop: 'Rohi Artisans Workshop, Bahawalpur',
    pricePKR: 4250,
    rating: 0,
    reviewCount: 0,
    stock: 13,
    soldCount: 0,
    image: '/images/bridal-khussa.jpg',
    images: [
      '/images/bridal-khussa.jpg',
      '/images/gallery/bridal-khussa-detail.jpg',
      '/images/gallery/bridal-khussa-angle.jpg',
      '/images/gallery/bridal-khussa-studio.jpg',
    ],
    badge: 'Handcrafted',
    codEligible: true,
    freeDelivery: false,
    sizes: ['36 (UK 3.5)', '37 (UK 4.5)', '38 (UK 5.5)', '39 (UK 6.5)', '40 (UK 7.5)', '41 (UK 8.5)'],
    sizeStock: {
      '36 (UK 3.5)': 2,
      '37 (UK 4.5)': 3,
      '38 (UK 5.5)': 3,
      '39 (UK 6.5)': 3,
      '40 (UK 7.5)': 2,
      '41 (UK 8.5)': 0,
    },
    colors: [
      {
        label: 'Emerald & Antique Gold',
        hex: '#0B5D3B',
        images: [
          '/images/bridal-khussa.jpg',
          '/images/gallery/bridal-khussa-detail.jpg',
          '/images/gallery/bridal-khussa-angle.jpg',
          '/images/gallery/bridal-khussa-studio.jpg',
        ],
      },
      {
        label: 'Maroon Zari',
        hex: '#7A1C29',
        images: [
          '/images/gallery/bridal-khussa-maroon.jpg',
          '/images/gallery/bridal-khussa-maroon-detail.jpg',
          '/images/gallery/bridal-khussa-maroon-angle.jpg',
          '/images/gallery/bridal-khussa-maroon-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Double-cushioned pure leather khussa hand-embroidered with antique gold tilla & dabka work.',
    description:
      'Crafted in Bahawalpur with supple genuine leather lined inside with a 6mm comfort-foam insole. Finished with dense metallic tilla embroidery that pairs effortlessly with festive lawn, shararas, and kurtas.',
    highlights: [
      'Soft 6mm cushioned leather footbed',
      'Hand-stitched leather sole with anti-slip heel grip',
      'Symmetric craft that molds naturally to your foot',
      '7-day easy size exchange across Pakistan',
    ],
    reviews: [],
  },
  {
    id: 'prod-11',
    slug: 'chiniot-carved-sheesham-and-brass-inlay-box',
    sku: 'KHS-CRF-011',
    name: 'Chiniot Carved Sheesham & Brass Inlay Box',
    urduTag: 'چنیوٹی شیشم باکس',
    category: 'craft',
    categoryLabel: 'Home, Craft & Attar',
    originCity: 'Chiniot',
    artisanWorkshop: 'Mian Woodcraft Guild, Chiniot',
    pricePKR: 5850,
    rating: 0,
    reviewCount: 0,
    stock: 8,
    soldCount: 0,
    image: '/images/chiniot-box.jpg',
    images: [
      '/images/chiniot-box.jpg',
      '/images/gallery/chiniot-box-detail.jpg',
      '/images/gallery/chiniot-box-angle.jpg',
      '/images/gallery/chiniot-box-studio.jpg',
    ],
    badge: 'Small Batch',
    codEligible: true,
    freeDelivery: true,
    sizes: ['Medium (9" × 6")', 'Heirloom Large (12" × 8")'],
    sizeStock: {
      'Medium (9" × 6")': 5,
      'Heirloom Large (12" × 8")': 3,
    },
    sizePriceDeltaPKR: {
      'Medium (9" × 6")': 0,
      'Heirloom Large (12" × 8")': 1850,
    },
    colors: [
      {
        label: 'Aged Sheesham & Brass',
        hex: '#4B2E1E',
        images: [
          '/images/chiniot-box.jpg',
          '/images/gallery/chiniot-box-detail.jpg',
          '/images/gallery/chiniot-box-angle.jpg',
          '/images/gallery/chiniot-box-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Seasoned Chiniot rosewood keepsake & jewelry chest inlaid with hand-cut floral brass wire.',
    description:
      'Carved from kiln-seasoned Pakistani Sheesham (rosewood) in Chiniot and hand-inlaid with delicate brass floral filigree (tarkashi). Lined with rich crimson velvet to protect heirloom bangles, watches, or keepsakes.',
    highlights: [
      'Solid seasoned Chiniot Sheesham wood',
      'Hand-inlaid solid brass tarkashi floral motifs',
      'Plush velvet-lined interior with removable ring tray',
      'Solid brass clasp & concealed quadrant hinges',
    ],
    reviews: [],
  },
  {
    id: 'prod-12',
    slug: 'himalayan-wildflower-sidr-honey-and-saffron-jar',
    sku: 'KHS-GMT-012',
    name: 'Himalayan Wildflower Sidr Honey & Saffron Jar',
    urduTag: 'خالص ہمالیائی شہد اور زعفران',
    category: 'gourmet',
    categoryLabel: 'Desi Gourmet',
    originCity: 'Hunza',
    artisanWorkshop: 'Karakoram Apiary Collective, Gilgit-Baltistan',
    pricePKR: 4450,
    originalPricePKR: 5400,
    rating: 0,
    reviewCount: 0,
    stock: 18,
    soldCount: 0,
    image: '/images/hunza-honey.jpg',
    images: [
      '/images/hunza-honey.jpg',
      '/images/gallery/hunza-honey-detail.jpg',
      '/images/gallery/hunza-honey-angle.jpg',
      '/images/gallery/hunza-honey-studio.jpg',
    ],
    badge: 'Seasonal Offer',
    codEligible: true,
    freeDelivery: false,
    sizes: ['500g Glass Jar + Brass Dipper', '1kg Family Reserve'],
    sizeStock: {
      '500g Glass Jar + Brass Dipper': 12,
      '1kg Family Reserve': 6,
    },
    sizePriceDeltaPKR: {
      '500g Glass Jar + Brass Dipper': 0,
      '1kg Family Reserve': 3600,
    },
    colors: [
      {
        label: 'Raw Golden Sidr',
        hex: '#D4942A',
        images: [
          '/images/hunza-honey.jpg',
          '/images/gallery/hunza-honey-detail.jpg',
          '/images/gallery/hunza-honey-angle.jpg',
          '/images/gallery/hunza-honey-studio.jpg',
        ],
      },
    ],
    shortDesc: 'Unfiltered raw Sidr & wildflower honey infused with saffron threads & a solid brass dipper.',
    description:
      'Cold-extracted from high-altitude Karakorum wildflowers and wild berry (Beri/Sidr) blossoms. Packed in a heavy glass apothecary jar with a brushed brass honey dipper.',
    highlights: [
      'Raw, unheated northern mountain honey',
      'Includes solid brushed brass honey dipper & saffron infusion',
      'Harvested in late autumn from northern mountain valleys',
      'Leak-proof double-sealed packaging for safe courier delivery',
    ],
    reviews: [],
  },
];

export const BUNDLE_OFFERS = [
  {
    id: 'bundle-eid-gents',
    title: 'Jummah & Eid Gentlemen’s Trio',
    urduTitle: 'شاہانہ عید کلیکشن',
    subtitle: 'Tailored Cotton-Karandi Kurta + Charsadda Peshawari Chappal + Sultan-e-Oud Concentrated Attar',
    badge: 'Save 15% Bundle',
    discountPercent: 15,
    productIds: ['prod-4', 'prod-2', 'prod-6'],
  },
  {
    id: 'bundle-mehndi-ladies',
    title: 'Lahore & Rohi Festive Duo',
    urduTitle: 'تہوار جوڑا پیک',
    subtitle: 'Zardozi Emerald 3-Piece Lawn + Bahawalpuri Tilla Khussa + Bhit Shah Sindhi Ajrak',
    badge: 'Save 12% Bundle',
    discountPercent: 12,
    productIds: ['prod-1', 'prod-10', 'prod-9'],
  },
  {
    id: 'bundle-home-gift',
    title: 'Mehmaan Nawazi Heritage Hamper',
    urduTitle: 'مہمان نوازی تحفہ بکس',
    subtitle: 'Multani Blue Pottery Vase Set + Chiniot Sheesham Inlay Box + Himalayan Sidr Honey Jar',
    badge: 'Save 14% Bundle',
    discountPercent: 14,
    productIds: ['prod-3', 'prod-11', 'prod-12'],
  },
];

export function getCatalogProductById(id) {
  return CATALOG_PRODUCTS.find((p) => p.id === id) || null;
}

export function getVariantPricePKR(product, size) {
  const delta = size && product.sizePriceDeltaPKR ? product.sizePriceDeltaPKR[size] || 0 : 0;
  return product.pricePKR + delta;
}

export function isStitchedVariant(product, size) {
  if (!size) return false;
  return Boolean(product.sizeLeadTime?.[size]?.toLowerCase().includes('stitched'));
}

export function formatSelectedSizeLabel(product, size) {
  if (!size) return '';
  if (isStitchedVariant(product, size)) {
    return `Stitched (${size})`;
  }
  return size;
}

export function calculateOrderPricing({
  lines,
  promoCode = '',
  alreadyRedeemedPromos = [],
  giftWrap = false,
  deliveryMethod = 'standard',
  city = '',
  nowMs = Date.now(),
}) {
  if (!Array.isArray(lines) || lines.length === 0) {
    return { ok: false, error: 'Order must contain at least one item.' };
  }

  const normalizedLines = [];
  let subtotalPKR = 0;

  for (const line of lines) {
    const prod = getCatalogProductById(line.productId);
    if (!prod) {
      return { ok: false, error: `Unknown product: ${line.productId}` };
    }
    const qty = Number(line.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      return { ok: false, error: `Invalid quantity for ${prod.name}` };
    }
    const size = String(line.selectedSize || '');
    if (!prod.sizes.includes(size)) {
      return { ok: false, error: `Invalid size/option selected for ${prod.name}` };
    }
    const color = String(line.selectedColor || prod.colors[0]?.label || 'Standard');
    if (prod.colors.length > 0 && !prod.colors.some((c) => c.label === color)) {
      return { ok: false, error: `Invalid colour selected for ${prod.name}` };
    }
    const unitPricePKR = getVariantPricePKR(prod, size);
    const lineTotalPKR = unitPricePKR * qty;
    subtotalPKR += lineTotalPKR;

    normalizedLines.push({
      product: prod,
      productId: prod.id,
      name: prod.name,
      image: prod.image,
      selectedSize: size,
      sizeLabel: formatSelectedSizeLabel(prod, size),
      selectedColor: color,
      quantity: qty,
      unitPricePKR,
      lineTotalPKR,
    });
  }

  let bundleDiscountPKR = 0;
  for (const bundle of BUNDLE_OFFERS) {
    const qtyByProduct = bundle.productIds.map((pid) =>
      normalizedLines
        .filter((l) => l.productId === pid)
        .reduce((sum, l) => sum + l.quantity, 0)
    );
    const completeSets = Math.min(...qtyByProduct);
    if (completeSets > 0) {
      const oneSetTotal = bundle.productIds.reduce((sum, pid) => {
        const line = normalizedLines.find((l) => l.productId === pid);
        return sum + (line ? line.unitPricePKR : 0);
      }, 0);
      bundleDiscountPKR += Math.round((oneSetTotal * completeSets * bundle.discountPercent) / 100);
    }
  }

  let promoDiscountPKR = 0;
  const cleanPromo = String(promoCode || '').trim().toUpperCase();
  let promoRule = null;

  if (cleanPromo) {
    promoRule = PROMO_CODES[cleanPromo] || null;
    if (!promoRule) {
      return { ok: false, error: `Promo code ${cleanPromo} is not recognized.` };
    }
    const expiry = new Date(`${promoRule.expiresAt}T23:59:59+05:00`);
    if (nowMs > expiry.getTime()) {
      return { ok: false, error: `Promo code ${cleanPromo} expired on ${promoRule.expiresAt}.` };
    }
    if (bundleDiscountPKR > 0) {
      return { ok: false, error: 'Promo codes cannot be stacked with Bundle Set discounts.' };
    }
    if (promoRule.singleUsePerCustomer && alreadyRedeemedPromos.includes(cleanPromo)) {
      return {
        ok: false,
        statusCode: 409,
        error: `Promo code ${cleanPromo} is single-use and has already been redeemed for this mobile number.`,
      };
    }

    const eligibleLines = normalizedLines.filter((l) => {
      const isOnSale =
        Boolean(l.product.originalPricePKR) &&
        l.product.originalPricePKR > l.product.pricePKR;
      if (promoRule.excludeSaleItems && isOnSale) return false;
      if (
        promoRule.eligibleCategories &&
        !promoRule.eligibleCategories.includes(l.product.category)
      ) {
        return false;
      }
      return true;
    });

    const eligibleSubtotalPKR = eligibleLines.reduce((sum, l) => sum + l.lineTotalPKR, 0);
    if (eligibleSubtotalPKR === 0) {
      return {
        ok: false,
        error: `${cleanPromo} is not eligible for sale items or this category. (${promoRule.terms})`,
      };
    }
    if (eligibleSubtotalPKR < promoRule.minOrderPKR) {
      return {
        ok: false,
        error: `${cleanPromo} requires at least Rs. ${promoRule.minOrderPKR.toLocaleString('en-PK')} in eligible items.`,
      };
    }

    promoDiscountPKR =
      promoRule.type === 'percent'
        ? Math.round((eligibleSubtotalPKR * promoRule.value) / 100)
        : Math.min(eligibleSubtotalPKR, promoRule.value);
  }

  const discountPKR = bundleDiscountPKR + promoDiscountPKR;
  const netSubtotalPKR = Math.max(0, subtotalPKR - discountPKR);
  const giftWrapFeePKR = giftWrap
    ? netSubtotalPKR >= GIFT_WRAP_FREE_THRESHOLD_PKR
      ? 0
      : GIFT_WRAP_FEE_PKR
    : 0;

  const isExpressCity = EXPRESS_ELIGIBLE_CITIES.includes(city);
  const standardFeePKR =
    netSubtotalPKR >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : STANDARD_SHIPPING_FEE_PKR;
  const expressFeePKR = isExpressCity ? EXPRESS_METRO_FEE_PKR : EXPRESS_OTHER_FEE_PKR;
  const shippingPKR = deliveryMethod === 'express' ? expressFeePKR : standardFeePKR;
  const totalPKR = netSubtotalPKR + giftWrapFeePKR + shippingPKR;

  const hasCustomStitchedItem = normalizedLines.some((l) =>
    isStitchedVariant(l.product, l.selectedSize)
  );
  const dispatchMin = hasCustomStitchedItem ? 5 : 1;
  const dispatchMax = hasCustomStitchedItem ? 7 : 2;
  const cityEst = CITY_DELIVERY_ESTIMATES[city] || DEFAULT_CITY_ESTIMATE;
  const minTotalDays = dispatchMin + (deliveryMethod === 'express' ? 1 : cityEst.minDays);
  const maxTotalDays = dispatchMax + (deliveryMethod === 'express' ? 2 : cityEst.maxDays);
  const estimatedDeliveryText = getEstimatedDateRange(minTotalDays, maxTotalDays, nowMs);

  return {
    ok: true,
    items: normalizedLines,
    subtotalPKR,
    bundleDiscountPKR,
    promoDiscountPKR,
    discountPKR,
    netSubtotalPKR,
    giftWrapFeePKR,
    shippingPKR,
    totalPKR,
    promoCode: cleanPromo || null,
    hasCustomStitchedItem,
    dispatchMin,
    dispatchMax,
    cityEst,
    estimatedDeliveryText,
  };
}
