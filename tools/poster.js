// Builds poster/poster.html from the template + poster/config.json, then renders poster.pdf (A1) and poster.png.
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer-core');
const QRCode = require('qrcode');
const DIR = path.join(__dirname, '..', 'poster');
const cfg = JSON.parse(fs.readFileSync(path.join(DIR, 'config.json'), 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

(async () => {
  const logo = side => {
    const f = ['png', 'jpg', 'jpeg', 'svg'].map(e => `logos/${side}.${e}`).find(p => fs.existsSync(path.join(DIR, p)));
    return f ? `<img src="${f}" alt="">` : `<i class="bi ${side === 'left' ? 'bi-cpu' : 'bi-bank2'}"></i>`;
  };
  const url = cfg.demoUrl || cfg.githubUrl;
  const qr = url ? `<div class="qr" style="margin-bottom:10px"><img src="${await QRCode.toDataURL(url, { margin: 1, width: 300, color: { dark: '#0f1e2e' } })}" alt=""><div class="lbl">SCAN FOR ${cfg.demoUrl ? 'DEMO' : 'SOURCE CODE'}<small>${esc(url)}</small></div></div>` : '';
  const iconDir = path.join(__dirname, '..', 'app', 'node_modules', 'bootstrap-icons', 'font');
  const woff2 = fs.readFileSync(path.join(iconDir, 'fonts', 'bootstrap-icons.woff2')).toString('base64');
  const iconCss = fs.readFileSync(path.join(iconDir, 'bootstrap-icons.min.css'), 'utf8')
    .replace(/@font-face\{[^}]*\}/, `@font-face{font-display:block;font-family:"bootstrap-icons";src:url(data:font/woff2;base64,${woff2}) format("woff2")}`);
  const html = fs.readFileSync(path.join(DIR, 'poster.template.html'), 'utf8').replace('{{ICON_CSS}}', () => iconCss)
    .replace('{{LOGO_LEFT}}', logo('left')).replace('{{LOGO_RIGHT}}', logo('right'))
    .replace('{{FACULTY}}', esc(cfg.faculty)).replace('{{UNIVERSITY}}', esc(cfg.university))
    .replace('{{TEAM}}', '<b>Team:</b> ' + cfg.team.map(esc).join(' · ')).replace('{{SUPERVISOR}}', esc(cfg.supervisor)).replace('{{QR}}', qr);
  const out = path.join(DIR, 'poster.html');
  fs.writeFileSync(out, html);

  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1300, height: 1838, deviceScaleFactor: 2 });
  await page.goto('file:///' + out.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  const overflow = await page.evaluate(() => { const p = document.querySelector('.poster'), z = p.firstElementChild; return z.scrollHeight - (p.clientHeight - 56); });
  console.log('content overflow (px, should be <= 0):', overflow);
  await page.screenshot({ path: path.join(DIR, 'poster.png'), clip: { x: 0, y: 0, width: 1300, height: 1838 } });
  // A1 = 594 x 841 mm. 1300 CSS px * scale = 594 mm (2245 px) -> scale ~1.727
  await page.pdf({ path: path.join(DIR, 'poster_A1.pdf'), width: '594mm', height: '841mm', scale: 2245 / 1300, printBackground: true, pageRanges: '1' });
  await page.pdf({ path: path.join(DIR, 'poster_A3.pdf'), width: '297mm', height: '420mm', scale: 1122.5 / 1300, printBackground: true, pageRanges: '1' });
  await browser.close();
  console.log('poster built');
})();
