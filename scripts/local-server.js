/**
 * Local Development HTTP Server (not used on Vercel production).
 * Kept in scripts/ so Vercel does not treat it as a root backend entrypoint.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { loadDotEnvOnce, sendJson } = require('../lib/http');

const ROOT_DIR = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PORTAL_ROUTE = '/unit-console-84wsm';

const API_ROUTES = {
  '/api/health': require('../api/health'),
  '/api/applications': require('../api/applications'),
  '/api/admin/login': require('../api/admin/login'),
  '/api/admin/logout': require('../api/admin/logout'),
  '/api/admin/session': require('../api/admin/session'),
  '/api/admin/applications': require('../api/admin/applications')
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function serveStaticFile(res, filePath, isPortalPage) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    if (isPortalPage) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'no-store');
    }
    res.end(content);
  });
}

function createAppServer() {
  loadDotEnvOnce();

  return http.createServer(async (req, res) => {
    const parsed = new URL(req.url || '/', 'http://localhost');
    const pathname = parsed.pathname;

    if (pathname.startsWith('/api/')) {
      const apiHandler = API_ROUTES[pathname];
      if (!apiHandler) {
        return sendJson(res, 404, { ok: false, error: 'API route not found.' });
      }
      return apiHandler(req, res);
    }

    let relativePath = pathname;
    if (relativePath === '/' || relativePath === '') {
      relativePath = '/index.html';
    } else if (relativePath === PORTAL_ROUTE || relativePath === `${PORTAL_ROUTE}/`) {
      relativePath = '/unit-console-84wsm.html';
    } else if (!path.extname(relativePath)) {
      const htmlCandidate = `${relativePath}.html`;
      if (fs.existsSync(path.join(PUBLIC_DIR, htmlCandidate))) {
        relativePath = htmlCandidate;
      }
    }

    const resolved = path.resolve(PUBLIC_DIR, '.' + relativePath);
    if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    const isPortalPage = relativePath.startsWith(PORTAL_ROUTE);
    serveStaticFile(res, resolved, isPortalPage);
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    console.log(`Dr. B. R. Ambedkar Open Unit, Washim running at http://localhost:${port}`);
    console.log(`Public Page : http://localhost:${port}/`);
    console.log(`Unit Portal : http://localhost:${port}${PORTAL_ROUTE}`);
  });
}

module.exports = { createAppServer };
