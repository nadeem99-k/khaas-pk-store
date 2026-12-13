import { isValidPkPhone, normalizePkPhone } from '../shared/catalogData.js';
import { getInitializedDb, mapOrderRowToPublicTracking } from './_lib/db.js';
import { getQueryParams, handleApiError, sendJson } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export function createTrackOrderHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    if (!checkRateLimit(req, res, 'track-order', 20, 60_000)) return;

    const q = getQueryParams(req);
    const orderId = String(q.orderId || '').trim().toUpperCase();
    const mobileRaw = String(q.mobile || '').trim();
    const mobileNorm = normalizePkPhone(mobileRaw);

    if (!orderId || !isValidPkPhone(mobileRaw)) {
      return sendJson(res, 400, {
        error: 'Both Order ID and full registered mobile number (03XX-XXXXXXX) are required.',
      });
    }

    try {
      const db = await getDb();
      const { rows } = await db.query(
        'SELECT * FROM orders WHERE UPPER(order_id) = $1 AND phone_norm = $2 LIMIT 1',
        [orderId, mobileNorm]
      );

      if (rows.length === 0) {
        return sendJson(res, 404, {
          error: 'No matching order found for those credentials.',
        });
      }

      const { rows: itemRows } = await db.query(
        'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC',
        [rows[0].order_id]
      );

      // Never return customerName, phone, email, or street address in public tracking response
      return sendJson(res, 200, {
        ok: true,
        order: mapOrderRowToPublicTracking(rows[0], itemRows),
      });
    } catch (err) {
      return handleApiError(res, err);
    }
  };
}

export default createTrackOrderHandler();
