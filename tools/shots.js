// Renders the architecture diagram and screenshots the running app (http://localhost:3100) for docs and poster.
const path = require('node:path');
const fs = require('node:fs');
const puppeteer = require('puppeteer-core');
const BASE = process.env.APP_URL || 'http://localhost:3100';
const DIA = path.join(__dirname, '..', 'docs', 'diagrams');
const SHOTS = path.join(__dirname, '..', 'docs', 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1240, height: 900, deviceScaleFactor: 2 });
  await page.goto('file:///' + path.join(__dirname, 'architecture.html').replace(/\\/g, '/'));
  await (await page.$('#arch')).screenshot({ path: path.join(DIA, '13-architecture.png') });
  console.log('ok architecture');

  const shot = async (name, url, { width = 1366, height = 860, full = false, before } = {}) => {
    await page.setViewport({ width, height, deviceScaleFactor: width < 500 ? 3 : 1.5 });
    await page.goto(BASE + url, { waitUntil: 'networkidle0' });
    if (before) await before();
    await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: full });
    console.log('ok', name);
  };
  // public
  await shot('01-home', '/');
  await shot('02-list-university', '/faculty?university=1');
  await shot('03-search-expertise', '/faculty?filter=expertise&q=Machine%20Learning');
  await shot('04-no-results', '/faculty?filter=name&q=Einstein');
  await shot('05-profile', '/faculty/6');
  await shot('m01-home', '/', { width: 390, height: 844 });
  await shot('m02-list', '/faculty?filter=expertise&q=Learning', { width: 390, height: 844 });
  await shot('m03-profile', '/faculty/6', { width: 390, height: 844 });
  // admin
  await shot('06-login', '/admin/login');
  await shot('06b-login-error', '/admin/login', { before: async () => {
    await page.type('#username', 'admin'); await page.type('#password', 'wrong');
    await Promise.all([page.waitForNavigation(), page.click('button[type=submit]')]);
  } });
  await page.goto(BASE + '/admin/login');
  await page.type('#username', 'admin'); await page.type('#password', 'Admin@123');
  await Promise.all([page.waitForNavigation(), page.click('button[type=submit]')]);
  await shot('08-manage-faculty', '/admin/faculty');
  await shot('09-add-faculty', '/admin/faculty/new', { full: true });
  await shot('10-add-faculty-errors', '/admin/faculty/new', { before: async () => {
    await Promise.all([page.waitForNavigation(), page.click('form[enctype] button[type=submit]')]);
  } });
  await shot('11-edit-faculty', '/admin/faculty/6/edit');
  await shot('13-universities', '/admin/universities');
  await shot('14-courses', '/admin/courses');
  await shot('m04-manage', '/admin/faculty', { width: 390, height: 844 });
  await browser.close();
})();
