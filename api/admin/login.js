import crypto from 'node:crypto';
import {
  buildSessionCookieHeader,
  createAdminSessionToken,
  getAdminConfig,
  verifyPasswordHash,
} from '../_lib/auth.js';
import { readJsonBody, sendJson } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';

export function createAdminLoginHandler() {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    if (!checkRateLimit(req, res, 'admin-login', 10, 15 * 60_000)) return;

    const cfg = getAdminConfig();
    if (!cfg.configured) {
      console.error('[Khaas.pk Auth] Missing ADMIN_PASSWORD_HASH or ADMIN_SESSION_SECRET in server env.');
      return sendJson(res, 503, {
        error: 'Store administration is currently unavailable.',
      });
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }

    const usernameInput = String(body.username || '').trim();
    const passwordInput = String(body.password || '');

    const userBuf = Buffer.from(usernameInput, 'utf8');
    const expUserBuf = Buffer.from(cfg.username, 'utf8');
    const usernameMatches =
      userBuf.length === expUserBuf.length && crypto.timingSafeEqual(userBuf, expUserBuf);
    const passwordMatches = verifyPasswordHash(passwordInput, cfg.passwordHash);

    if (!usernameMatches || !passwordMatches) {
      return sendJson(res, 401, { error: 'Invalid staff username or password.' });
    }

    const token = createAdminSessionToken(cfg.username, cfg.sessionSecret);
    return sendJson(
      res,
      200,
      { ok: true, authenticated: true, username: cfg.username },
      { 'Set-Cookie': buildSessionCookieHeader(token, false) }
    );
  };
}

export default createAdminLoginHandler();
