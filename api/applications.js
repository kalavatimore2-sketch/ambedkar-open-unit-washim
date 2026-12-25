const { loadDotEnvOnce, sendJson, methodNotAllowed, readJsonBody } = require('../lib/http');
const {
  createApplication,
  DatabaseNotConfiguredError,
  ValidationError
} = require('../lib/db');

module.exports = async function handler(req, res) {
  loadDotEnvOnce();

  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  try {
    const body = await readJsonBody(req);
    const created = await createApplication(body);
    return sendJson(res, 201, {
      ok: true,
      application: {
        id: created.id,
        name: created.name,
        status: created.status,
        createdAt: created.createdAt
      }
    });
  } catch (err) {
    if (err instanceof ValidationError) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
    if (err instanceof DatabaseNotConfiguredError) {
      return sendJson(res, 503, { ok: false, error: err.message });
    }
    if (err.message === 'INVALID_JSON') {
      return sendJson(res, 400, { ok: false, error: 'अवैध JSON डेटा.' });
    }
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, error: 'माहिती आकार मर्यादेपेक्षा जास्त आहे.' });
    }
    console.error('POST /api/applications error:', err);
    return sendJson(res, 500, {
      ok: false,
      error: 'अर्ज साठवताना तांत्रिक अडचण आली. कृपया पुन्हा प्रयत्न करा.'
    });
  }
};
