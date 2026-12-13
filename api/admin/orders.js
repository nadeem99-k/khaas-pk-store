import { requireAdminSession } from '../_lib/auth.js';
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TO_STEP,
  getInitializedDb,
  mapOrderRowToApi,
} from '../_lib/db.js';
import { getQueryParams, handleApiError, readJsonBody, sendJson } from '../_lib/http.js';

const RESTORED_STATUSES = new Set(['cancelled', 'returned']);
const ALLOWED_PAYMENT_STATUSES = new Set([
  'cod_pending_confirmation',
  'pending_verification',
  'verified',
  'failed',
  'refunded',
]);

async function adjustStockForOrderItems(client, orderItems, direction /* +1 restore, -1 deduct */) {
  const uniqueIds = [...new Set(orderItems.map((i) => i.product_id))].sort();
  for (const pid of uniqueIds) {
    const { rows } = await client.query(
      'SELECT stock, sold_count, size_stock FROM products WHERE id = $1 FOR UPDATE',
      [pid]
    );
    if (rows.length === 0) continue;
    let stock = Number(rows[0].stock);
    let soldCount = Number(rows[0].sold_count || 0);
    const sizeStock = { ...(rows[0].size_stock || {}) };

    for (const item of orderItems.filter((i) => i.product_id === pid)) {
      const qty = Number(item.quantity);
      const sizeKey = item.size_key;
      if (direction > 0) {
        stock += qty;
        soldCount = Math.max(0, soldCount - qty);
        if (sizeKey && typeof sizeStock[sizeKey] === 'number') {
          sizeStock[sizeKey] += qty;
        }
      } else {
        stock = Math.max(0, stock - qty);
        soldCount += qty;
        if (sizeKey && typeof sizeStock[sizeKey] === 'number') {
          sizeStock[sizeKey] = Math.max(0, sizeStock[sizeKey] - qty);
        }
      }
    }

    await client.query(
      `UPDATE products
       SET stock = $1, sold_count = $2, size_stock = $3::jsonb, updated_at = NOW()
       WHERE id = $4`,
      [stock, soldCount, JSON.stringify(sizeStock), pid]
    );
  }
}

