import { getInitializedDb } from './_lib/db.js';
import { handleApiError, readJsonBody, sendJson } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export function createNewsletterHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    if (!checkRateLimit(req, res, 'newsletter', 10, 60_000)) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }

    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }

    try {
      const db = await getDb();
      await db.query(
        `INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING`,
        [email]
      );
      return sendJson(res, 201, {
        ok: true,
        message: 'Email saved to our newsletter list.',
      });
    } catch (err) {
      return handleApiError(res, err);
    }
  };
}

export default createNewsletterHandler();
