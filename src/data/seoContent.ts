import { CategoryId } from '../types';

export interface CategoryEditorial {
  h1: string;
  heroImage: string;
  heroAlt: string;
  heading: string;
  paragraphs: string[];
  faqs: { q: string; a: string }[];
  guideSlug: string;
  guideLabel: string;
}

export const CATEGORY_EDITORIALS: Partial<Record<Exclude<CategoryId, 'all'>, CategoryEditorial>> = {
  fashion: {
    h1: 'Pakistani Embroidered Lawn, Tailored Kurtas & Festive Pret',
    heroImage: '/images/womens-lawn.jpg',
    heroAlt: 'Lahore embroidered Swiss voile 3-piece lawn and festive tailoring',
    heading: 'Buying Guide: Embroidered Lawn, Cotton-Karandi & Stitched Sizing in Pakistan',
    paragraphs: [
      'Pakistani summer and festive wardrobes balance breathable natural weaves with structured artisanal tailoring. Our Pret and Kurtas collection brings together 100-count Swiss voile three-piece lawn ensembles from Lahore ateliers alongside slubbed cotton-karandi kurtas and formal raw-silk waistcoat sets suited for Jummah prayers, Eid gatherings, and family dinners.',
      'For three-piece lawn suites, you can order the unstitched three-metre shirt, 2.5-metre trouser, and 2.5-metre dupatta fabric for your personal tailor (dispatches in 1–2 working days), or select custom boutique stitching in XS, S, M, or L (+Rs. 1,500, tailored and shipped in 5–7 working days excluding weekends and gazetted public holidays). Ready-to-ship men’s kurtas in S through XXL use pre-shrunk yarn to keep collar embroidery crisp after repeated gentle home washing.',
      'Orders qualify for free standard delivery across 53 verified TCS and Leopards COD cities once your discounted subtotal reaches Rs. 4,999 or more, with Cash on Delivery up to Rs. 35,000 confirmed by call or WhatsApp before dispatch.',
    ],
    faqs: [
      {
        q: 'What is included in the 3-piece embroidered lawn suit?',
        a: 'It includes a 3m embroidered 100-count Swiss voile shirt piece, 2.5m dyed cotton cambric trouser fabric, and a 2.5m organza or crinkle chiffon dupatta.',
      },
      {
        q: 'How long does custom stitching take compared to unstitched dispatch?',
        a: 'Unstitched orders dispatch in 1–2 working days. Custom stitched sizes (XS–L, +Rs. 1,500) add 5–7 working days tailoring time before courier handover.',
      },
      {
        q: 'Can I exchange a stitched lawn suit if the size does not fit?',
        a: 'Custom-stitched orders tailored to size are eligible for alteration support unless defective; ready-to-wear kurtas qualify for a 7-day size exchange (Rs. 250 courier pickup fee).',
      },
      {
        q: 'Are EID20 or PAKISTAN10 valid on pret and kurtas?',
        a: 'Full-price pret items (such as the Zardozi Emerald 3-Piece Lawn) count toward PAKISTAN10 (min. Rs. 3,000) and EID20 (min. Rs. 6,000 in Pret/Shawls).',
      },
    ],
    guideSlug: 'embroidered-lawn-care',
    guideLabel: 'Read Embroidered Lawn & Embroidery Care Guide',
  },
  footwear: {
    h1: 'Handcrafted Charsadda Peshawari Chappals & Bahawalpuri Leather Khussas',
    heroImage: '/images/peshawari-chappal.jpg',
    heroAlt: 'Hand-stitched full-grain leather Charsadda Peshawari chappal',
    heading: 'Pakistani Heritage Footwear: Leather Grades, Sizing & Break-In Care',
    paragraphs: [
      'Traditional Pakistani footwear varies dramatically between bazaar factory copies and workshop-lasted leather pairs. Our footwear selection pairs double-sole vegetable-tanned cowhide Peshawari chappals from Peshawar workshops with cushioned tilla-and-dabka embroidered Bahawalpuri leather khussas crafted for Eid, Nikkah, and everyday festive wear.',
      'Full-grain cowhide naturally warms and molds to the exact contours of your instep within three to four outings. Double-welted vulcanized rubber tyre soles resist wet courtyard stone and concrete pavements while internal foam heel pads absorb impact. Use our EU-to-UK and centimetre foot-length chart inside every footwear page before selecting your exact size, as stock is tracked individually per EU size.',
      'Every footwear pair carries our 7-day unworn size exchange policy across 53 supported Pakistani cities (free reverse pickup if defective or mis-sized by our warehouse; flat Rs. 250 courier exchange fee for voluntary size swaps).',
    ],
    faqs: [
      {
        q: 'Do Charsadda Peshawari chappals stretch after wear?',
        a: 'Full-grain cowhide relaxes by roughly 2–3mm across the instep bridge. Choose your true EU/UK length so your heel sits cleanly inside the rear welt.',
      },
      {
        q: 'Are Bahawalpuri leather khussas stiff out of the box?',
        a: 'Our khussas include a 6mm comfort-foam inner footbed lining. Wear thick socks indoors for 30 minutes on the first day to soften the heel counter.',
      },
      {
        q: 'What if the size I ordered feels tight?',
        a: 'Keep the soles unworn indoors and message us within 7 days for a size exchange to any in-stock EU size.',
      },
      {
        q: 'Do sale footwear items qualify for KHAAS500?',
        a: 'Yes, KHAAS500 (Rs. 500 off orders of Rs. 5,000 or more, single use per customer) works on sale footwear once bag subtotal hits Rs. 5,000.',
      },
    ],
    guideSlug: 'peshawari-chappal-sizing-and-care',
    guideLabel: 'Read Peshawari Chappal Sizing & Leather Care Guide',
  },
  craft: {
    h1: 'Multani Blue Pottery, Chiniot Sheesham Woodcraft & Oud Attar',
    heroImage: '/images/multani-pottery.jpg',
    heroAlt: 'Hand-painted Multani Kashikari cobalt blue pottery vase set',
    heading: 'Collecting Pakistani Crafts & Pure Oud Attar With Safe Delivery',
    paragraphs: [
      'Pakistan’s decorative arts span kiln-fired Multani Kashikari pottery, kiln-seasoned Chiniot Sheesham (rosewood) inlay boxes, and small-batch concentrated attar oils macerated without alcohol. Because fragile ceramics and glass flacons require extra care in domestic transit, every piece is packed in double-walled foam inserts inside reinforced corrugated cartons.',
      'Authentic Multani Kashikari pottery uses mineral cobalt and copper oxides glazed at high kiln temperatures so floral motifs keep their vitreous gloss indoors without flaking. Meanwhile, Chiniot tarkashi boxes feature hand-cut solid brass wire pressed into seasoned walnut-toned Sheesham wood lined in protective velvet.',
      'For Sultan-e-Oud Concentrated Attar, select between the 12ml crystal tola applicator and the 24ml collector decanter (+Rs. 2,200). Due to hygiene standards, attar bottles cannot be returned once their tamper seal is broken unless damaged upon arrival.',
    ],
    faqs: [
      {
        q: 'What happens if Multani pottery arrives cracked or chipped?',
        a: 'Share a photo on WhatsApp within 48 hours of delivery for free reverse pickup and a full replacement or refund.',
      },
      {
        q: 'Is Sultan-e-Oud alcohol-free?',
        a: 'Yes, it is a pure concentrated oil blend macerated with agarwood, Kashmiri saffron, ambergris, and Taif rose oil.',
      },
      {
        q: 'Can I use the Multani vases with fresh flowers and water?',
        a: 'Yes, the interior is glazed water-tight. Wipe gently with a damp cloth; do not place in a dishwasher.',
      },
      {
        q: 'Can opened attar bottles be returned for scent preference?',
        a: 'For hygiene reasons, unsealed attar bottles cannot be returned unless damaged or incorrect.',
      },
    ],
    guideSlug: 'multani-blue-pottery-care',
    guideLabel: 'Read Multani Blue Pottery & Craft Care Guide',
  },
  shawls: {
    h1: 'Swat Islampur Handloom Wool Shawls & Bhit Shah Sindhi Ajrak',
    heroImage: '/images/kashmiri-shawl.jpg',
    heroAlt: 'Swat Islampur handloom pure wool shawl with paisley embroidery border',
    heading: 'Authentic Swati Wool & Vegetable-Dyed Sindhi Ajrak Guide',
    paragraphs: [
      'Handloom textiles from Swat Valley and Lower Sindh represent two distinct Pakistani weaving traditions. Islampur weavers work pit-looms to produce breathable pure sheep-wool shawls anchored by golden geometric borders, ideal for winter evenings in Islamabad, Lahore, and northern valleys.',
      'Further south in Bhit Shah, Khatri printers carve geometric stamps from acacia wood to block-print double-sided Sindhi Ajrak using 14 washing, boiling, and sun-drying cycles with natural indigo indigofera, madder root crimson, and pomegranate rind.',
      'Full-price Swati shawls and Sindhi Ajraks qualify for EID20 (20% off full-price Pret & Shawls of Rs. 6,000 or more) and include free standard nationwide delivery once your discounted cart total reaches Rs. 4,999.',
    ],
    faqs: [
      {
        q: 'How should I wash vegetable-dyed Sindhi Ajrak?',
        a: 'Always hand-wash separately in cold water with mild liquid soap, shade-dry away from harsh midday sun, and never soak with bleach.',
      },
      {
        q: 'Should the Swati Islampur wool shawl be dry-cleaned?',
        a: 'Yes. Dry-cleaning preserves natural wool lanolin fibers and delicate golden border embroidery.',
      },
      {
        q: 'What size options exist for the Sindhi Ajrak?',
        a: 'Choose between Standard Shawl (42" × 92") and Double-Width Chadar (54" × 98", +Rs. 950).',
      },
      {
        q: 'Do shawls ship in giftable packaging?',
        a: 'You can add our Heritage Gift Box & Ribbon in your cart (Rs. 250, or free on orders of Rs. 10,000+).',
      },
    ],
    guideSlug: 'swati-shawl-and-sindhi-ajrak-care',
    guideLabel: 'Read Swati Shawl & Sindhi Ajrak Care Guide',
  },
  gourmet: {
    h1: 'Hunza Sidr Honey, Khewra Pink Salt & Karakoram Gourmet Boxes',
    heroImage: '/images/hunza-honey.jpg',
    heroAlt: 'Raw Himalayan Wildflower Sidr Honey glass jar with brass dipper',
    heading: 'Mountain-Harvested Pakistani Gourmet Pantry & Gifting',
    paragraphs: [
      'Pakistan’s northern mountain valleys produce distinctive mono-floral wildflower honey and sun-dried orchard fruit untouched by industrial processing. Our gourmet range features cold-extracted Sidr (Beri) blossom honey infused with saffron threads alongside Karakoram gift boxes containing sulphur-free Hunza apricots, food-grade Khewra pink crystal salt, whole cardamom, and Kashmiri pink chai leaves.',
      'Raw unheated honey naturally varies in viscosity and may gradually crystallize during winter months—a clear sign that active mountain pollen and enzymes remain intact. Simply stand the closed glass jar in lukewarm water to restore a smooth pour without overheating.',
      'Because gourmet food jars carry tamper-evident hygiene seals, unsealed items are non-returnable unless a jar is damaged in transit—in which case photo verification within 48 hours guarantees free replacement or refund.',
    ],
    faqs: [
      {
        q: 'Why does raw Sidr honey thicken or crystallize in winter?',
        a: 'Pure unheated mountain honey naturally crystallizes when temperatures drop. Warm the jar gently in lukewarm water (never boiling).',
      },
      {
        q: 'Are preservatives added to the Hunza dried apricots?',
        a: 'No sulfur or artificial colorants are used; fruits are naturally sun-dried in Gilgit-Baltistan.',
      },
      {
        q: 'How do you prevent honey jars from leaking during delivery?',
        a: 'Each glass jar uses an induction tamper seal inside padded dividers inside a rigid gift carton.',
      },
      {
        q: 'Are gourmet boxes eligible for KHAAS500?',
        a: 'Yes, when your order reaches Rs. 5,000 or more, KHAAS500 applies once per customer (not combined with bundle discounts).',
      },
    ],
    guideSlug: 'pakistan-cod-and-delivery-times',
    guideLabel: 'Read Pakistan Courier Delivery & Packaging Guide',
  },
};

