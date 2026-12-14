// Spins up the real app on a random port against a fresh in-memory database.
process.env.DB_FILE = ':memory:';
const Database = require('../src/config/Database');
const { createApp } = require('../src/app');
const { seed } = require('../db/seed');

async function startServer() {
  Database.reset();
  seed({ quiet: true });
  const server = createApp().listen(0);
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  let cookie = '';
  const request = async (path, { method = 'GET', form } = {}) => {
    const res = await fetch(base + path, {
      method, redirect: 'manual',
      headers: { ...(cookie && { cookie }), ...(form && { 'content-type': 'application/x-www-form-urlencoded' }) },
      body: form ? new URLSearchParams(form).toString() : undefined,
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, location: res.headers.get('location'), text: await res.text() };
  };
  const login = (username = 'admin', password = 'Admin@123') => request('/admin/login', { method: 'POST', form: { username, password } });
  const close = () => new Promise(r => server.close(r));
  return { request, login, close, clearCookie: () => { cookie = ''; } };
}

module.exports = { startServer };
