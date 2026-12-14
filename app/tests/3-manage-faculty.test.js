// Module 3 — Manage Faculty: view, update, delete (FR-3.1 – FR-3.4)
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');

test('Module 3: Manage Faculty', async t => {
  const app = await startServer();
  t.after(app.close);
  await app.login();

  await t.test('TC-11 admin views all faculty records', async () => {
    const r = await app.request('/admin/faculty');
    assert.equal(r.status, 200);
    assert.match(r.text, /22 records/);
  });

  await t.test('TC-12 admin updates a faculty member', async () => {
    const r = await app.request('/admin/faculty/1', { method: 'POST', form: { name: 'Prof. Hesham Abdelrahman', email: 'hesham.abdelrahman@fcis.bsu.edu.eg', designation: 'Professor', departmentId: '1', areaOfExpertise: 'Quantum Algorithms', courseIds: '1' } });
    assert.equal(r.status, 302);
    assert.match((await app.request('/admin/faculty/1/edit')).text, /Quantum Algorithms/);
  });

  await t.test('TC-13 delete asks for confirmation, then removes the record', async () => {
    assert.match((await app.request('/admin/faculty')).text, /onsubmit="return confirm\(/);
    const r = await app.request('/admin/faculty/2/delete', { method: 'POST' });
    assert.equal(r.status, 302);
    assert.equal((await app.request('/faculty/2')).status, 404);
  });

  await t.test('TC-14 changes appear in the public directory immediately', async () => {
    assert.match((await app.request('/faculty/1')).text, /Quantum Algorithms/);
  });
});
