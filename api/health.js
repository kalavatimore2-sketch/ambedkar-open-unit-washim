const { loadDotEnvOnce, sendJson, methodNotAllowed } = require('../lib/http');
const { getStorageInfo } = require('../lib/db');

module.exports = async function handler(req, res) {
  loadDotEnvOnce();
  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  const storage = getStorageInfo();
  return sendJson(res, 200, {
    ok: true,
    storage: storage.driver,
    persistent: storage.persistent
  });
};
