import crypto from 'node:crypto';
import { getInitializedDb } from './_lib/db.js';
import { handleApiError, readJsonBody, sendJson } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export function createContactHandler(getDb = getInitializedDb) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    if (!checkRateLimit(req, res, 'contact', 10, 60_000)) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const message = String(body.message || '').trim().slice(0, 2000);

    if (!name || name.length < 2 || !message || message.length < 5) {
      return sendJson(res, 400, {
        error: 'Please enter your name and an inquiry message (at least 5 characters).',
      });
    }

    try {
      const db = await getDb();
      const id = `inq-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
      await db.query(
        `INSERT INTO inquiries (id, name, phone, message, status) VALUES ($1, $2, $3, $4, 'new')`,
        [id, name, phone, message]
      );
      return sendJson(res, 201, {
        ok: true,
        inquiryId: id,
        message: 'Inquiry recorded. Our concierge team will respond via WhatsApp or email.',
      });
    } catch (err) {
      return handleApiError(res, err);
    }
  };
}

export default createContactHandler();
