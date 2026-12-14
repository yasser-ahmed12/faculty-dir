// Module 5 — Refine / Search By (FR-5.1 – FR-5.3)
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');

const cards = html => (html.match(/data-testid="faculty-card"/g) || []).length;

test('Module 5: Search', async t => {
  const app = await startServer();
  t.after(app.close);
  const search = qs => app.request('/faculty?' + qs).then(r => r.text);

  await t.test('TC-18 search by Name', async () => {
    const html = await search('filter=name&q=salma');
    assert.equal(cards(html), 1);
    assert.match(html, /Dr\. Salma Mostafa/);
  });

  await t.test('TC-19 search by Department', async () => {
    assert.equal(cards(await search('filter=department&q=Software%20Engineering')), 2);
  });

  await t.test('TC-20 search by Courses Taught', async () => {
    assert.equal(cards(await search('filter=course&q=CS201')), 1);
  });

  await t.test('TC-21 search by Area of Expertise', async () => {
    assert.match(await search('filter=expertise&q=Computer%20Vision'), /Dr\. Tarek Mansour/);
  });

  await t.test('TC-22 search by Professional Interest', async () => {
    const html = await search('filter=interest&q=Arabic');
    assert.equal(cards(html), 1);
    assert.match(html, /Dr\. Karim Abdelaziz/);
  });

  await t.test('TC-23 combine university, department and keyword', async () => {
    const html = await search('university=1&department=1&filter=expertise&q=Networks');
    assert.equal(cards(html), 1);
    assert.match(html, /Dr\. Mariam El-Sayed/);
  });

  await t.test('TC-24 "No faculty found" message', async () => {
    assert.match(await search('filter=name&q=zzzzzz'), /No faculty found/);
  });
});
