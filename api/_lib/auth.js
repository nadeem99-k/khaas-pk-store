import crypto from 'node:crypto';
import { sendJson } from './http.js';

const COOKIE_NAME = 'khaas_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export function getAdminConfig() {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const sessionSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
  const configured = Boolean(passwordHash && sessionSecret && sessionSecret.length >= 16);
  return { username, passwordHash, sessionSecret, configured };
}

export function isAdminAuthConfigured() {
  return getAdminConfig().configured;
}

export function hashPasswordScrypt(password, saltHex = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), 64).toString('hex');
  return `scrypt$${saltHex}$${derived}`;
}

export function verifyPasswordHash(password, storedHash) {
  if (!password || !storedHash) return false;
  const parts = String(storedHash).split('$');
  try {
    if (parts[0] === 'scrypt' && parts.length === 3) {
      const salt = Buffer.from(parts[1], 'hex');
      const expected = Buffer.from(parts[2], 'hex');
      const actual = crypto.scryptSync(String(password), salt, expected.length);
      return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    }
    if (parts[0] === 'pbkdf2' && parts.length === 4) {
      const iterations = Number(parts[1]);
      const salt = Buffer.from(parts[2], 'hex');
      const expected = Buffer.from(parts[3], 'hex');
      if (!Number.isInteger(iterations) || iterations < 10000) return false;
      const actual = crypto.pbkdf2Sync(String(password), salt, iterations, expected.length, 'sha256');
      return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    }
  } catch {
    return false;
  }
  return false;
}

function signPayload(b64Payload, secret) {
  return crypto.createHmac('sha256', secret).update(b64Payload).digest('base64url');
}

export function createAdminSessionToken(username, secret) {
  const payload = {
    sub: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const b64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(b64, secret);
  return `${b64}.${sig}`;
}

export function parseCookies(cookieHeader) {
  const map = {};
  const raw = String(cookieHeader || '');
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = decodeURIComponent(v);
  }
  return map;
}

export function verifyAdminSession(req) {
  const { configured, sessionSecret } = getAdminConfig();
  if (!configured) return null;

  const cookies = parseCookies(req.headers?.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) return null;

  const [b64, sig] = token.split('.');
  if (!b64 || !sig) return null;

  const expectedSig = signPayload(b64, sessionSecret);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!payload?.sub || !payload?.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return { username: payload.sub, exp: payload.exp };
  } catch {
    return null;
  }
}

export function buildSessionCookieHeader(token, clear = false) {
  const secureFlag = process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : '';
  if (clear) {
    return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
  }
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function requireAdminSession(req, res) {
  if (!isAdminAuthConfigured()) {
    console.error('[Khaas.pk Auth] Missing ADMIN_PASSWORD_HASH or ADMIN_SESSION_SECRET in server env.');
    sendJson(res, 503, {
      error: 'Store administration is currently unavailable.',
      code: 'ADMIN_AUTH_NOT_CONFIGURED',
    });
    return null;
  }
  const session = verifyAdminSession(req);
  if (!session) {
    sendJson(res, 401, {
      error: 'Authentication required.',
      code: 'UNAUTHORIZED',
    });
    return null;
  }
  return session;
}
