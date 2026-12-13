import { Pool } from 'pg';
import { CATALOG_PRODUCTS } from '../../shared/catalogData.js';

export class DatabaseNotConfiguredError extends Error {
  constructor(message = 'PostgreSQL database is not configured (missing DATABASE_URL).') {
    super(message);
    this.name = 'DatabaseNotConfiguredError';
    this.statusCode = 503;
  }
}

let cachedPool = null;
let schemaInitialized = false;

export const ORDER_STATUS_TO_STEP = {
  pending_confirmation: 0,
  confirmed: 1,
  packed: 2,
  shipped: 3,
  dispatched: 3,
  out_for_delivery: 4,
  delivered: 5,
  cancelled: -1,
  returned: -2,
};

export const ORDER_STATUS_LABELS = {
  pending_confirmation: 'Pending Staff COD / Payment Confirmation',
  confirmed: 'Order Confirmed',
  packed: 'Packed at Artisan Hub',
  shipped: 'Dispatched via Courier',
  dispatched: 'Dispatched via Courier',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim();
}

export function isDatabaseConfigured() {
  return Boolean(getConnectionString());
}

export function getPool() {
  const conn = getConnectionString();
  if (!conn) {
    throw new DatabaseNotConfiguredError();
  }
  if (!cachedPool) {
    const isLocal = conn.includes('localhost') || conn.includes('127.0.0.1');
    cachedPool = new Pool({
      connectionString: conn,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 10000,
    });
  }
  return cachedPool;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    price_pkr INTEGER NOT NULL,
    original_price_pkr INTEGER,
    category TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    sold_count INTEGER NOT NULL DEFAULT 0,
    size_stock JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    order_id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    customer_name TEXT NOT NULL,
    phone_raw TEXT NOT NULL,
    phone_norm TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    province TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    landmark TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'cod_pending_confirmation',
    wallet_number TEXT NOT NULL DEFAULT '',
    payment_proof_ref TEXT NOT NULL DEFAULT '',
    delivery_method TEXT NOT NULL DEFAULT 'standard',
    subtotal_pkr INTEGER NOT NULL,
    bundle_discount_pkr INTEGER NOT NULL DEFAULT 0,
    promo_discount_pkr INTEGER NOT NULL DEFAULT 0,
    discount_pkr INTEGER NOT NULL DEFAULT 0,
    gift_wrap BOOLEAN NOT NULL DEFAULT FALSE,
    gift_message TEXT NOT NULL DEFAULT '',
    gift_wrap_fee_pkr INTEGER NOT NULL DEFAULT 0,
    shipping_pkr INTEGER NOT NULL,
    total_pkr INTEGER NOT NULL,
    promo_code TEXT,
    status TEXT NOT NULL DEFAULT 'pending_confirmation',
    status_step INTEGER NOT NULL DEFAULT 0,
    courier TEXT NOT NULL DEFAULT 'TCS Express Pakistan',
    tracking_number TEXT NOT NULL DEFAULT '',
    estimated_delivery_text TEXT NOT NULL DEFAULT '',
    is_test BOOLEAN NOT NULL DEFAULT FALSE,
    idempotency_key TEXT UNIQUE,
    timeline JSONB NOT NULL DEFAULT '[]'::jsonb
  )`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE`,
  `CREATE INDEX IF NOT EXISTS idx_orders_phone_norm ON orders (phone_norm)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    name TEXT NOT NULL,
    image TEXT NOT NULL,
    size_label TEXT NOT NULL,
    size_key TEXT NOT NULL,
    color TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price_pkr INTEGER NOT NULL,
    line_total_pkr INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id)`,
  `CREATE TABLE IF NOT EXISTS promo_redemptions (
    id SERIAL PRIMARY KEY,
    promo_code TEXT NOT NULL,
    customer_mobile_norm TEXT NOT NULL,
    order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (promo_code, customer_mobile_norm)
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    customer_mobile_norm TEXT NOT NULL,
    author TEXT NOT NULL,
    city TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    moderated_at TIMESTAMPTZ
  )`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_product_status ON reviews (product_id, status)`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new'
  )`,
  `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    email TEXT NOT NULL UNIQUE
  )`,
];