export interface CareGuideArticle {
  slug: string;
  title: string;
  readTime: string;
  categoryLink: `/shop/${Exclude<CategoryId, 'all'>}` | '/shop';
  categoryLabel: string;
  image: string;
  summary: string;
  sections: { heading: string; body: string }[];
  relatedProductSlugs: string[];
}

export const CARE_GUIDES: CareGuideArticle[] = [
  {
    slug: 'peshawari-chappal-sizing-and-care',
    title: 'Peshawari Chappal Sizing, Foot-Length Chart & Leather Care Guide',
    readTime: '4 min read',
    categoryLink: '/shop/footwear',
    categoryLabel: 'Footwear',
    image: '/images/peshawari-chappal.jpg',
    summary:
      'How to measure your foot in centimetres for Charsadda Peshawari chappals and condition vegetable-tanned cowhide for multi-year durability.',
    sections: [
      {
        heading: '1. Measuring Foot Length Accurately (CM Guide)',
        body: 'Stand flat on a sheet of paper in the evening when feet are naturally slightly wider. Trace behind your heel and longest toe, measure in centimetres, and match our EU 40–45 table: 25.5 cm maps to EU 40 (UK 6), 26.2 cm to EU 41 (UK 7), 27.0 cm to EU 42 (UK 8), 27.8 cm to EU 43 (UK 9), 28.5 cm to EU 44 (UK 10), and 29.2 cm to EU 45 (UK 11).',
      },
      {
        heading: '2. Leather Conditioning & Brass Care',
        body: 'Vegetable-tanned cowhide develops patina with age. Brush off dust with a soft horsehair brush after wear and apply neutral beeswax leather balm every two months. Wipe brass buckles dry if caught in monsoon rain.',
      },
      {
        heading: '3. Storage Between Seasons',
        body: 'Never store leather chappals inside sealed plastic bags during humid Karachi or Lahore summers. Keep them in the included breathable cotton dust bag away from direct radiators.',
      },
    ],
    relatedProductSlugs: [
      'charsadda-double-sole-peshawari-chappal',
      'bahawalpuri-tilla-embroidered-leather-khussa',
    ],
  },
  {
    slug: 'embroidered-lawn-care',
    title: 'How to Care for 100-Count Swiss Lawn, Zardozi Tilla & Organza Dupattas',
    readTime: '4 min read',
    categoryLink: '/shop/fashion',
    categoryLabel: 'Pret & Kurtas',
    image: '/images/womens-lawn.jpg',
    summary:
      'Keep resham, antique tilla embroidery, and delicate chiffon/organza dupattas vibrant through repeated Pakistani summers.',
    sections: [
      {
        heading: '1. First Wash & Cold Soak Rule',
        body: 'Unstitched and custom-stitched embroidered lawn suits should always be dry-cleaned for formal heavy tilla work, or gently hand-washed separately in cool water with mild liquid detergent. Avoid twisting wrung fabric along the neckline.',
      },
      {
        heading: '2. Ironing Metallic Tilla Safely',
        body: 'Turn the kameez inside out or place a clean white cotton pressing cloth over metallic zardozi borders before steam pressing on medium cotton heat.',
      },
      {
        heading: '3. Unstitched vs Custom-Stitched Turnaround',
        body: 'Unstitched sets dispatch within 1–2 working days. Custom boutique stitching (+Rs. 1,500) adds 5–7 working days Mon–Fri (excluding Pakistan public holidays) before TCS/Leopards pickup.',
      },
    ],
    relatedProductSlugs: [
      'zardozi-emerald-3-piece-festive-lawn',
      'shahzeb-cotton-karandi-tailored-kurta',
      'badshahi-festive-silk-waistcoat-and-kurta-set',
    ],
  },
  {
    slug: 'multani-blue-pottery-care',
    title: 'Multani Kashikari Blue Pottery & Chiniot Sheesham Craft Care',
    readTime: '3 min read',
    categoryLink: '/shop/craft',
    categoryLabel: 'Home, Craft & Attar',
    image: '/images/multani-pottery.jpg',
    summary:
      'Water tightness, mineral glaze cleaning, and wooden tarkashi maintenance tips for heirloom Pakistani home pieces.',
    sections: [
      {
        heading: '1. Caring for Lead-Free Vitreous Glaze',
        body: 'Multani blue pottery vases can safely hold fresh flowers and clean water. Rinse interiors with mild soap and lukewarm water after changing water; avoid thermal shock (boiling liquids) or abrasive steel wool.',
      },
      {
        heading: '2. Polishing Seasoned Chiniot Sheesham & Brass Inlay',
        body: 'Dust carved wooden chests with a dry microfiber cloth. Avoid harsh silicone sprays that dull brass filigree; lightly buff wood twice a year with natural beeswax polish.',
      },
    ],
    relatedProductSlugs: [
      'multani-kashikari-blue-pottery-vase-set',
      'chiniot-carved-sheesham-and-brass-inlay-box',
    ],
  },
  {
    slug: 'swati-shawl-and-sindhi-ajrak-care',
    title: 'Swati Islampur Wool Shawl & Natural-Dye Sindhi Ajrak Care Guide',
    readTime: '4 min read',
    categoryLink: '/shop/shawls',
    categoryLabel: 'Shawls & Ajrak',
    image: '/images/sindhi-ajrak.jpg',
    summary:
      'Preserving pure mountain wool weave and 14-stage vegetable indigo & madder prints without dye bleeding.',
    sections: [
      {
        heading: '1. Washing Natural-Dye Sindhi Ajrak',
        body: 'Traditional Bhit Shah Ajrak uses real plant indigo and madder root. Wash alone in cold water without enzyme stain removers or brighteners, and dry flat in open shade.',
      },
      {
        heading: '2. Winter Storage for Swat Wool Shawls',
        body: 'Dry-clean your Islampur wool shawl at the end of winter before folding with cedar blocks or dried neem leaves inside a breathable cotton wrap.',
      },
    ],
    relatedProductSlugs: [
      'swat-islampur-handloom-sozni-wool-shawl',
      'bhit-shah-hand-block-printed-sindhi-ajrak',
    ],
  },
  {
    slug: 'oud-attar-perfume-oil-guide',
    title: 'Alcohol-Free Oud Attar Guide: Application, Longevity & 12ml vs 24ml',
    readTime: '3 min read',
    categoryLink: '/shop/craft',
    categoryLabel: 'Home, Craft & Attar',
    image: '/images/oud-attar.jpg',
    summary:
      'How pure concentrated oud oil unfolds on pulse points vs collar linings and choosing between the 12ml Tola and 24ml Decanter.',
    sections: [
      {
        heading: '1. How Concentrated Attar Projects',
        body: 'Unlike alcohol sprays that evaporate fast, pure agarwood and saffron oil warms gradually with body heat. Dab two gentle touches on wrists, behind ears, and along the inside collar of cotton kurtas without rubbing wrists together.',
      },
      {
        heading: '2. Choosing 12ml vs 24ml',
        body: 'A 12ml crystal tola lasts several months of Jummah and evening wear when used 2 drops at a time. Choose the 24ml collector decanter (+Rs. 2,200) for daily signature use or formal gifting.',
      },
    ],
    relatedProductSlugs: ['sultan-e-oud-concentrated-attar-12ml'],
  },
  {
    slug: 'pakistan-cod-and-delivery-times',
    title: 'Cash on Delivery (COD) Verification & Working-Day Transit Times Across Pakistan',
    readTime: '4 min read',
    categoryLink: '/shop',
    categoryLabel: 'All Collections',
    image: '/images/hero-banner.jpg',
    summary:
      'How COD confirmation calls, Rs. 4,999 free delivery, 53 supported cities, weekends, and public holidays work on Khaas.pk.',
    sections: [
      {
        heading: '1. Why Every COD Order Is Confirmed Before Dispatch',
        body: 'After you submit checkout, your order enters Pending Confirmation. Within 2 business hours our team verifies city, mobile number, and item size via phone or WhatsApp before handing the parcel to TCS Express or Leopards COD.',
      },
      {
        heading: '2. Working-Day & Public Holiday Math',
        body: 'Our delivery estimator strictly counts Monday–Friday working days and skips Saturdays, Sundays, and gazetted Pakistan public holidays (such as Dec 25, Feb 5, Mar 23, Aug 14). Standard delivery costs Rs. 250 flat or FREE when your discounted bag subtotal reaches Rs. 4,999 or more.',
      },
    ],
    relatedProductSlugs: [
      'zardozi-emerald-3-piece-festive-lawn',
      'charsadda-double-sole-peshawari-chappal',
    ],
  },
];

