const { loadDotEnvOnce, sendJson, methodNotAllowed, readJsonBody } = require('../../lib/http');
const {
  verifyCredentials,
  signSessionToken,
  buildSessionCookie,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts
} = require('../../lib/auth');

module.exports = async function handler(req, res) {
  loadDotEnvOnce();

  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  const limit = checkRateLimit(req);
  if (!limit.allowed) {
    return sendJson(
      res,
      429,
      {
        ok: false,
        error: `Too many failed login attempts. Try again in ${limit.retryAfterSec} seconds.`
      },
      { 'Cache-Control': 'no-store' }
    );
  }

  try {
    const body = await readJsonBody(req);
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      return sendJson(
        res,
        400,
        { ok: false, error: 'Username आणि Password दोन्ही आवश्यक आहेत.' },
        { 'Cache-Control': 'no-store' }
      );
    }

    if (!verifyCredentials(username, password)) {
      recordFailedAttempt(limit.ip);
      return sendJson(
        res,
        401,
        { ok: false, error: 'चुकीचा Username किंवा Password.' },
        { 'Cache-Control': 'no-store' }
      );
    }

    clearFailedAttempts(limit.ip);
    const token = signSessionToken(username);
    return sendJson(
      res,
      200,
      { ok: true, username },
      {
        'Set-Cookie': buildSessionCookie(req, token),
        'Cache-Control': 'no-store'
      }
    );
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      return sendJson(res, 400, { ok: false, error: 'Invalid JSON request.' });
    }
    console.error('POST /api/admin/login error:', err);
    return sendJson(res, 500, { ok: false, error: 'Login error occurred.' });
  }
};
