import crypto from 'node:crypto';
import {
  COD_MAX_LIMIT_PKR,
  SUPPORTED_PAYMENT_METHODS,
  calculateOrderPricing,
  isValidPkPhone,
  isVerifiedCity,
  normalizePkPhone,
} from '../shared/catalogData.js';
import {
  ORDER_STATUS_TO_STEP,
  getInitializedDb,
  mapOrderRowToApi,
} from './_lib/db.js';
import { handleApiError, readJsonBody, sendJson } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

function generateOrderId(isTest) {
  const pktNow = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const ymd = pktNow.toISOString().slice(0, 10).replace(/-/g, '');
  const hex = crypto.randomBytes(2).toString('hex').toUpperCase();
  return isTest ? `KHS-TEST-${ymd}-${hex}` : `KHS-${ymd}-${hex}`;
}

export function createOrdersHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    if (!checkRateLimit(req, res, 'orders', 15, 60_000)) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }

    const customerName = String(body.customerName || '').trim();
    const phoneRaw = String(body.phone || '').trim();
    const phoneNorm = normalizePkPhone(phoneRaw);
    const email = String(body.email || '').trim();
    const province = String(body.province || '').trim();
    const city = String(body.city || '').trim();
    const address = String(body.address || '').trim();
    const landmark = String(body.landmark || '').trim();
    const paymentMethod = String(body.paymentMethod || 'cod').trim().toLowerCase();
    const walletNumber = String(body.walletNumber || '').trim();
    const paymentProofRef = String(body.paymentProofRef || '').trim();
    const deliveryMethod = String(body.deliveryMethod || 'standard').trim().toLowerCase();
    const promoCode = String(body.promoCode || '').trim().toUpperCase();
    const giftWrap = Boolean(body.giftWrap);
    const giftMessage = giftWrap ? String(body.giftMessage || '').trim().slice(0, 200) : '';
    const isTest = Boolean(body.isTest);
    const idempotencyKey =
      String(body.idempotencyKey || req.headers?.['idempotency-key'] || '')
        .trim()
        .slice(0, 128) || null;
    const lines = Array.isArray(body.items) ? body.items : [];

    if (!customerName || customerName.length < 2) {
      return sendJson(res, 400, { error: 'Full name is required.' });
    }
    if (!isValidPkPhone(phoneRaw)) {
      return sendJson(res, 400, {
        error: 'Enter a valid Pakistani mobile number (03XX-XXXXXXX).',
      });
    }
    if (!isVerifiedCity(province, city)) {
      return sendJson(res, 400, {
        error: 'Please select a valid province and verified courier city.',
      });
    }
    if (!address || address.length < 8) {
      return sendJson(res, 400, {
        error: 'Please provide a complete house/street address.',
      });
    }
    if (!SUPPORTED_PAYMENT_METHODS.includes(paymentMethod)) {
      return sendJson(res, 400, {
        error: 'Selected payment method is not supported.',
      });
    }
    const accountTitle = (
      process.env.MANUAL_ACCOUNT_TITLE ||
      process.env.VITE_MANUAL_ACCOUNT_TITLE ||
      ''
    ).trim();
    if (
      paymentMethod === 'jazzcash' &&
      !(accountTitle && (process.env.MANUAL_JAZZCASH_NUMBER || process.env.VITE_MANUAL_JAZZCASH_NUMBER))
    ) {
      return sendJson(res, 400, {
        error: 'JazzCash transfer is currently unavailable. Please select Cash on Delivery.',
      });
    }
    if (
      paymentMethod === 'easypaisa' &&
      !(accountTitle && (process.env.MANUAL_EASYPAISA_NUMBER || process.env.VITE_MANUAL_EASYPAISA_NUMBER))
    ) {
      return sendJson(res, 400, {
        error: 'Easypaisa transfer is currently unavailable. Please select Cash on Delivery.',
      });
    }
    if (
      paymentMethod === 'bank' &&
      !(accountTitle && (process.env.MANUAL_BANK_IBAN || process.env.VITE_MANUAL_BANK_IBAN))
    ) {
      return sendJson(res, 400, {
        error: 'Bank IBFT transfer is currently unavailable. Please select Cash on Delivery.',
      });
    }
    if (deliveryMethod !== 'standard' && deliveryMethod !== 'express') {
      return sendJson(res, 400, { error: 'Invalid delivery method.' });
    }
    if (
      (paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') &&
      !isValidPkPhone(walletNumber)
    ) {
      return sendJson(res, 400, {
        error: 'Please enter a valid 11-digit sender mobile wallet number (03XX-XXXXXXX).',
      });
    }

    let db;
    try {
      db = await getDb();
    } catch (err) {
      return handleApiError(res, err);
    }

    const client = await db.connect();
    try {
      if (idempotencyKey) {
        const { rows: existingOrderRows } = await client.query(
          'SELECT * FROM orders WHERE idempotency_key = $1 LIMIT 1',
          [idempotencyKey]
        );
        if (existingOrderRows.length > 0) {
          const { rows: existingItems } = await client.query(
            'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC',
            [existingOrderRows[0].order_id]
          );
          return sendJson(res, 200, {
            ok: true,
            idempotentReplay: true,
            order: mapOrderRowToApi(existingOrderRows[0], existingItems),
          });
        }
      }

      await client.query('BEGIN');

      const { rows: redeemedRows } = await client.query(
        'SELECT promo_code FROM promo_redemptions WHERE customer_mobile_norm = $1',
        [phoneNorm]
      );
      const alreadyRedeemedPromos = redeemedRows.map((r) => r.promo_code);

      const pricing = calculateOrderPricing({
        lines,
        promoCode,
        alreadyRedeemedPromos,
        giftWrap,
        deliveryMethod,
        city,
      });

      if (!pricing.ok) {
        await client.query('ROLLBACK');
        return sendJson(res, pricing.statusCode || 400, { error: pricing.error });
      }

      if (paymentMethod === 'cod' && pricing.totalPKR > COD_MAX_LIMIT_PKR) {
        await client.query('ROLLBACK');
        return sendJson(res, 400, {
          error: `Cash on Delivery is limited to Rs. ${COD_MAX_LIMIT_PKR.toLocaleString('en-PK')}. Please select JazzCash, Easypaisa, or Raast IBFT.`,
        });
      }

      // Lock product rows & validate + decrement per-variant stock atomically
      // Aggregate requested qty per (productId, selectedSize)
      const variantReqs = new Map();
      for (const item of pricing.items) {
        const k = `${item.productId}::${item.selectedSize}`;
        const prev = variantReqs.get(k) || {
          productId: item.productId,
          name: item.name,
          size: item.selectedSize,
          qty: 0,
        };
        prev.qty += item.quantity;
        variantReqs.set(k, prev);
      }

      const uniqueProdIds = [...new Set(pricing.items.map((i) => i.productId))].sort();
      const lockedProducts = new Map();

      for (const pid of uniqueProdIds) {
        const { rows } = await client.query(
          'SELECT id, stock, sold_count, size_stock FROM products WHERE id = $1 FOR UPDATE',
          [pid]
        );
        if (rows.length === 0) {
          await client.query('ROLLBACK');
          return sendJson(res, 400, { error: `Product ${pid} not found.` });
        }
        lockedProducts.set(pid, {
          stock: Number(rows[0].stock),
          soldCount: Number(rows[0].sold_count || 0),
          sizeStock: { ...(rows[0].size_stock || {}) },
        });
      }

      for (const reqItem of variantReqs.values()) {
        const state = lockedProducts.get(reqItem.productId);
        const availSize =
          typeof state.sizeStock[reqItem.size] === 'number'
            ? Number(state.sizeStock[reqItem.size])
            : state.stock;

        if (availSize < reqItem.qty || state.stock < reqItem.qty) {
          await client.query('ROLLBACK');
          return sendJson(res, 409, {
            error: `Insufficient stock for ${reqItem.name} (${reqItem.size}). Only ${Math.max(
              0,
              Math.min(availSize, state.stock)
            )} left in stock.`,
          });
        }

        if (typeof state.sizeStock[reqItem.size] === 'number') {
          state.sizeStock[reqItem.size] = availSize - reqItem.qty;
        }
        state.stock -= reqItem.qty;
        state.soldCount += reqItem.qty;
      }

      for (const [pid, state] of lockedProducts.entries()) {
        await client.query(
          `UPDATE products
           SET stock = $1, sold_count = $2, size_stock = $3::jsonb, updated_at = NOW()
           WHERE id = $4`,
          [state.stock, state.soldCount, JSON.stringify(state.sizeStock), pid]
        );
      }

      const orderId = generateOrderId(isTest);
      const courier =
        deliveryMethod === 'express'
          ? 'TCS Express'
          : city === 'Peshawar' || city === 'Karachi'
          ? 'Leopards Courier COD'
          : 'TCS Express Pakistan';
      const initialStatus = 'pending_confirmation';
      const statusStep = ORDER_STATUS_TO_STEP[initialStatus];
      const paymentStatus =
        paymentMethod === 'cod' ? 'cod_pending_confirmation' : 'pending_verification';
      const nowIso = new Date().toISOString();
      const timeline = [
        {
          status: initialStatus,
          label:
            paymentMethod === 'cod'
              ? 'Order placed — pending COD call/WhatsApp confirmation before dispatch'
              : 'Order placed — awaiting advance payment proof verification before dispatch',
          at: nowIso,
        },
      ];

      const { rows: insertedOrders } = await client.query(
        `INSERT INTO orders (
          order_id, created_at, updated_at,
          customer_name, phone_raw, phone_norm, email,
          province, city, address, landmark,
          payment_method, payment_status, wallet_number, payment_proof_ref,
          delivery_method,
          subtotal_pkr, bundle_discount_pkr, promo_discount_pkr, discount_pkr,
          gift_wrap, gift_message, gift_wrap_fee_pkr,
          shipping_pkr, total_pkr, promo_code,
          status, status_step, courier, tracking_number, estimated_delivery_text,
          is_test, idempotency_key, timeline
        ) VALUES (
          $1, NOW(), NOW(),
          $2, $3, $4, $5,
          $6, $7, $8, $9,
          $10, $11, $12, $13,
          $14,
          $15, $16, $17, $18,
          $19, $20, $21,
          $22, $23, $24,
          $25, $26, $27, '', $28,
          $29, $30, $31::jsonb
        ) RETURNING *`,
        [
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
          pricing.subtotalPKR,
          pricing.bundleDiscountPKR,
          pricing.promoDiscountPKR,
          pricing.discountPKR,
          giftWrap,
          giftMessage,
          pricing.giftWrapFeePKR,
          pricing.shippingPKR,
          pricing.totalPKR,
          pricing.promoCode,
          initialStatus,
          statusStep,
          courier,
          pricing.estimatedDeliveryText,
          isTest,
          idempotencyKey,
          JSON.stringify(timeline),
        ]
      );

      const insertedItems = [];
      for (const item of pricing.items) {
        const { rows: itemRows } = await client.query(
          `INSERT INTO order_items (
            order_id, product_id, name, image, size_label, size_key, color, quantity, unit_price_pkr, line_total_pkr
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
          [
            orderId,
            item.productId,
            item.name,
            item.image,
            item.sizeLabel,
            item.selectedSize,
            item.selectedColor,
            item.quantity,
            item.unitPricePKR,
            item.lineTotalPKR,
          ]
        );
        insertedItems.push(itemRows[0]);
      }

      if (pricing.promoCode && pricing.promoDiscountPKR > 0) {
        // Record redemption; single-use constraint prevents concurrent replay
        await client.query(
          `INSERT INTO promo_redemptions (promo_code, customer_mobile_norm, order_id)
           VALUES ($1, $2, $3)
           ON CONFLICT (promo_code, customer_mobile_norm) DO UPDATE SET order_id = EXCLUDED.order_id`,
          [pricing.promoCode, phoneNorm, orderId]
        );
      }

      await client.query('COMMIT');

      const order = mapOrderRowToApi(insertedOrders[0], insertedItems);
      return sendJson(res, 201, {
        ok: true,
        order,
        updatedStocks: Object.fromEntries(lockedProducts.entries()),
      });
    } catch (err) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // ignore rollback failure
      }
      if (err && err.code === '23505') {
        return sendJson(res, 409, {
          error: 'Promo code has already been redeemed for this mobile number.',
        });
      }
      return handleApiError(res, err);
    } finally {
      client.release();
    }
  };
}

export default createOrdersHandler();
