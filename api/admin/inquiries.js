import { requireAdminSession } from '../_lib/auth.js';
import { getInitializedDb } from '../_lib/db.js';
import { handleApiError, sendJson } from '../_lib/http.js';

export function createAdminInquiriesHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    const session = requireAdminSession(req, res);
    if (!session) return;

    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }

    try {
      const db = await getDb();
      const { rows: inquiries } = await db.query(
        'SELECT id, created_at, name, phone, message, status FROM inquiries ORDER BY created_at DESC LIMIT 100'
      );
      const { rows: subscribers } = await db.query(
        'SELECT id, created_at, email FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 200'
      );
      return sendJson(res, 200, { ok: true, inquiries, subscribers });
    } catch (err) {
      return handleApiError(res, err);
    }
  };
}

export default createAdminInquiriesHandler();
