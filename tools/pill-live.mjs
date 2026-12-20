import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
const CHROME = '/opt/google/chrome/chrome';
const B = process.env.BASE || 'http://127.0.0.1:8915';
const LOCAL = !process.env.BASE;
let srv = null;
if (LOCAL) { srv = spawn('python3', ['-m', 'http.server', '8915'], { cwd: process.cwd(), stdio: 'ignore' }); await new Promise(r => setTimeout(r, 1200)); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 120000, args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 2 });
await page.goto(B + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await sleep(4200);
await page.evaluate(() => {
  const i = document.querySelector('#kid-entry input'); if (i) { i.value = 'حمزة'; i.dispatchEvent(new Event('input', { bubbles: true })); }
  const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click();
});
await sleep(1500);
for (let g = 0; g < 3; g++) {
  const c = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim()) && x.offsetParent); if (b) { b.click(); return true; } return false; });
  if (!c) break; await sleep(1200);
}
await sleep(1500);
await page.evaluate(() => { try { App.go('#/dars/pre-letters/0'); } catch (e) { location.hash = '#/dars/pre-letters/0'; } });
for (let w = 0; w < 12; w++) { const n = await page.evaluate(() => document.querySelectorAll('.step-node').length); if (n > 0) break; await sleep(600); }
await sleep(1500);
for (const [W, H] of [[360,745],[360,695],[360,640],[360,560],[320,640],[412,745]]) {
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
  await sleep(400);
  const m = await page.evaluate(() => {
    const bar = document.querySelector('.steps-bar');
    const l = document.querySelector('.steps-lesson');
    const r = document.querySelector('.steps-restart');
    const lb = document.querySelector('.steps-lbl');
    const box = e => { const b = e && e.getBoundingClientRect(); return b ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null; };
    return { bar: box(bar), overflow: bar ? (bar.scrollWidth - bar.clientWidth) : null,
      lesson: l ? (l.textContent || '').trim() : null, lessonBox: box(l), lbl: lb ? (lb.textContent || '').trim() : null, lblBox: box(lb), restart: box(r) };
  });
  console.log('VIEW ' + W + 'x' + H + ' ' + JSON.stringify(m));
  await page.screenshot({ path: 'test-artifacts/header-' + W + 'x' + H + '.png', clip: { x: 0, y: 60, width: W, height: 120 } });
}

const info = await page.evaluate(() => {
  const r = document.querySelector('.steps-restart');
  const bar = document.querySelector('.steps-bar') || (r && r.parentElement);
  const txt = r ? (r.textContent || '').trim() : null;
  const svg = r ? r.querySelector('svg') : null;
  const rect = r ? r.getBoundingClientRect() : null;
  return { found: !!r, text: txt, html: r ? r.innerHTML.slice(0, 300) : null,
    svg: svg ? svg.getBoundingClientRect().toJSON() : null,
    rect: rect ? { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) } : null,
    barText: bar ? (bar.innerText || '').replace(/\s+/g, ' ') : null, ver: (document.querySelector('meta[name=app-ver]')||{}).content };
});
console.log(JSON.stringify(info, null, 1));
if (info.found) { const h = await page.$('.steps-restart'); await h.screenshot({ path: 'test-artifacts/pill-live.png' }); }
await page.screenshot({ path: 'test-artifacts/header-live.png', clip: { x: 0, y: 60, width: 360, height: 110 } });
await browser.close();
if (srv) srv.kill();
