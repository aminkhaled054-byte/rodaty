#!/usr/bin/env node
/* لقطات العلامات (همزة/نقطتين/تلاتة) كضربة مستقلة: السهم على الحرف الأول، وبعد الحرف السهم بيروح للعلامة */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const PORT = 8914;
const BASE = process.env.BASE || ('http://127.0.0.1:' + PORT);
const LOCAL = !process.env.BASE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let srv = null;
if (LOCAL) { srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(1200); }
const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 120000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 2 });

for (const ch of ['أ', 'ت', 'ث', 'ؤ', 'ئ']) {
  await page.goto(BASE + '/tracedemo.html?letter=' + encodeURIComponent(ch) + '&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('!!window.__g && !!window.__g.__state', { timeout: 15000 });
  await sleep(500);
  const info = await page.evaluate(() => {
    const g = window.__g, n = g.__count(), out = [];
    for (let k = 0; k < n; k++) {
      const p = g.__pts(k);
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      out.push({ k, mark: !!(g.__mark && g.__mark(k)), pts: p.length,
        w: Math.round(Math.max.apply(null, xs) - Math.min.apply(null, xs)),
        h: Math.round(Math.max.apply(null, ys) - Math.min.apply(null, ys)) });
    }
    return { n, strokes: out, demo: g.__demo(), st: g.__state() };
  });
  const marks = info.strokes.filter(s => s.mark);
  console.log('== ' + ch + ' · ضربات ' + info.n + ' · علامات ' + marks.length + ' · ' + JSON.stringify(info.demo));
  console.log('   قياس العلامات (CSS px على ٣٦٠): ' + JSON.stringify(marks.map(m => ({ k: m.k, w: m.w, h: m.h, pts: m.pts }))));
  /* ارسم أول ضربة (الحرف نفسه) كاملة */
  const first = info.strokes.find(s => !s.mark);
  if (first) {
    const p = await page.evaluate(k => window.__g.__pts(k), first.k);
    await page.mouse.move(p[0][0], p[0][1]); await page.mouse.down();
    for (const q of p) await page.mouse.move(q[0], q[1], { steps: 1 });
    await page.mouse.up(); await sleep(250);
    await page.screenshot({ path: 'test-artifacts/mark-' + ch.charCodeAt(0) + '-arrow.png' });
  }
  /* دوسة على العلامة */
  for (const m of marks) {
    const p = await page.evaluate(k => window.__g.__pts(k), m.k);
    const mid = p[Math.floor(p.length / 2)];
    await page.mouse.move(mid[0], mid[1]); await page.mouse.down(); await page.mouse.up(); await sleep(250);
  }
  await sleep(400);
  const st = await page.evaluate(() => window.__g.__state());
  console.log('   بعد العلامة: ' + JSON.stringify(st));
  await page.screenshot({ path: 'test-artifacts/mark-' + ch.charCodeAt(0) + '-done.png' });
}
await browser.close();
if (srv) srv.kill();
