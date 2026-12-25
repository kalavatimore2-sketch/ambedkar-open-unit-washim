const { loadDotEnvOnce, sendJson, methodNotAllowed } = require('../../lib/http');
const { buildClearSessionCookie } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  loadDotEnvOnce();

  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  return sendJson(
    res,
    200,
    { ok: true },
    {
      'Set-Cookie': buildClearSessionCookie(req),
      'Cache-Control': 'no-store'
    }
  );
};
