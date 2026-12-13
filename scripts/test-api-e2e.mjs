import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import {
  CATALOG_PRODUCTS,
  addWorkingDaysPkt,
  formatUtcYmd,
} from '../shared/catalogData.js';
import { hashPasswordScrypt } from '../api/_lib/auth.js';
import { createOrdersHandler } from '../api/orders.js';
import { createTrackOrderHandler } from '../api/track-order.js';
import { createProductsHandler } from '../api/products.js';
import { createReviewsHandler } from '../api/reviews.js';
import { createAdminLoginHandler } from '../api/admin/login.js';
import { createAdminSessionHandler } from '../api/admin/session.js';
import { createAdminLogoutHandler } from '../api/admin/logout.js';
import { createAdminOrdersHandler } from '../api/admin/orders.js';
import { createAdminReviewsHandler } from '../api/admin/reviews.js';
import { createContactHandler } from '../api/contact.js';
import { createNewsletterHandler } from '../api/newsletter.js';
import { resetRateLimitsForTest } from '../api/_lib/rateLimit.js';

/**
 * Pure in-memory transactional Postgres-compatible test harness
 * exercising the exact serverless handler SQL queries, locks, and constraints.
 */
function createMemoryPgDb() {
  const state = {
    products: new Map(),
    orders: new Map(),
    orderItems: [],
    promoRedemptions: [],
    reviews: new Map(),
    inquiries: [],
    subscribers: new Set(),
    nextItemId: 1,
    nextPromoId: 1,
  };

  for (const p of CATALOG_PRODUCTS) {
    state.products.set(p.id, {
      id: p.id,
      sku: p.sku,
      slug: p.slug,
      name: p.name,
      price_pkr: p.pricePKR,
      original_price_pkr: p.originalPricePKR ?? null,
      category: p.category,
      stock: p.stock,
      sold_count: 0,
      size_stock: { ...(p.sizeStock || {}) },
    });
  }

  function cloneState(s) {
    return {
      products: new Map(
        Array.from(s.products.entries()).map(([k, v]) => [
          k,
          { ...v, size_stock: { ...v.size_stock } },
        ])
      ),
      orders: new Map(
        Array.from(s.orders.entries()).map(([k, v]) => [
          k,
          { ...v, timeline: JSON.parse(JSON.stringify(v.timeline)) },
        ])
      ),
      orderItems: s.orderItems.map((x) => ({ ...x })),
      promoRedemptions: s.promoRedemptions.map((x) => ({ ...x })),
      reviews: new Map(Array.from(s.reviews.entries()).map(([k, v]) => [k, { ...v }])),
      inquiries: s.inquiries.map((x) => ({ ...x })),
      subscribers: new Set(s.subscribers),
      nextItemId: s.nextItemId,
      nextPromoId: s.nextPromoId,
    };
  }

  async function runQuery(targetState, sql, params = []) {
    const q = sql.replace(/\s+/g, ' ').trim();

    if (q.startsWith('SELECT id, stock, sold_count, size_stock FROM products WHERE id = $1')) {
      const row = targetState.products.get(params[0]);
      return { rows: row ? [row] : [] };
    }
    if (q.startsWith('SELECT stock, sold_count, size_stock FROM products WHERE id = $1')) {
      const row = targetState.products.get(params[0]);
      return { rows: row ? [row] : [] };
    }
    if (q.startsWith('SELECT id, stock, sold_count, size_stock FROM products')) {
      return { rows: Array.from(targetState.products.values()) };
    }
    if (q.startsWith('UPDATE products SET stock = $1, sold_count = $2, size_stock = $3::jsonb')) {
      const [stock, soldCount, sizeStockJson, id] = params;
      const row = targetState.products.get(id);
      if (row) {
        row.stock = Number(stock);
        row.sold_count = Number(soldCount);
        row.size_stock = JSON.parse(sizeStockJson);
      }
      return { rows: [] };
    }
    if (q.startsWith('SELECT promo_code FROM promo_redemptions WHERE customer_mobile_norm = $1')) {
      return {
        rows: targetState.promoRedemptions
          .filter((r) => r.customer_mobile_norm === params[0])
          .map((r) => ({ promo_code: r.promo_code })),
      };
    }
    if (q.startsWith('INSERT INTO promo_redemptions')) {
      const [promoCode, mobileNorm, orderId] = params;
      const existing = targetState.promoRedemptions.find(
        (r) => r.promo_code === promoCode && r.customer_mobile_norm === mobileNorm
      );
      if (existing) {
        existing.order_id = orderId;
      } else {
        targetState.promoRedemptions.push({
          id: targetState.nextPromoId++,
          promo_code: promoCode,
          customer_mobile_norm: mobileNorm,
          order_id: orderId,
        });
      }
      return { rows: [] };
    }
    if (q.startsWith('SELECT * FROM orders WHERE idempotency_key = $1')) {
      const found = Array.from(targetState.orders.values()).find(
        (o) => o.idempotency_key === params[0]
      );
      return { rows: found ? [found] : [] };
    }
    if (q.startsWith('INSERT INTO inquiries')) {
      const [id, name, phone, message] = params;
      targetState.inquiries.push({ id, name, phone, message, status: 'new', created_at: new Date() });
      return { rows: [] };
    }
    if (q.startsWith('INSERT INTO newsletter_subscribers')) {
      targetState.subscribers.add(params[0]);
      return { rows: [] };
    }
    if (q.startsWith('INSERT INTO orders (')) {
      const [
        orderId,
        customerName,
        phoneRaw,
        phoneNorm,
        email,
        province,
        city,
        address,
        landmark,
        paymentMethod,
        paymentStatus,
        walletNumber,
        paymentProofRef,
        deliveryMethod,
        subtotalPKR,
        bundleDiscountPKR,
        promoDiscountPKR,
        discountPKR,
        giftWrap,
        giftMessage,
        giftWrapFeePKR,
        shippingPKR,
        totalPKR,
        promoCode,
        status,
        statusStep,
        courier,
        estimatedDeliveryText,
        isTest,
        idempotencyKey,
        timelineJson,
      ] = params;
      const now = new Date();
      const row = {
        order_id: orderId,
        created_at: now,
        updated_at: now,
        customer_name: customerName,
        phone_raw: phoneRaw,
        phone_norm: phoneNorm,
        email,
        province,
        city,
        address,
        landmark,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        wallet_number: walletNumber,
        payment_proof_ref: paymentProofRef,
        delivery_method: deliveryMethod,
        subtotal_pkr: subtotalPKR,
        bundle_discount_pkr: bundleDiscountPKR,
        promo_discount_pkr: promoDiscountPKR,
        discount_pkr: discountPKR,
        gift_wrap: giftWrap,
        gift_message: giftMessage,
        gift_wrap_fee_pkr: giftWrapFeePKR,
        shipping_pkr: shippingPKR,
        total_pkr: totalPKR,
        promo_code: promoCode,
        status,
        status_step: statusStep,
        courier,
        tracking_number: '',
        estimated_delivery_text: estimatedDeliveryText,
        is_test: isTest,
        idempotency_key: idempotencyKey,
        timeline: JSON.parse(timelineJson),
      };
      targetState.orders.set(orderId, row);
      return { rows: [row] };
    }
    if (q.startsWith('INSERT INTO order_items (')) {
      const [
        orderId,
        productId,
        name,
        image,
        sizeLabel,
        sizeKey,
        color,
        quantity,
        unitPricePKR,
        lineTotalPKR,
      ] = params;
      const item = {
        id: targetState.nextItemId++,
        order_id: orderId,
        product_id: productId,
        name,
        image,
        size_label: sizeLabel,
        size_key: sizeKey,
        color,
        quantity,
        unit_price_pkr: unitPricePKR,
        line_total_pkr: lineTotalPKR,
      };
      targetState.orderItems.push(item);
      return { rows: [item] };
    }
    if (q.startsWith('SELECT * FROM orders WHERE UPPER(order_id) = $1 AND phone_norm = $2')) {
      const found = Array.from(targetState.orders.values()).find(
        (o) => o.order_id.toUpperCase() === params[0] && o.phone_norm === params[1]
      );
      return { rows: found ? [found] : [] };
    }
    if (q.startsWith('SELECT * FROM orders WHERE UPPER(order_id) = $1')) {
      const found = Array.from(targetState.orders.values()).find(
        (o) => o.order_id.toUpperCase() === params[0]
      );
      return { rows: found ? [found] : [] };
    }
    if (q.startsWith('SELECT * FROM orders ORDER BY created_at DESC')) {
      return { rows: Array.from(targetState.orders.values()).reverse() };
    }
    if (q.startsWith('SELECT * FROM order_items WHERE order_id = $1')) {
      return { rows: targetState.orderItems.filter((i) => i.order_id === params[0]) };
    }
    if (q.startsWith('SELECT * FROM order_items ORDER BY id ASC')) {
      return { rows: targetState.orderItems };
    }
    if (q.startsWith('UPDATE orders SET status = $1')) {
      const [status, statusStep, paymentStatus, courier, trackingNumber, timelineJson, orderId] = params;
      const row = targetState.orders.get(orderId);
      if (row) {
        row.status = status;
        row.status_step = statusStep;
        row.payment_status = paymentStatus;
        row.courier = courier;
        row.tracking_number = trackingNumber;
        row.timeline = JSON.parse(timelineJson);
        row.updated_at = new Date();
      }
      return { rows: row ? [row] : [] };
    }
    if (q.startsWith('DELETE FROM orders WHERE order_id = $1')) {
      const orderId = params[0];
      targetState.orders.delete(orderId);
      targetState.orderItems = targetState.orderItems.filter((i) => i.order_id !== orderId);
      targetState.promoRedemptions = targetState.promoRedemptions.filter(
        (r) => r.order_id !== orderId
      );
      for (const [rid, rev] of targetState.reviews.entries()) {
        if (rev.order_id === orderId) targetState.reviews.delete(rid);
      }
      return { rows: [] };
    }
    if (q.includes('FROM orders o INNER JOIN order_items oi')) {
      const [orderIdUpper, mobileNorm, productId] = params;
      const ord = Array.from(targetState.orders.values()).find(
        (o) => o.order_id.toUpperCase() === orderIdUpper && o.phone_norm === mobileNorm
      );
      if (!ord) return { rows: [] };
      const hasProd = targetState.orderItems.some(
        (it) => it.order_id === ord.order_id && it.product_id === productId
      );
      return { rows: hasProd ? [{ order_id: ord.order_id, status: ord.status }] : [] };
    }
    if (q.startsWith('SELECT id FROM reviews WHERE product_id = $1 AND order_id = $2')) {
      const found = Array.from(targetState.reviews.values()).find(
        (r) => r.product_id === params[0] && r.order_id === params[1]
      );
      return { rows: found ? [{ id: found.id }] : [] };
    }
    if (q.startsWith('INSERT INTO reviews (')) {
      const [id, productId, orderId, mobileNorm, author, city, rating, comment] = params;
      const row = {
        id,
        product_id: productId,
        order_id: orderId,
        customer_mobile_norm: mobileNorm,
        author,
        city,
        rating,
        comment,
        verified: true,
        status: 'pending',
        created_at: new Date(),
        moderated_at: null,
      };
      targetState.reviews.set(id, row);
      return { rows: [row] };
    }
    if (q.startsWith('SELECT product_id, COUNT(*)::int AS review_count')) {
      const counts = new Map();
      for (const r of targetState.reviews.values()) {
        if (r.status !== 'approved') continue;
        const curr = counts.get(r.product_id) || { sum: 0, count: 0 };
        curr.sum += r.rating;
        curr.count += 1;
        counts.set(r.product_id, curr);
      }
      return {
        rows: Array.from(counts.entries()).map(([product_id, c]) => ({
          product_id,
          review_count: c.count,
          avg_rating: Number((c.sum / c.count).toFixed(1)),
        })),
      };
    }
    if (q.includes('FROM reviews WHERE product_id = $1 AND status = \'approved\'')) {
      return {
        rows: Array.from(targetState.reviews.values()).filter(
          (r) => r.product_id === params[0] && r.status === 'approved'
        ),
      };
    }
    if (q.includes('FROM reviews WHERE status = \'approved\'')) {
      return {
        rows: Array.from(targetState.reviews.values()).filter((r) => r.status === 'approved'),
      };
    }
    if (q.includes('FROM reviews ORDER BY CASE')) {
      return { rows: Array.from(targetState.reviews.values()) };
    }
    if (q.startsWith('UPDATE reviews SET status = $1')) {
      const [status, id] = params;
      const rev = targetState.reviews.get(id);
      if (!rev) return { rows: [] };
      rev.status = status;
      rev.moderated_at = new Date();
      return { rows: [rev] };
    }
    throw new Error(`Unhandled SQL in test harness: ${q}`);
  }

  let activeState = state;
  return {
    state,
    query: (sql, params) => runQuery(activeState, sql, params),
    connect: async () => {
      let txSnapshot = null;
      return {
        query: async (sql, params) => {
          const clean = sql.trim().toUpperCase();
          if (clean === 'BEGIN') {
            txSnapshot = cloneState(state);
            activeState = txSnapshot;
            return { rows: [] };
          }
          if (clean === 'COMMIT') {
            if (txSnapshot) {
              Object.assign(state, txSnapshot);
              activeState = state;
              txSnapshot = null;
            }
            return { rows: [] };
          }
          if (clean === 'ROLLBACK') {
            activeState = state;
            txSnapshot = null;
            return { rows: [] };
          }
          return runQuery(activeState, sql, params);
        },
        release: () => {
          activeState = state;
        },
      };
    },
  };
}

