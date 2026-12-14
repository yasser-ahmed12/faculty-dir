// Module 1 — Admin Authentication (FR-1.1 – FR-1.3)
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');

test('Module 1: Admin Authentication', async t => {
  const app = await startServer();
  t.after(app.close);

  await t.test('TC-01 admin logs in with a valid username and password', async () => {
    const r = await app.login();
    assert.equal(r.status, 302);
    assert.equal(r.location, '/admin/faculty');
  });

  await t.test('TC-02 wrong password is rejected', async () => {
    app.clearCookie();
    const r = await app.login('admin', 'wrong-password');
    assert.equal(r.status, 401);
    assert.match(r.text, /Invalid username or password/);
  });

  await t.test('TC-03 admin pages are blocked without login', async () => {
    app.clearCookie();
    for (const p of ['/admin/faculty', '/admin/faculty/new', '/admin/universities', '/admin/courses']) {
      const r = await app.request(p);
      assert.equal(r.status, 302);
      assert.match(r.location, /\/admin\/login/);
    }
  });

  await t.test('TC-04 logout ends the session', async () => {
    await app.login();
    await app.request('/admin/logout', { method: 'POST' });
    const r = await app.request('/admin/faculty');
    assert.match(r.location, /\/admin\/login/);
  });
});
