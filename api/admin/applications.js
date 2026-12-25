const { loadDotEnvOnce, sendJson, methodNotAllowed, readJsonBody } = require('../../lib/http');
const { requireAdmin } = require('../../lib/auth');
const {
  getStorageInfo,
  listApplications,
  updateApplication,
  deleteApplication,
  clearAllApplications,
  DatabaseNotConfiguredError,
  ValidationError
} = require('../../lib/db');

function parseQueryId(req) {
  try {
    const url = new URL(req.url, 'http://localhost');
    return url.searchParams.get('id');
  } catch {
    return null;
  }
}

module.exports = async function handler(req, res) {
  loadDotEnvOnce();

  const session = requireAdmin(req, res);
  if (!session) return;

  try {
    if (req.method === 'GET') {
      const applications = await listApplications();
      return sendJson(
        res,
        200,
        {
          ok: true,
          applications,
          storage: getStorageInfo()
        },
        { 'Cache-Control': 'no-store' }
      );
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const id = body.id ?? parseQueryId(req);
      const { id: _ignored, ...patch } = body || {};
      const updated = await updateApplication(id, patch);
      if (!updated) {
        return sendJson(
          res,
          404,
          { ok: false, error: 'अर्ज सापडला नाही.' },
          { 'Cache-Control': 'no-store' }
        );
      }
      return sendJson(
        res,
        200,
        { ok: true, application: updated },
        { 'Cache-Control': 'no-store' }
      );
    }

    if (req.method === 'DELETE') {
      const body = await readJsonBody(req).catch(() => ({}));
      if (body && body.clearAll === true) {
        if (body.confirm !== 'CLEAR_ALL') {
          return sendJson(
            res,
            400,
            { ok: false, error: 'Clear all confirmation missing.' },
            { 'Cache-Control': 'no-store' }
          );
        }
        await clearAllApplications();
        return sendJson(res, 200, { ok: true, cleared: true }, { 'Cache-Control': 'no-store' });
      }

      const id = body?.id ?? parseQueryId(req);
      const deleted = await deleteApplication(id);
      if (!deleted) {
        return sendJson(
          res,
          404,
          { ok: false, error: 'अर्ज सापडला नाही.' },
          { 'Cache-Control': 'no-store' }
        );
      }
      return sendJson(res, 200, { ok: true, deletedId: Number(id) }, { 'Cache-Control': 'no-store' });
    }

    return methodNotAllowed(res, ['GET', 'PATCH', 'DELETE']);
  } catch (err) {
    if (err instanceof ValidationError) {
      return sendJson(res, 400, { ok: false, error: err.message }, { 'Cache-Control': 'no-store' });
    }
    if (err instanceof DatabaseNotConfiguredError) {
      return sendJson(res, 503, { ok: false, error: err.message }, { 'Cache-Control': 'no-store' });
    }
    if (err.message === 'INVALID_JSON') {
      return sendJson(res, 400, { ok: false, error: 'Invalid JSON request.' });
    }
    console.error('Admin applications API error:', err);
    return sendJson(
      res,
      500,
      { ok: false, error: 'डेटाबेस प्रक्रिया पूर्ण होऊ शकली नाही.' },
      { 'Cache-Control': 'no-store' }
    );
  }
};