export interface ArtisanWorkshopProfile {
  slug: string;
  city: string;
  regionLabel: string;
  workshopName: string;
  craftFocus: string;
  image: string;
  overview: string;
  qualityNote: string;
  productIds: string[];
}

// TODO(owner): Replace or expand workshop profiles once direct workshop photography & signed partner permissions are archived.
export const ARTISAN_WORKSHOPS: ArtisanWorkshopProfile[] = [
  {
    slug: 'lahore-walled-city-atelier',
    city: 'Lahore',
    regionLabel: 'Punjab',
    workshopName: 'Walled City & Gulberg Heritage Tailors',
    craftFocus: '100-Count Swiss Lawn Embroidery, Cotton-Karandi Kurtas & Prince Waistcoats',
    image: '/images/womens-lawn.jpg',
    overview:
      'Partner stitching and zardozi workshops in Lahore produce our festive three-piece lawn suites, custom tailored sizes, tonal ban-collar kurtas, and raw-silk waistcoat sets in small controlled batches.',
    qualityNote: '3-step seam, threadwork & steam check at Lahore fulfillment hub before dispatch.',
    productIds: ['prod-1', 'prod-4', 'prod-8'],
  },
  {
    slug: 'peshawar-charsadda-cobblers',
    city: 'Peshawar',
    regionLabel: 'Khyber Pakhtunkhwa',
    workshopName: 'Charsadda & Peshawar Leather Workshops',
    craftFocus: 'Vegetable-Tanned Full-Grain Double-Sole Peshawari Chappals',
    image: '/images/peshawari-chappal.jpg',
    overview:
      'Small-batch cobblers cut cowhide uppers, hand-last cushioned heel beds, and lock vulcanized tyre soles with double-stitched welts and solid brass buckles.',
    qualityNote: 'Verified symmetry, sole stitching tension, and EU sizing check per pair.',
    productIds: ['prod-2'],
  },
  {
    slug: 'multan-kashikari-potters',
    city: 'Multan',
    regionLabel: 'South Punjab',
    workshopName: 'Hussain Agahi Kashigar Studio',
    craftFocus: 'Cobalt & Turquoise Mineral-Glazed Multani Blue Pottery',
    image: '/images/multani-pottery.jpg',
    overview:
      'Wheel-thrown quartz-clay forms hand-painted with mineral cobalt pigments and vitreous lead-free ceramic glaze fired in traditional Multan kilns.',
    qualityNote: 'Water-tightness tested and boxed in double-walled transit foam.',
    productIds: ['prod-3'],
  },
  {
    slug: 'swat-islampur-weavers',
    city: 'Swat',
    regionLabel: 'Khyber Pakhtunkhwa',
    workshopName: 'Islampur Handloom Weavers Guild',
    craftFocus: 'Pit-Loom Woven Sheep-Wool Sozni Shawls',
    image: '/images/kashmiri-shawl.jpg',
    overview:
      'Traditional Islampur pit-loom weavers spin breathable winter fleece finished with classic golden paisley border embroidery.',
    qualityNote: 'Hand-inspected weave density and hand-knotted fringe finishing.',
    productIds: ['prod-5'],
  },
  {
    slug: 'bhit-shah-khatri-ajrak',
    city: 'Hyderabad',
    regionLabel: 'Sindh',
    workshopName: 'Bhit Shah & Matiari Block-Print Collective',
    craftFocus: '14-Stage Natural Indigo & Madder Sindhi Ajrak',
    image: '/images/sindhi-ajrak.jpg',
    overview:
      'Acacia woodblock printers in Sindh execute sequential indigo, madder root, and pomegranate resist-dye stages to achieve deep double-sided patterns on combed cotton.',
    qualityNote: 'Colorfastness rinse checked prior to folding in kraft gift sleeves.',
    productIds: ['prod-9'],
  },
  {
    slug: 'karachi-hunza-chiniot-collectives',
    city: 'Karachi • Chiniot • Bahawalpur • Hunza',
    regionLabel: 'Multi-Regional Partners',
    workshopName: 'Specialty Craft, Perfumery & Northern Apiary Partners',
    craftFocus: 'Oud Attar, Tarkashi Sheesham Boxes, Bridal Khussas & Raw Sidr Honey',
    image: '/images/hunza-honey.jpg',
    overview:
      'Includes perfumery oil blending in Karachi, seasoned Sheesham brass-inlay woodwork in Chiniot, tilla footwear in Bahawalpur, and raw mountain harvest cooperatives in Hunza.',
    qualityNote: 'Leak-proof induction seals on gourmet jars and cushioned inspection for crafts.',
    productIds: ['prod-6', 'prod-7', 'prod-10', 'prod-11', 'prod-12'],
  },
];