export function createAdminOrdersHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    const session = requireAdminSession(req, res);
    if (!session) return;

    let db;
    try {
      db = await getDb();
    } catch (err) {
      return handleApiError(res, err);
    }

    if (req.method === 'GET') {
      try {
        const { rows: orderRows } = await db.query(
          'SELECT * FROM orders ORDER BY created_at DESC LIMIT 200'
        );
        const { rows: itemRows } = await db.query(
          'SELECT * FROM order_items ORDER BY id ASC'
        );
        const itemsByOrder = new Map();
        for (const it of itemRows) {
          if (!itemsByOrder.has(it.order_id)) itemsByOrder.set(it.order_id, []);
          itemsByOrder.get(it.order_id).push(it);
        }
        const orders = orderRows.map((row) =>
          mapOrderRowToApi(row, itemsByOrder.get(row.order_id) || [])
        );
        return sendJson(res, 200, { ok: true, orders });
      } catch (err) {
        return handleApiError(res, err);
      }
    }

    if (req.method === 'PATCH') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON request body.' });
      }

      const orderId = String(body.orderId || '').trim().toUpperCase();
      if (!orderId) {
        return sendJson(res, 400, { error: 'orderId is required.' });
      }

      const nextStatus = body.status ? String(body.status).trim() : null;
      const nextPaymentStatus = body.paymentStatus ? String(body.paymentStatus).trim() : null;
      const nextCourier = body.courier !== undefined ? String(body.courier).trim() : null;
      const nextTracking =
        body.trackingNumber !== undefined ? String(body.trackingNumber).trim() : null;
      const note = body.note ? String(body.note).trim() : '';

      if (nextStatus && !Object.prototype.hasOwnProperty.call(ORDER_STATUS_TO_STEP, nextStatus)) {
        return sendJson(res, 400, { error: `Invalid order status: ${nextStatus}` });
      }
      if (nextPaymentStatus && !ALLOWED_PAYMENT_STATUSES.has(nextPaymentStatus)) {
        return sendJson(res, 400, { error: `Invalid payment status: ${nextPaymentStatus}` });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        const { rows } = await client.query(
          'SELECT * FROM orders WHERE UPPER(order_id) = $1 FOR UPDATE',
          [orderId]
        );
        if (rows.length === 0) {
          await client.query('ROLLBACK');
          return sendJson(res, 404, { error: `Order ${orderId} not found.` });
        }

        const curr = rows[0];
        const { rows: items } = await client.query(
          'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC',
          [curr.order_id]
        );

        const resolvedStatus = nextStatus || curr.status;
        const resolvedStep = ORDER_STATUS_TO_STEP[resolvedStatus];
        const resolvedPaymentStatus = nextPaymentStatus || curr.payment_status;
        const resolvedCourier = nextCourier !== null ? nextCourier : curr.courier;
        const resolvedTracking = nextTracking !== null ? nextTracking : curr.tracking_number;

        const wasRestored = RESTORED_STATUSES.has(curr.status);
        const nowRestored = RESTORED_STATUSES.has(resolvedStatus);

        if (!wasRestored && nowRestored) {
          await adjustStockForOrderItems(client, items, +1);
        } else if (wasRestored && !nowRestored) {
          await adjustStockForOrderItems(client, items, -1);
        }

        const timeline = Array.isArray(curr.timeline) ? [...curr.timeline] : [];
        if (
          resolvedStatus !== curr.status ||
          resolvedTracking !== curr.tracking_number ||
          resolvedPaymentStatus !== curr.payment_status ||
          note
        ) {
          timeline.push({
            status: resolvedStatus,
            label:
              note ||
              ORDER_STATUS_LABELS[resolvedStatus] ||
              `Status updated to ${resolvedStatus}`,
            at: new Date().toISOString(),
            ...(resolvedTracking ? { note: `Courier: ${resolvedCourier} • AWB: ${resolvedTracking}` } : {}),
          });
        }

        const { rows: updatedRows } = await client.query(
          `UPDATE orders
           SET status = $1,
               status_step = $2,
               payment_status = $3,
               courier = $4,
               tracking_number = $5,
               timeline = $6::jsonb,
               updated_at = NOW()
           WHERE order_id = $7
           RETURNING *`,
          [
            resolvedStatus,
            resolvedStep,
            resolvedPaymentStatus,
            resolvedCourier,
            resolvedTracking,
            JSON.stringify(timeline),
            curr.order_id,
          ]
        );

        await client.query('COMMIT');
        return sendJson(res, 200, {
          ok: true,
          order: mapOrderRowToApi(updatedRows[0], items),
        });
      } catch (err) {
        try {
          await client.query('ROLLBACK');
        } catch {
          // ignore
        }
        return handleApiError(res, err);
      } finally {
        client.release();
      }
    }

    if (req.method === 'DELETE') {
      const q = getQueryParams(req);
      let orderId = String(q.orderId || '').trim().toUpperCase();
      if (!orderId) {
        try {
          const body = await readJsonBody(req);
          orderId = String(body.orderId || '').trim().toUpperCase();
        } catch {
          // ignore
        }
      }
      if (!orderId) {
        return sendJson(res, 400, { error: 'orderId is required for deletion.' });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        const { rows } = await client.query(
          'SELECT * FROM orders WHERE UPPER(order_id) = $1 FOR UPDATE',
          [orderId]
        );
        if (rows.length === 0) {
          await client.query('ROLLBACK');
          return sendJson(res, 404, { error: `Order ${orderId} not found.` });
        }

        const curr = rows[0];
        const { rows: items } = await client.query(
          'SELECT * FROM order_items WHERE order_id = $1',
          [curr.order_id]
        );

        if (!RESTORED_STATUSES.has(curr.status)) {
          await adjustStockForOrderItems(client, items, +1);
        }

        await client.query('DELETE FROM orders WHERE order_id = $1', [curr.order_id]);
        await client.query('COMMIT');
        return sendJson(res, 200, {
          ok: true,
          deletedOrderId: curr.order_id,
          stockRestored: !RESTORED_STATUSES.has(curr.status),
        });
      } catch (err) {
        try {
          await client.query('ROLLBACK');
        } catch {
          // ignore
        }
        return handleApiError(res, err);
      } finally {
        client.release();
      }
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  };
}

export default createAdminOrdersHandler();
