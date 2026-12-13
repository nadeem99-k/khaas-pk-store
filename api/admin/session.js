import { isAdminAuthConfigured, verifyAdminSession } from '../_lib/auth.js';
import { sendJson } from '../_lib/http.js';

export function createAdminSessionHandler() {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }
    const authConfigured = isAdminAuthConfigured();
    if (!authConfigured) {
      return sendJson(res, 200, {
        authenticated: false,
        authConfigured: false,
      });
    }
    const session = verifyAdminSession(req);
    return sendJson(res, 200, {
      authenticated: Boolean(session),
      username: session ? session.username : undefined,
      authConfigured: true,
    });
  };
}

export default createAdminSessionHandler();
