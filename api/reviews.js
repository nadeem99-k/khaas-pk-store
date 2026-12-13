import crypto from 'node:crypto';
import { isValidPkPhone, normalizePkPhone } from '../shared/catalogData.js';
import { getInitializedDb } from './_lib/db.js';
import { getQueryParams, handleApiError, readJsonBody, sendJson } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export function createReviewsHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method === 'GET') {
      const q = getQueryParams(req);
      const productId = String(q.productId || '').trim();
      try {
        const db = await getDb();
        const { rows } = productId
          ? await db.query(
              `SELECT id, product_id, author, city, rating, comment, verified, created_at
               FROM reviews
               WHERE product_id = $1 AND status = 'approved'
               ORDER BY created_at DESC`,
              [productId]
            )
          : await db.query(
              `SELECT id, product_id, author, city, rating, comment, verified, created_at
               FROM reviews
               WHERE status = 'approved'
               ORDER BY created_at DESC`
            );

        const reviews = rows.map((r) => ({
          id: r.id,
          productId: r.product_id,
          author: r.author,
          city: r.city,
          rating: Number(r.rating),
          comment: r.comment,
          verified: Boolean(r.verified),
          date: (r.created_at instanceof Date ? r.created_at : new Date(r.created_at)).toLocaleDateString(
            'en-PK',
            { day: 'numeric', month: 'short', year: 'numeric' }
          ),
        }));
        return sendJson(res, 200, { ok: true, reviews });
      } catch (err) {
        return handleApiError(res, err);
      }
    }

    if (req.method === 'POST') {
      if (!checkRateLimit(req, res, 'reviews', 8, 60_000)) return;
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON request body.' });
      }

      const productId = String(body.productId || '').trim();
      const orderId = String(body.orderId || '').trim().toUpperCase();
      const mobileRaw = String(body.mobile || '').trim();
      const mobileNorm = normalizePkPhone(mobileRaw);
      const author = String(body.author || '').trim();
      const city = String(body.city || '').trim() || 'Pakistan';
      const rating = Number(body.rating);
      const comment = String(body.comment || '').trim();

      if (!productId || !orderId || !isValidPkPhone(mobileRaw) || !author || !comment) {
        return sendJson(res, 400, {
          error: 'Name, review comment, Order ID, and valid registered mobile (03XX-XXXXXXX) are required.',
        });
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return sendJson(res, 400, { error: 'Rating must be between 1 and 5 stars.' });
      }

      try {
        const db = await getDb();
        const { rows: matchRows } = await db.query(
          `SELECT o.order_id, o.status
           FROM orders o
           INNER JOIN order_items oi ON oi.order_id = o.order_id
           WHERE UPPER(o.order_id) = $1
             AND o.phone_norm = $2
             AND oi.product_id = $3
           LIMIT 1`,
          [orderId, mobileNorm, productId]
        );

        if (matchRows.length === 0) {
          return sendJson(res, 403, {
            error:
              'No order found matching this Order ID, mobile number, and product. Unverified submissions cannot be posted as Verified Buyer.',
          });
        }

        if (matchRows[0].status !== 'delivered') {
          return sendJson(res, 403, {
            error:
              'Verified Buyer reviews unlock once your order is marked Delivered. Current status is not delivered yet.',
          });
        }

        const { rows: existing } = await db.query(
          `SELECT id FROM reviews WHERE product_id = $1 AND order_id = $2 LIMIT 1`,
          [productId, matchRows[0].order_id]
        );
        if (existing.length > 0) {
          return sendJson(res, 409, {
            error: 'A review for this product from this Order ID has already been submitted.',
          });
        }

        const reviewId = `rev-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
        await db.query(
          `INSERT INTO reviews (
            id, product_id, order_id, customer_mobile_norm, author, city, rating, comment, verified, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE, 'pending')`,
          [reviewId, productId, matchRows[0].order_id, mobileNorm, author, city, rating, comment]
        );

        return sendJson(res, 201, {
          ok: true,
          reviewId,
          status: 'pending',
          message:
            'Thank you! Your Verified Buyer review has entered our moderation queue and will publish after staff approval.',
        });
      } catch (err) {
        return handleApiError(res, err);
      }
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  };
}

export default createReviewsHandler();
