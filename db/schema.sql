-- Khaas.pk PostgreSQL Production Schema
-- Run all at once in Neon / Supabase SQL Editor, or automatically on cold start by api/_lib/db.js.

BEGIN;

CREATE TABLE IF NOT EXISTS products (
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
);

CREATE TABLE IF NOT EXISTS orders (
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
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'jazzcash', 'easypaisa', 'bank')),
  payment_status TEXT NOT NULL DEFAULT 'cod_pending_confirmation',
  wallet_number TEXT NOT NULL DEFAULT '',
  payment_proof_ref TEXT NOT NULL DEFAULT '',
  delivery_method TEXT NOT NULL DEFAULT 'standard' CHECK (delivery_method IN ('standard', 'express')),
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
  status TEXT NOT NULL DEFAULT 'pending_confirmation'
    CHECK (status IN (
      'pending_confirmation',
      'confirmed',
      'packed',
      'shipped',
      'dispatched',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'returned'
    )),
  status_step INTEGER NOT NULL DEFAULT 0,
  courier TEXT NOT NULL DEFAULT 'TCS Express Pakistan',
  tracking_number TEXT NOT NULL DEFAULT '',
  estimated_delivery_text TEXT NOT NULL DEFAULT '',
  is_test BOOLEAN NOT NULL DEFAULT FALSE,
  idempotency_key TEXT UNIQUE,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS idx_orders_phone_norm ON orders (phone_norm);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  name TEXT NOT NULL,
  image TEXT NOT NULL,
  size_label TEXT NOT NULL,
  size_key TEXT NOT NULL,
  color TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_pkr INTEGER NOT NULL,
  line_total_pkr INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);

CREATE TABLE IF NOT EXISTS promo_redemptions (
  id SERIAL PRIMARY KEY,
  promo_code TEXT NOT NULL,
  customer_mobile_norm TEXT NOT NULL,
  order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (promo_code, customer_mobile_norm)
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  customer_mobile_norm TEXT NOT NULL,
  author TEXT NOT NULL,
  city TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  moderated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_status ON reviews (product_id, status);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email TEXT NOT NULL UNIQUE
);

COMMIT;