async function callHandler(handler, { method = 'GET', url = '/', body = undefined, headers = {} }) {
  const req = new EventEmitter();
  req.method = method;
  req.url = url;
  req.headers = headers;
  req.body = body;

  const resHeaders = {};
  let rawBody = '';
  const res = {
    statusCode: 200,
    setHeader(k, v) {
      resHeaders[k.toLowerCase()] = v;
    },
    end(chunk) {
      rawBody = chunk ? String(chunk) : '';
    },
  };
  await handler(req, res);
  return {
    status: res.statusCode,
    headers: resHeaders,
    json: rawBody ? JSON.parse(rawBody) : null,
  };
}

// Configure test admin credentials purely in memory (never in client code)
const TEST_ADMIN_PASSWORD = 'KhaasTestStaff!2026';
process.env.ADMIN_USERNAME = 'admin';
process.env.ADMIN_PASSWORD_HASH = hashPasswordScrypt(TEST_ADMIN_PASSWORD);
process.env.ADMIN_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

const memDb = createMemoryPgDb();
const getDb = async () => memDb;

const ordersHandler = createOrdersHandler(getDb);
const trackHandler = createTrackOrderHandler(getDb);
const productsHandler = createProductsHandler(getDb);
const reviewsHandler = createReviewsHandler(getDb);
const adminLoginHandler = createAdminLoginHandler();
const adminSessionHandler = createAdminSessionHandler();
const adminLogoutHandler = createAdminLogoutHandler();
const adminOrdersHandler = createAdminOrdersHandler(getDb);
const adminReviewsHandler = createAdminReviewsHandler(getDb);
const contactHandler = createContactHandler(getDb);
const newsletterHandler = createNewsletterHandler(getDb);

