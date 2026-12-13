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

    if (!dbConfigured) {
      console.error('[Khaas.pk Health] Missing required PostgreSQL connection string in environment.');
    }
    if (!adminAuthConfigured) {
      console.error('[Khaas.pk Health] Missing required server admin authentication credentials in environment.');
    }

    if (dbConfigured) {
      try {
        const db = await getDb();
        await db.query('SELECT 1');
        dbConnected = true;
      } catch (err) {
        console.error('[Khaas.pk Health] Database connection check failed:', err?.message || err);
        dbConnected = false;
      }
    }

    const healthy = dbConnected && adminAuthConfigured;
    return sendJson(res, healthy ? 200 : 503, {
      ok: healthy,
      dbConnected,
      adminAuthConfigured,
      service: 'khaas-pk-api',
      timestamp: new Date().toISOString(),
    });
  };
}

export default createHealthHandler();
