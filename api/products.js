import { CATALOG_PRODUCTS } from '../shared/catalogData.js';
import { getInitializedDb } from './_lib/db.js';
import { handleApiError, sendJson } from './_lib/http.js';

export function createProductsHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    try {
      const db = await getDb();
      const { rows: prodRows } = await db.query(
        'SELECT id, stock, sold_count, size_stock FROM products'
      );
      const { rows: revRows } = await db.query(
        `SELECT product_id,
                COUNT(*)::int AS review_count,
                COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS avg_rating
         FROM reviews
         WHERE status = 'approved'
         GROUP BY product_id`
      );

      const stockById = new Map(prodRows.map((r) => [r.id, r]));
      const revById = new Map(revRows.map((r) => [r.product_id, r]));

      const products = CATALOG_PRODUCTS.map((p) => {
        const dbStock = stockById.get(p.id);
        const dbRev = revById.get(p.id);
        return {
          ...p,
          stock: dbStock ? Number(dbStock.stock) : p.stock,
          soldCount: dbStock ? Number(dbStock.sold_count) : 0,
          sizeStock:
            dbStock && dbStock.size_stock && typeof dbStock.size_stock === 'object'
              ? dbStock.size_stock
              : p.sizeStock,
          reviewCount: dbRev ? Number(dbRev.review_count) : 0,
          rating: dbRev && Number(dbRev.review_count) > 0 ? Number(dbRev.avg_rating) : 0,
        };
      });

      return sendJson(res, 200, { ok: true, products });
    } catch (err) {
      return handleApiError(res, err);
    }
  };
}

export default createProductsHandler();