async function run() {
  resetRateLimitsForTest();
  // 1. Verify holiday exclusion: Fri Dec 25, 2026 is skipped (Thu Dec 24 + 1 working day => Mon Dec 28)
  const dec24PktMs = Date.parse('2026-12-24T12:00:00+05:00');
  const nextWorkingDay = addWorkingDaysPkt(1, dec24PktMs);
  assert.equal(formatUtcYmd(nextWorkingDay), '2026-12-28', 'Dec 25 holiday & weekend must be skipped');
  console.log('✓ Holiday working-day math skips Dec 25 + Sat/Sun -> Dec 28');

  // 2. Unauthenticated admin access rejected
  const unauthRes = await callHandler(adminOrdersHandler, { method: 'GET' });
  assert.equal(unauthRes.status, 401);
  console.log('✓ Unauthenticated /api/admin/orders returns 401');

  // 3. Out-of-stock size blocked at submit
  const oosRes = await callHandler(ordersHandler, {
    method: 'POST',
    body: {
      customerName: 'Test Customer',
      phone: '03001112233',
      province: 'Punjab',
      city: 'Lahore',
      address: 'House 12, Street 4, Gulberg III',
      paymentMethod: 'cod',
      deliveryMethod: 'standard',
      isTest: true,
      items: [{ productId: 'prod-1', selectedSize: 'XL', selectedColor: 'Emerald Zari', quantity: 1 }],
    },
  });
  assert.equal(oosRes.status, 409);
  console.log('✓ Out-of-stock variant blocked server-side with 409');

  // 4. Unsupported "Other City / Town" rejected
  const badCityRes = await callHandler(ordersHandler, {
    method: 'POST',
    body: {
      customerName: 'Test Customer',
      phone: '03001112233',
      province: 'Punjab',
      city: 'Other City / Town',
      address: 'House 12, Street 4, Gulberg III',
      paymentMethod: 'cod',
      deliveryMethod: 'standard',
      isTest: true,
      items: [{ productId: 'prod-2', selectedSize: '40 (UK 6)', selectedColor: 'Saddle Tan', quantity: 1 }],
    },
  });
  assert.equal(badCityRes.status, 400);
  console.log('✓ Unverified city "Other City / Town" rejected server-side with 400');

  // 4b. Unconfigured advance payment method rejected honestly
  const badWalletRes = await callHandler(ordersHandler, {
    method: 'POST',
    body: {
      customerName: 'Test Customer',
      phone: '03001112233',
      province: 'Punjab',
      city: 'Lahore',
      address: 'House 12, Street 4, Gulberg III',
      paymentMethod: 'jazzcash',
      walletNumber: '03001112233',
      deliveryMethod: 'standard',
      isTest: true,
      items: [{ productId: 'prod-2', selectedSize: '40 (UK 6)', selectedColor: 'Saddle Tan', quantity: 1 }],
    },
  });
  assert.equal(badWalletRes.status, 400);
  console.log('✓ Unconfigured JazzCash transfer rejected server-side with 400');

  // 5. Full E2E test COD order + idempotency verification
  const stockBeforeM = memDb.state.products.get('prod-1').size_stock['M'];
  const idempKey = 'test-idemp-e2e-001';
  const createPayload = {
    customerName: 'Staging E2E Tester',
    phone: '0300-1112233',
    email: 'staging-test@khaas.pk',
    province: 'Punjab',
    city: 'Lahore',
    address: 'House 99-Test, Sector K, DHA Lahore',
    paymentMethod: 'cod',
    deliveryMethod: 'standard',
    promoCode: 'KHAAS500',
    idempotencyKey: idempKey,
    isTest: true,
    items: [
      {
        productId: 'prod-1',
        selectedSize: 'M',
        selectedColor: 'Emerald Zari',
        quantity: 1,
        unitPricePKR: 100, // tampered value ignored by server
      },
    ],
  };
  const createRes = await callHandler(ordersHandler, {
    method: 'POST',
    body: createPayload,
  });
  assert.equal(createRes.status, 201);
  const testOrder = createRes.json.order;
  assert.ok(testOrder.orderId.startsWith('KHS-TEST-'));
  assert.equal(testOrder.subtotalPKR, 10450, 'Server must compute Rs. 8,950 + Rs. 1,500 stitching');
  assert.equal(testOrder.discountPKR, 500, 'Server must apply KHAAS500 = Rs. 500');
  assert.equal(testOrder.shippingPKR, 0, 'Free shipping >= Rs. 4,999');
  assert.equal(testOrder.totalPKR, 9950);
  assert.equal(testOrder.items[0].size, 'Stitched (M)');
  assert.equal(memDb.state.products.get('prod-1').size_stock['M'], stockBeforeM - 1);

  // Duplicate submit with same idempotencyKey returns existing order without double stock decrement
  const replayRes = await callHandler(ordersHandler, {
    method: 'POST',
    body: createPayload,
  });
  assert.equal(replayRes.status, 200);
  assert.equal(replayRes.json.idempotentReplay, true);
  assert.equal(replayRes.json.order.orderId, testOrder.orderId);
  assert.equal(memDb.state.products.get('prod-1').size_stock['M'], stockBeforeM - 1);
  console.log(`✓ E2E Test COD Order + idempotent replay verified: ${testOrder.orderId}, Total Rs. ${testOrder.totalPKR}`);

  // 6. Single-use promo rejected on second order by same mobile
  const reuseRes = await callHandler(ordersHandler, {
    method: 'POST',
    body: {
      customerName: 'Staging E2E Tester',
      phone: '03001112233',
      province: 'Punjab',
      city: 'Lahore',
      address: 'House 99-Test, Sector K, DHA Lahore',
      paymentMethod: 'cod',
      deliveryMethod: 'standard',
      promoCode: 'KHAAS500',
      isTest: true,
      items: [{ productId: 'prod-4', selectedSize: 'M (40)', selectedColor: 'Warm Ivory', quantity: 1 }],
    },
  });
  assert.equal(reuseRes.status, 409);
  console.log('✓ Single-use KHAAS500 blocked on second attempt with 409');

  // 7. Track-order PII guard: wrong mobile fails, exact mobile succeeds
  const badTrack = await callHandler(trackHandler, {
    method: 'GET',
    url: `/api/track-order?orderId=${testOrder.orderId}&mobile=03009998877`,
  });
  assert.equal(badTrack.status, 404);
  const goodTrack = await callHandler(trackHandler, {
    method: 'GET',
    url: `/api/track-order?orderId=${testOrder.orderId}&mobile=03001112233`,
  });
  assert.equal(goodTrack.status, 200);
  assert.equal(goodTrack.json.order.orderId, testOrder.orderId);
  assert.equal(goodTrack.json.order.customerName, undefined, 'Tracking must never expose full name');
  assert.equal(goodTrack.json.order.address, undefined, 'Tracking must never expose street address');
  assert.equal(goodTrack.json.order.phone, undefined, 'Tracking must never expose phone');
  console.log('✓ Track-order enforces Order ID + full mobile and masks customer PII');

  // 8. Review rejected before order is marked delivered
  const earlyReview = await callHandler(reviewsHandler, {
    method: 'POST',
    body: {
      productId: 'prod-1',
      orderId: testOrder.orderId,
      mobile: '03001112233',
      author: 'Staging Tester',
      city: 'Lahore',
      rating: 5,
      comment: 'Should fail before delivery',
    },
  });
  assert.equal(earlyReview.status, 403);
  console.log('✓ Review rejected with 403 while order is not delivered');

  // 9. Admin login sets HttpOnly cookie, updates status to delivered + tracking ID
  const loginRes = await callHandler(adminLoginHandler, {
    method: 'POST',
    body: { username: 'admin', password: TEST_ADMIN_PASSWORD },
  });
  assert.equal(loginRes.status, 200);
  const cookieHeader = loginRes.headers['set-cookie'].split(';')[0];
  const sessRes = await callHandler(adminSessionHandler, {
    method: 'GET',
    headers: { cookie: cookieHeader },
  });
  assert.equal(sessRes.json.authenticated, true);

  const patchRes = await callHandler(adminOrdersHandler, {
    method: 'PATCH',
    headers: { cookie: cookieHeader },
    body: {
      orderId: testOrder.orderId,
      status: 'delivered',
      courier: 'TCS Express',
      trackingNumber: 'TCS-TEST-998877',
    },
  });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.json.order.trackingNumber, 'TCS-TEST-998877');

  const trackedAfter = await callHandler(trackHandler, {
    method: 'GET',
    url: `/api/track-order?orderId=${testOrder.orderId}&mobile=03001112233`,
  });
  assert.equal(trackedAfter.json.order.status, 'delivered');
  assert.equal(trackedAfter.json.order.trackingNumber, 'TCS-TEST-998877');
  console.log('✓ Admin auth + status update + tracking ID sync verified in track-order');

  // 10. Verified review submission enters pending queue, invisible until approved
  const revSub = await callHandler(reviewsHandler, {
    method: 'POST',
    body: {
      productId: 'prod-1',
      orderId: testOrder.orderId,
      mobile: '03001112233',
      author: 'Staging Tester',
      city: 'Lahore',
      rating: 5,
      comment: 'Test stitched quality',
    },
  });
  assert.equal(revSub.status, 201);
  assert.equal(revSub.json.status, 'pending');

  const pubBefore = await callHandler(reviewsHandler, {
    method: 'GET',
    url: '/api/reviews?productId=prod-1',
  });
  assert.equal(pubBefore.json.reviews.length, 0, 'Pending review must not publish before staff approval');

  const approveRes = await callHandler(adminReviewsHandler, {
    method: 'PATCH',
    headers: { cookie: cookieHeader },
    body: { reviewId: revSub.json.reviewId, status: 'approved' },
  });
  assert.equal(approveRes.status, 200);

  const pubAfter = await callHandler(productsHandler, { method: 'GET' });
  const lawnAfter = pubAfter.json.products.find((p) => p.id === 'prod-1');
  assert.equal(lawnAfter.reviewCount, 1);
  console.log('✓ Review moderation queue verified: pending hidden -> approved visible');

  // 11. Delete test order & confirm stock restored
  const delRes = await callHandler(adminOrdersHandler, {
    method: 'DELETE',
    url: `/api/admin/orders?orderId=${testOrder.orderId}`,
    headers: { cookie: cookieHeader },
  });
  assert.equal(delRes.status, 200);
  assert.equal(delRes.json.stockRestored, true);
  assert.equal(memDb.state.products.get('prod-1').size_stock['M'], stockBeforeM);

  const logoutRes = await callHandler(adminLogoutHandler, { method: 'POST' });
  assert.equal(logoutRes.status, 200);
  console.log(`✓ Test order ${testOrder.orderId} deleted & stock restored to ${stockBeforeM}`);

  // 12. Contact inquiry & newsletter persistence
  const contactRes = await callHandler(contactHandler, {
    method: 'POST',
    body: { name: 'Tester', phone: '03001112233', message: 'Testing persisted contact message' },
  });
  assert.equal(contactRes.status, 201);
  const nlRes = await callHandler(newsletterHandler, {
    method: 'POST',
    body: { email: 'test-user@khaas.pk' },
  });
  assert.equal(nlRes.status, 201);
  console.log('✓ Contact inquiry and newsletter subscription persisted in DB');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
