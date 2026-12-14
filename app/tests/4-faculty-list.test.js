// Module 4 — Faculty List and Module 6 — Faculty Profile (FR-4.1 – FR-4.3)
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');

const cards = html => (html.match(/data-testid="faculty-card"/g) || []).length;

test('Module 4 & 6: Faculty List and Profile', async t => {
  const app = await startServer();
  t.after(app.close);

  await t.test('TC-15 directory opens without login', async () => {
    assert.equal((await app.request('/')).status, 200);
    assert.equal((await app.request('/faculty')).status, 200);
  });

  await t.test('TC-16 selecting a university shows only its faculty', async () => {
    const r = await app.request('/faculty?university=2');
    assert.equal(cards(r.text), 6);
    assert.doesNotMatch(r.text, /Beni-Suef University<\/div>/);
  });

  await t.test('TC-17 faculty profile shows all details', async () => {
    const r = await app.request('/faculty/6');
    for (const s of ['Dr. Salma Mostafa', 'Artificial Intelligence', 'Area of expertise', 'Professional interest', 'Courses taught']) assert.match(r.text, new RegExp(s));
  });
});
