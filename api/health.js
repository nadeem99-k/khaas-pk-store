import { getInitializedDb, isDatabaseConfigured } from './_lib/db.js';
import { isAdminAuthConfigured } from './_lib/auth.js';
import { sendJson } from './_lib/http.js';

export function createHealthHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    const dbConfigured = isDatabaseConfigured();
    const adminAuthConfigured = isAdminAuthConfigured();
    let dbConnected = false;

    if (dbConfigured) {
      try {
        const db = await getDb();
        await db.query('SELECT 1');
        dbConnected = true;
      } catch {
        dbConnected = false;
      }
    }

    return sendJson(res, 200, {
      ok: true,
      dbConfigured,
      dbConnected,
      adminAuthConfigured,
      service: 'khaas-pk-api',
      timestamp: new Date().toISOString(),
    });
  };
}

export default createHealthHandler();
