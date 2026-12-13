import { requireAdminSession } from '../_lib/auth.js';
import { getInitializedDb } from '../_lib/db.js';
import { handleApiError, readJsonBody, sendJson } from '../_lib/http.js';

export function createAdminReviewsHandler(getDb = getInitializedDb) {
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
        const { rows } = await db.query(
          `SELECT id, product_id, order_id, author, city, rating, comment, verified, status, created_at, moderated_at
           FROM reviews
           ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC
           LIMIT 200`
        );
        const reviews = rows.map((r) => ({
          id: r.id,
          productId: r.product_id,
          orderId: r.order_id,
          author: r.author,
          city: r.city,
          rating: Number(r.rating),
          comment: r.comment,
          verified: Boolean(r.verified),
          status: r.status,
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

    if (req.method === 'PATCH') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON request body.' });
      }

      const reviewId = String(body.reviewId || '').trim();
      const status = String(body.status || '').trim();
      if (!reviewId || (status !== 'approved' && status !== 'rejected')) {
        return sendJson(res, 400, {
          error: 'reviewId and valid status ("approved" | "rejected") are required.',
        });
      }

      try {
        const { rows } = await db.query(
          `UPDATE reviews
           SET status = $1, moderated_at = NOW()
           WHERE id = $2
           RETURNING id, product_id, order_id, author, city, rating, comment, verified, status`,
          [status, reviewId]
        );
        if (rows.length === 0) {
          return sendJson(res, 404, { error: 'Review not found.' });
        }
        return sendJson(res, 200, { ok: true, review: rows[0] });
      } catch (err) {
        return handleApiError(res, err);
      }
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  };
}

export default createAdminReviewsHandler();
