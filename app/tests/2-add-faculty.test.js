// Module 2 — Add Faculty, Universities, Departments & Courses (FR-2.1 – FR-2.3)
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');

const valid = { name: 'Dr. Test Person', email: 'test.person@uni.edu.eg', designation: 'Lecturer', departmentId: '1', areaOfExpertise: 'Quantum Computing', professionalInterest: 'Quantum error correction', courseIds: '1' };

test('Module 2: Add Faculty', async t => {
  const app = await startServer();
  t.after(app.close);
  await app.login();

  await t.test('TC-05 admin adds a university', async () => {
    const r = await app.request('/admin/universities', { method: 'POST', form: { name: 'Minia University', location: 'Minia, Egypt' } });
    assert.equal(r.status, 302);
    assert.match((await app.request('/admin/universities')).text, /Minia University/);
  });

  await t.test('TC-06 admin adds a department', async () => {
    const r = await app.request('/admin/departments', { method: 'POST', form: { universityId: '1', name: 'Bioinformatics' } });
    assert.equal(r.status, 302);
    assert.match((await app.request('/admin/universities')).text, /Bioinformatics/);
  });

  await t.test('TC-07 admin adds a course', async () => {
    const r = await app.request('/admin/courses', { method: 'POST', form: { courseCode: 'DS501', courseName: 'Big Data Analytics', creditHours: '3' } });
    assert.equal(r.status, 302);
    assert.match((await app.request('/admin/courses')).text, /DS501/);
  });

  await t.test('TC-08 admin registers a new faculty member', async () => {
    const r = await app.request('/admin/faculty', { method: 'POST', form: valid });
    assert.equal(r.status, 302);
    assert.match((await app.request('/admin/faculty')).text, /Dr\. Test Person/);
  });

  await t.test('TC-09 empty required fields are rejected', async () => {
    const r = await app.request('/admin/faculty', { method: 'POST', form: { name: '', email: 'bad', designation: '', departmentId: '', areaOfExpertise: '' } });
    assert.equal(r.status, 422);
    assert.match(r.text, /Name is required/);
    assert.match(r.text, /valid email/);
  });

  await t.test('TC-10 duplicate faculty email is rejected', async () => {
    const r = await app.request('/admin/faculty', { method: 'POST', form: { ...valid, name: 'Someone Else' } });
    assert.equal(r.status, 422);
    assert.match(r.text, /already exists/);
  });
});