export const STORE_FAQS: { category: string; items: { q: string; a: string }[] }[] = [
  {
    category: 'Cash on Delivery & Payments',
    items: [
      {
        q: 'What is the maximum order limit for Cash on Delivery (COD)?',
        a: 'Cash on Delivery is available across our 53 supported Pakistani cities up to Rs. 35,000 per order with zero COD surcharge.',
      },
      {
        q: 'How are COD orders confirmed before shipping?',
        a: 'Our dispatch team confirms every COD order via phone call or WhatsApp within 2 business hours before booking with TCS Express or Leopards COD.',
      },
      {
        q: 'Are USD prices billed in dollars?',
        a: 'No. USD display is a convenience conversion at 1 USD = Rs. 278 PKR. All orders are billed in Pakistani Rupees (PKR).',
      },
    ],
  },
  {
    category: 'Shipping Fees & Working-Day Dates',
    items: [
      {
        q: 'When is delivery free vs Rs. 250?',
        a: 'Orders with a post-discount subtotal of Rs. 4,999 or more qualify for FREE standard nationwide delivery. Orders under Rs. 4,999 carry a flat Rs. 250 shipping fee.',
      },
      {
        q: 'Why do delivery dates skip weekends and holidays like Dec 25?',
        a: 'Estimated delivery windows count Monday–Friday working days only and exclude Saturdays, Sundays, and gazetted Pakistan public holidays.',
      },
      {
        q: 'How can I track my order safely?',
        a: 'Visit the Track Order page and enter both your Order ID and full registered 11-digit mobile number (03XX-XXXXXXX). Customer addresses and names remain private.',
      },
    ],
  },
  {
    category: 'Sizing, Promo Codes & Exchanges',
    items: [
      {
        q: 'Why does a promo code stop applying if I buy a Bundle Set?',
        a: 'Bundles already include 12–15% automatic set savings. Promo codes (PAKISTAN10, EID20, KHAAS500) cannot stack with bundle discounts, and KHAAS500 is limited to one use per mobile number.',
      },
      {
        q: 'What is your damaged item or 7-day size exchange policy?',
        a: 'Damaged or wrong items reported within 48 hours qualify for free reverse pickup and full refund/replacement. Voluntary 7-day exchanges on unworn items carry a Rs. 250 courier fee. Unsealed attar/gourmet items are non-returnable unless damaged in transit.',
      },
    ],
  },
];
