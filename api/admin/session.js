const { loadDotEnvOnce, sendJson, methodNotAllowed } = require('../../lib/http');
const { getAuthenticatedAdmin } = require('../../lib/auth');
const { getStorageInfo } = require('../../lib/db');

module.exports = async function handler(req, res) {
  loadDotEnvOnce();

  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  const session = getAuthenticatedAdmin(req);
  if (!session) {
    return sendJson(
      res,
      200,
      { ok: true, authenticated: false },
      { 'Cache-Control': 'no-store' }
    );
  }

  return sendJson(
    res,
    200,
    {
      ok: true,
      authenticated: true,
      username: session.username,
      storage: getStorageInfo()
    },
    { 'Cache-Control': 'no-store' }
  );
};
