const crypto = require('crypto');
const { sendJson, getClientIp } = require('./http');

const COOKIE_NAME = 'wsm_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

// Randomly generated initial admin credentials (override via Vercel Env Vars: ADMIN_USERNAME, ADMIN_PASSWORD)
const DEFAULT_USERNAME = 'adm_138fc9';
const DEFAULT_PASSWORD_HASH =
  'wsm_unit_salt_9f3a:fc975d97a4c318f2a5740aef4cbaf4aa3f30aeaa88e607b7cb5dcd45fa7f42d8772fbbabc230e0be70b5b0bce190ba45de73f870e893c45cfeb76756b681c1b9';

// Per-instance login attempt throttling
const loginAttempts = new Map();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 10 * 60 * 1000;

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

function safeEqualText(a, b) {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function getConfiguredUsername() {
  return (process.env.ADMIN_USERNAME || DEFAULT_USERNAME).trim();
}

function getSigningSecret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim()) {
    return process.env.AUTH_SECRET.trim();
  }
  const seed = `${DEFAULT_PASSWORD_HASH}:${process.env.VERCEL_PROJECT_ID || 'washim-open-unit-local'}`;
  return crypto.scryptSync(seed, 'wsm_session_key_salt', 32).toString('hex');
}

function verifyPassword(candidate) {
  const input = String(candidate || '');
  if (!input) return false;

  const envPassword = process.env.ADMIN_PASSWORD;
  if (envPassword && envPassword.length > 0) {
    return safeEqualText(input, envPassword);
  }

  const [salt, storedHex] = DEFAULT_PASSWORD_HASH.split(':');
  const candidateBuf = crypto.scryptSync(input, salt, 64);
  const storedBuf = Buffer.from(storedHex, 'hex');
  if (candidateBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, storedBuf);
}

function verifyCredentials(username, password) {
  const expectedUser = getConfiguredUsername();
  const userOk = safeEqualText(String(username || '').trim(), expectedUser);
  const passOk = verifyPassword(password);
  return userOk && passOk;
}

function signSessionToken(username) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    u: username,
    iat: now,
    exp: now + SESSION_TTL_SECONDS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  if (!safeEqualText(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.u !== 'string' || typeof payload.exp !== 'number') {
      return null;
    }
    if (payload.exp <= now) return null;
    if (!safeEqualText(payload.u, getConfiguredUsername())) return null;
    return { username: payload.u, exp: payload.exp };
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function isHttpsRequest(req) {
  return process.env.VERCEL === '1' || req.headers['x-forwarded-proto'] === 'https';
}

function buildSessionCookie(req, token, maxAgeSeconds = SESSION_TTL_SECONDS) {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (isHttpsRequest(req)) {
    attrs.push('Secure');
  }
  return attrs.join('; ');
}

function buildClearSessionCookie(req) {
  return buildSessionCookie(req, '', 0);
}

function getAuthenticatedAdmin(req) {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  return verifySessionToken(token);
}

function requireAdmin(req, res) {
  const session = getAuthenticatedAdmin(req);
  if (!session) {
    sendJson(
      res,
      401,
      { ok: false, error: 'Unauthorized. Please sign in as admin.' },
      { 'Cache-Control': 'no-store' }
    );
    return null;
  }
  return session;
}

function checkRateLimit(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry) return { allowed: true, ip };

  if (now - entry.firstAt > WINDOW_MS) {
    loginAttempts.delete(ip);
    return { allowed: true, ip };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((WINDOW_MS - (now - entry.firstAt)) / 1000);
    return { allowed: false, retryAfterSec, ip };
  }

  return { allowed: true, ip };
}

function recordFailedAttempt(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip) {
  loginAttempts.delete(ip);
}

module.exports = {
  COOKIE_NAME,
  verifyCredentials,
  signSessionToken,
  buildSessionCookie,
  buildClearSessionCookie,
  getAuthenticatedAdmin,
  requireAdmin,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts
};
