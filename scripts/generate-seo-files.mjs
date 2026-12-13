import fs from 'node:fs';
import zlib from 'node:zlib';
import { BUNDLE_OFFERS, CATALOG_PRODUCTS } from '../shared/catalogData.js';

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://khaas.pk';
const SITE_URL = rawSiteUrl.replace(/\/+$/, '');
const LASTMOD = new Date().toISOString().slice(0, 10);

const CATEGORY_PATHS = [
  '/shop',
  '/shop/fashion',
  '/shop/footwear',
  '/shop/craft',
  '/shop/shawls',
  '/shop/gourmet',
];

const ARTISAN_SLUGS = [
  'lahore-walled-city-atelier',
  'peshawar-charsadda-cobblers',
  'multan-kashikari-potters',
  'swat-islampur-weavers',
  'bhit-shah-khatri-ajrak',
  'karachi-hunza-chiniot-collectives',
];

const GUIDE_SLUGS = [
  'peshawari-chappal-sizing-and-care',
  'embroidered-lawn-care',
  'multani-blue-pottery-care',
  'swati-shawl-and-sindhi-ajrak-care',
  'oud-attar-perfume-oil-guide',
  'pakistan-cod-and-delivery-times',
];

// Exclude utility / private pages (/track-order, /cart, /checkout, /wishlist, /admin)
const STATIC_URLS = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  ...CATEGORY_PATHS.map((path, i) => ({
    path,
    changefreq: i === 0 ? 'daily' : 'weekly',
    priority: i === 0 ? '0.95' : '0.85',
  })),
  { path: '/bundles', changefreq: 'weekly', priority: '0.85' },
  ...BUNDLE_OFFERS.map((b) => ({
    path: `/bundles/${b.id}`,
    changefreq: 'weekly',
    priority: '0.8',
  })),
  { path: '/artisans', changefreq: 'monthly', priority: '0.8' },
  ...ARTISAN_SLUGS.map((s) => ({
    path: `/artisans/${s}`,
    changefreq: 'monthly',
    priority: '0.75',
  })),
  { path: '/guides', changefreq: 'weekly', priority: '0.8' },
  ...GUIDE_SLUGS.map((s) => ({
    path: `/guides/${s}`,
    changefreq: 'monthly',
    priority: '0.75',
  })),
  { path: '/faq', changefreq: 'monthly', priority: '0.75' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/shipping-returns', changefreq: 'monthly', priority: '0.7' },
  { path: '/refund-policy', changefreq: 'monthly', priority: '0.65' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.5' },
  { path: '/terms', changefreq: 'monthly', priority: '0.5' },
  { path: '/contact', changefreq: 'monthly', priority: '0.65' },
  ...CATALOG_PRODUCTS.map((p) => ({
    path: `/product/${p.slug}`,
    changefreq: 'weekly',
    priority: '0.9',
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${STATIC_URLS.map(
  (u) => `  <url>
    <loc>${SITE_URL}${u.path}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
).join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /cart
Disallow: /checkout
Disallow: /wishlist
Disallow: /track-order
Disallow: /*?*

Sitemap: ${SITE_URL}/sitemap.xml
`;

// Minimal deterministic RGBA PNG generator for crisp 32x32 favicon.ico & 180x180 apple-touch-icon.png
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function buildBrandPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const r = size / 2;
  const corner = size * 0.24;
  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter 0
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      // Rounded square badge in emerald #0B5D3B with inner gold frame #F4C465
      const dx = Math.max(0, Math.abs(x + 0.5 - r) - (r - corner));
      const dy = Math.max(0, Math.abs(y + 0.5 - r) - (r - corner));
      const inside = dx * dx + dy * dy <= corner * corner;
      if (!inside) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
        continue;
      }
      const distCenter = Math.hypot(x + 0.5 - r, y + 0.5 - r);
      const isGoldMark = distCenter <= size * 0.22 && distCenter >= size * 0.1;
      if (isGoldMark) {
        raw[px] = 0xf4;
        raw[px + 1] = 0xc4;
        raw[px + 2] = 0x65;
        raw[px + 3] = 0xff;
      } else {
        raw[px] = 0x0b;
        raw[px + 1] = 0x5d;
        raw[px + 2] = 0x3b;
        raw[px + 3] = 0xff;
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildIcoFromPng(pngBuf, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(1, 4); // 1 image
  const entry = Buffer.alloc(16);
  entry[0] = size === 256 ? 0 : size;
  entry[1] = size === 256 ? 0 : size;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, pngBuf]);
}

fs.writeFileSync('public/sitemap.xml', sitemapXml, 'utf8');
fs.writeFileSync('public/robots.txt', robotsTxt, 'utf8');

const png32 = buildBrandPng(32);
const png180 = buildBrandPng(180);
fs.writeFileSync('public/favicon.ico', buildIcoFromPng(png32, 32));
fs.writeFileSync('public/apple-touch-icon.png', png180);

console.log(`Generated sitemap.xml (${STATIC_URLS.length} URLs), robots.txt, favicon.ico, apple-touch-icon.png for ${SITE_URL}`);
