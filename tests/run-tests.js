const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createAppServer } = require('../scripts/local-server');
const { verifyCredentials } = require('../lib/auth');

function extractCookie(setCookieHeaders) {
  if (!Array.isArray(setCookieHeaders)) return '';
  return setCookieHeaders.map((c) => c.split(';')[0]).join('; ');
}

async function request(baseUrl, pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json
  }
  return {
    status: res.status,
    headers: res.headers,
    text,
    json
  };
}

async function run() {
  const dataFile = path.join(__dirname, '..', '.data', 'applications.json');
  const hadDataFile = fs.existsSync(dataFile);
  const backupData = hadDataFile ? fs.readFileSync(dataFile, 'utf8') : null;

  if (hadDataFile) fs.unlinkSync(dataFile);

  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Public page must have zero admin / Rahul More leaks and include language switcher
    const homeRes = await request(baseUrl, '/');
    assert.strictEqual(homeRes.status, 200);
    assert(!/Rahul More/i.test(homeRes.text), 'Main page must not contain admin name');
    assert(!/Admin/i.test(homeRes.text), 'Main page must not mention Admin');
    assert(!/unit-console-84wsm/i.test(homeRes.text), 'Main page must not link to portal URL');
    assert(homeRes.text.includes('data-lang-btn="mr"'));
    assert(homeRes.text.includes('data-lang-btn="hi"'));
    assert(homeRes.text.includes('data-lang-btn="en"'));

    const appJsRes = await request(baseUrl, '/app.js');
    assert.strictEqual(appJsRes.status, 200);
    assert(!/admin/i.test(appJsRes.text), 'Main app.js must not reference admin');
    assert(!/unit-console-84wsm/i.test(appJsRes.text), 'Main app.js must not reference portal');

    // 2. Old /admin route must NOT exist (404), and custom security route must serve portal
    const oldAdminRes = await request(baseUrl, '/admin');
    assert.strictEqual(oldAdminRes.status, 404, '/admin should return 404');

    const portalPageRes = await request(baseUrl, '/unit-console-84wsm');
    assert.strictEqual(portalPageRes.status, 200);
    assert(portalPageRes.text.includes('पोर्टल लॉगिन'), 'Portal page should show login gate');
    assert(portalPageRes.text.includes('data-lang-btn="en"'), 'Portal should include language switcher');
    assert.strictEqual(portalPageRes.headers.get('x-robots-tag'), 'noindex, nofollow');

    // 3. Unauthenticated admin API must reject
    const unauthApps = await request(baseUrl, '/api/admin/applications');
    assert.strictEqual(unauthApps.status, 401);

    const sessBefore = await request(baseUrl, '/api/admin/session');
    assert.strictEqual(sessBefore.status, 200);
    assert.strictEqual(sessBefore.json.authenticated, false);

    // 4. Verify scrypt default fallback works without env overrides too
    const savedEnvUser = process.env.ADMIN_USERNAME;
    const savedEnvPass = process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
    assert.strictEqual(verifyCredentials('adm_138fc9', 'xrPUtPF8cZK@DF'), true);
    assert.strictEqual(verifyCredentials('adm_138fc9', 'wrongpass'), false);
    if (savedEnvUser !== undefined) process.env.ADMIN_USERNAME = savedEnvUser;
    if (savedEnvPass !== undefined) process.env.ADMIN_PASSWORD = savedEnvPass;

    // 5. Wrong login fails
    const badLogin = await request(baseUrl, '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'adm_138fc9', password: 'wrong' })
    });
    assert.strictEqual(badLogin.status, 401);

    // 6. Valid login succeeds and sets HttpOnly cookie
    const goodLogin = await request(baseUrl, '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'adm_138fc9', password: 'xrPUtPF8cZK@DF' })
    });
    assert.strictEqual(goodLogin.status, 200);
    assert.strictEqual(goodLogin.json.ok, true);
    const setCookies = goodLogin.headers.getSetCookie
      ? goodLogin.headers.getSetCookie()
      : [goodLogin.headers.get('set-cookie')].filter(Boolean);
    assert(setCookies.some((c) => /HttpOnly/i.test(c)), 'Session cookie must be HttpOnly');
    const cookieHeader = extractCookie(setCookies);

    // 7. Session check succeeds with cookie
    const sessAfter = await request(baseUrl, '/api/admin/session', {
      headers: { Cookie: cookieHeader }
    });
    assert.strictEqual(sessAfter.json.authenticated, true);
    assert.strictEqual(sessAfter.json.username, 'adm_138fc9');

    // 8. Public registration validation & persistence
    const invalidSubmit = await request(baseUrl, '/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', phone: '123', consent: false })
    });
    assert.strictEqual(invalidSubmit.status, 400);

    const validSubmit = await request(baseUrl, '/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'संदीप कांबळे',
        phone: '9876543210',
        agegroup: '१८ वर्षे किंवा अधिक',
        place: 'वाशिम',
        interest: 'स्वयंसेवक',
        training: 'नाही',
        note: 'समाजसेवेची आवड आहे.',
        consent: true
      })
    });
    assert.strictEqual(validSubmit.status, 201);
    assert.strictEqual(validSubmit.json.ok, true);
    const createdId = validSubmit.json.application.id;
    assert(createdId > 0);

    // 9. Admin reads saved record
    const listRes = await request(baseUrl, '/api/admin/applications', {
      headers: { Cookie: cookieHeader }
    });
    assert.strictEqual(listRes.status, 200);
    assert.strictEqual(listRes.json.applications.length, 1);
    assert.strictEqual(listRes.json.applications[0].name, 'संदीप कांबळे');

    // 10. Admin updates status and fields
    const patchRes = await request(baseUrl, '/api/admin/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ id: createdId, status: 'मंजूर', place: 'रिसोड, वाशिम' })
    });
    assert.strictEqual(patchRes.status, 200);
    assert.strictEqual(patchRes.json.application.status, 'मंजूर');
    assert.strictEqual(patchRes.json.application.place, 'रिसोड, वाशिम');

    // 11. Admin deletes record
    const delRes = await request(baseUrl, '/api/admin/applications', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ id: createdId })
    });
    assert.strictEqual(delRes.status, 200);

    const listAfterDel = await request(baseUrl, '/api/admin/applications', {
      headers: { Cookie: cookieHeader }
    });
    assert.strictEqual(listAfterDel.json.applications.length, 0);

    // 12. Logout invalidates session cookie on client
    const logoutRes = await request(baseUrl, '/api/admin/logout', {
      method: 'POST',
      headers: { Cookie: cookieHeader }
    });
    assert.strictEqual(logoutRes.status, 200);
    const logoutCookies = logoutRes.headers.getSetCookie
      ? logoutRes.headers.getSetCookie()
      : [logoutRes.headers.get('set-cookie')].filter(Boolean);
    assert(logoutCookies.some((c) => /Max-Age=0/i.test(c)), 'Logout should clear cookie');

    // 13. Verify all data-i18n keys exist in mr, hi, and en
    const i18nCode = fs.readFileSync(path.join(__dirname, '..', 'public', 'i18n.js'), 'utf8');
    const ctx = {
      window: {},
      document: { documentElement: {}, querySelectorAll: () => [] },
      localStorage: { getItem: () => null, setItem: () => {} }
    };
    vm.runInNewContext(i18nCode, ctx);
    const re = /data-i18n(?:-placeholder)?="([^"]+)"/g;
    for (const file of ['public/index.html', 'public/unit-console-84wsm.html']) {
      const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
      for (const match of html.matchAll(re)) {
        const key = match[1];
        for (const lang of ['mr', 'hi', 'en']) {
          ctx.window.WsmI18n.setLang(lang);
          assert.notStrictEqual(
            ctx.window.WsmI18n.t(key),
            key,
            `Missing i18n key ${key} for ${lang} in ${file}`
          );
        }
      }
    }

    console.log('ALL TESTS PASSED (13/13 checks)');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (hadDataFile && backupData !== null) {
      fs.mkdirSync(path.dirname(dataFile), { recursive: true });
      fs.writeFileSync(dataFile, backupData, 'utf8');
    } else if (fs.existsSync(dataFile)) {
      fs.unlinkSync(dataFile);
    }
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
