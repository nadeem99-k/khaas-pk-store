import { buildSessionCookieHeader } from '../_lib/auth.js';
import { sendJson } from '../_lib/http.js';

export function createAdminLogoutHandler() {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    return sendJson(
      res,
      200,
      { ok: true, authenticated: false },
      { 'Set-Cookie': buildSessionCookieHeader('', true) }
    );
  };
}

export default createAdminLogoutHandler();