export async function ensureSchema(db) {
  if (schemaInitialized && !db.__forceInit) return;
  for (const stmt of SCHEMA_STATEMENTS) {
    await db.query(stmt);
  }
  for (const prod of CATALOG_PRODUCTS) {
    await db.query(
      `INSERT INTO products (id, sku, slug, name, price_pkr, original_price_pkr, category, stock, sold_count, size_stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9::jsonb)
       ON CONFLICT (id) DO NOTHING`,
      [
        prod.id,
        prod.sku,
        prod.slug,
        prod.name,
        prod.pricePKR,
        prod.originalPricePKR ?? null,
        prod.category,
        prod.stock,
        JSON.stringify(prod.sizeStock || {}),
      ]
    );
  }
  if (!db.__forceInit) {
    schemaInitialized = true;
  }
}

export async function getInitializedDb() {
  const pool = getPool();
  await ensureSchema(pool);
  return pool;
}

export function mapOrderRowToPublicTracking(row, items = []) {
  return {
    orderId: row.order_id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    city: row.city,
    province: row.province,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    deliveryMethod: row.delivery_method,
    items: items.map((it) => ({
      productId: it.product_id,
      name: it.name,
      image: it.image,
      size: it.size_label,
      sizeKey: it.size_key,
      color: it.color,
      quantity: Number(it.quantity),
      pricePKR: Number(it.unit_price_pkr),
    })),
    subtotalPKR: Number(row.subtotal_pkr),
    bundleDiscountPKR: Number(row.bundle_discount_pkr || 0),
    promoDiscountPKR: Number(row.promo_discount_pkr || 0),
    discountPKR: Number(row.discount_pkr || 0),
    giftWrap: Boolean(row.gift_wrap),
    giftWrapFeePKR: row.gift_wrap_fee_pkr ? Number(row.gift_wrap_fee_pkr) : undefined,
    shippingPKR: Number(row.shipping_pkr),
    totalPKR: Number(row.total_pkr),
    promoCode: row.promo_code || undefined,
    status: row.status,
    statusStep: Number(row.status_step),
    courier: row.courier,
    trackingNumber: row.tracking_number || '',
    estimatedDeliveryText: row.estimated_delivery_text || '',
    isTest: Boolean(row.is_test),
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
  };
}

export function mapOrderRowToApi(row, items = []) {
  return {
    orderId: row.order_id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    customerName: row.customer_name,
    phone: row.phone_raw,
    email: row.email || '',
    province: row.province,
    city: row.city,
    address: row.address,
    landmark: row.landmark || undefined,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    walletNumber: row.wallet_number || undefined,
    paymentProofNote: row.payment_proof_ref || undefined,
    deliveryMethod: row.delivery_method,
    items: items.map((it) => ({
      productId: it.product_id,
      name: it.name,
      image: it.image,
      size: it.size_label,
      sizeKey: it.size_key,
      color: it.color,
      quantity: Number(it.quantity),
      pricePKR: Number(it.unit_price_pkr),
    })),
    subtotalPKR: Number(row.subtotal_pkr),
    bundleDiscountPKR: Number(row.bundle_discount_pkr || 0),
    promoDiscountPKR: Number(row.promo_discount_pkr || 0),
    discountPKR: Number(row.discount_pkr || 0),
    giftWrap: Boolean(row.gift_wrap),
    giftMessage: row.gift_message || undefined,
    giftWrapFeePKR: row.gift_wrap_fee_pkr ? Number(row.gift_wrap_fee_pkr) : undefined,
    shippingPKR: Number(row.shipping_pkr),
    totalPKR: Number(row.total_pkr),
    promoCode: row.promo_code || undefined,
    status: row.status,
    statusStep: Number(row.status_step),
    courier: row.courier,
    trackingNumber: row.tracking_number || '',
    estimatedDeliveryText: row.estimated_delivery_text || '',
    isTest: Boolean(row.is_test),
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
  };
}
