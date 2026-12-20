#!/usr/bin/env node
/* اختبار ميكانيكي للوضع المُوجَّه لتتبّع الحرف — سحب حقيقي بالماوس على الكانفس.
   التشغيل: node tools/trace-test.mjs */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const PORT = 8913;
/* BASE=https://... بيشغّل الاختبار على اللايف بدل الشجرة المحلية */
const BASE = process.env.BASE || ('http://127.0.0.1:' + PORT);
const LOCAL = !process.env.BASE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (d == null ? '' : ' · ' + JSON.stringify(d))); if (!ok) fails++; };

let srv = null;
if (LOCAL) { srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(1200); }
const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 2 });
await page.goto(BASE + '/tracedemo.html?letter=' + encodeURIComponent('ب') + '&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await page.waitForFunction('!!window.__g && !!window.__g.__state', { timeout: 15000 });
await sleep(600);

const state = () => page.evaluate(() => window.__g.__state());
const pts = k => page.evaluate(k => window.__g.__pts(k), k);
const count = () => page.evaluate(() => window.__g.__count());

let st = await state();
const n = await count();
await page.screenshot({ path: 'test-artifacts/guided-start-360x745.png' }).catch(() => {});

check('ب: مسارين (البطن + النقطة)', n === 2, { strokes: n, st });
check('ب: البداية من غير تقدّم', st.progress === 0 && st.si === 0, st);

/* دوسة بعيدة */
const far = await page.evaluate(() => { const r = document.querySelector('.gt-canvas').getBoundingClientRect(); return [r.left + r.width - 6, r.top + r.height - 6]; });
await page.mouse.move(far[0], far[1]); await page.mouse.down(); await page.mouse.up(); await sleep(150);
st = await state();
check('دوسة بعيد عن السهم: مفيش تقدّم', st.progress === 0 && !st.grab, st);

/* سحب عكسي */
const p0 = await pts(0);
await page.mouse.move(p0[p0.length - 1][0], p0[p0.length - 1][1]);
await page.mouse.down();
for (let k = p0.length - 1; k >= 0; k -= 2) await page.mouse.move(p0[k][0], p0[k][1]);
await page.mouse.up(); await sleep(150);
st = await state();
check('السحب العكسي: مفيش تقدّم', st.progress === 0, st);

/* سحب سريع مستقيم (البطن منحنى) — ما يخلّصش */
await page.mouse.move(p0[0][0], p0[0][1]); await page.mouse.down();
await page.mouse.move(p0[p0.length - 1][0], p0[p0.length - 1][1], { steps: 2 });
await page.mouse.up(); await sleep(200);
st = await state();
check('السحب السريع ما بيقطعش منحنى البطن', st.si === 0 && st.progress < 100, st);

/* سحب حقيقي ورا المسار */
await page.mouse.move(p0[0][0], p0[0][1]); await page.mouse.down();
for (const p of p0) await page.mouse.move(p[0], p[1], { steps: 1 });
await page.mouse.up(); await sleep(200);
st = await state();
check('السحب على المسار بيكمّل البطن', st.si === 1, st);

/* النقطة: سحب عبرها ما يكملهاش */
const dot = await pts(1);
await page.mouse.move(dot[0][0] - 60, dot[0][1]);
await page.mouse.down();
await page.mouse.move(dot[0][0] + 60, dot[0][1], { steps: 6 });
await page.mouse.up(); await sleep(150);
st = await state();
check('السحب عبر النقطة ما بيكمّلهاش', st.si === 1 && !st.won, st);

/* دوسة على النقطة */
await page.mouse.move(dot[0][0], dot[0][1]); await page.mouse.down(); await page.mouse.up(); await sleep(250);
st = await state();
check('دوسة على النقطة بتكمّلها', st.si === 2, st);
check('الحرف اكتمل: ١٠٠٪ + نجاح', st.won === true && st.progress === 100, st);
check('onDone اتسجل', (await page.evaluate(() => document.body.getAttribute('data-done'))) === '1');

/* ===== العلامات: الهمزة في «أ» والنقطتين في «ت» والتلاتة في «ث» ===== */
for (const [ch, wantStrokes] of [['أ', 2], ['ت', 3], ['ث', 4], ['ؤ', 4], ['ئ', 4]]) {
  await page.goto(BASE + '/tracedemo.html?letter=' + encodeURIComponent(ch) + '&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('!!window.__g && !!window.__g.__state', { timeout: 10000 });
  await sleep(400);
  const cnt2 = await page.evaluate(() => window.__g.__count());
  const lens = await page.evaluate(() => { const g = window.__g; return g.__demo(); });
  const marks = await page.evaluate(() => { const g = window.__g; let n2 = 0; for (let k = 0; k < g.__count(); k++) if (g.__mark(k)) n2++; return n2; });
  check('علامة «' + ch + '» ضربة مستقلة في المسار', cnt2 >= 2 && marks >= 1, { ch, cnt2, lens, marks });
  await page.screenshot({ path: 'test-artifacts/guided-' + ch.charCodeAt(0) + '-360x745.png' }).catch(() => {});
}
await page.screenshot({ path: 'test-artifacts/guided-360x745.png' }).catch(() => {});

/* لقطة لحرف جديد في بدايته */
await page.evaluate(() => document.getElementById('next').click());
await sleep(500);
await page.screenshot({ path: 'test-artifacts/guided-start-360x745.png' }).catch(() => {});

/* رجوع لـ«ب» عشان باقي الفحوصات اللي بتحسب على صفحة الحرف الأول */
await page.goto(BASE + '/tracedemo.html?letter=' + encodeURIComponent('ب') + '&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await page.waitForFunction('!!window.__g && !!window.__g.__state', { timeout: 10000 });
await sleep(400);

/* ===== كل الأرقام ٠–٩: لازم كل رقم يكتمل ١٠٠٪ بالسحب على مساره ===== */
const digits = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
let digitsOk = 0;
for (const d of digits) {
  await page.goto(BASE + '/tracedemo.html?letter=' + encodeURIComponent(d) + '&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('!!window.__g && !!window.__g.__state', { timeout: 10000 });
  await sleep(350);
  const cnt = await page.evaluate(() => window.__g.__count());
  if (!cnt) { check('الرقم ' + d + ': فيه مسار', false, { cnt }); continue; }
  for (let k = 0; k < cnt; k++) {
    const sp = await page.evaluate(k2 => window.__g.__pts(k2), k);
    const isMark = await page.evaluate(k2 => window.__g.__mark(k2), k);
    if (sp.length === 1 || isMark) { const mid = sp[Math.floor(sp.length / 2)]; await page.mouse.move(mid[0], mid[1]); await page.mouse.down(); await page.mouse.up(); await sleep(110); continue; }
    await page.mouse.move(sp[0][0], sp[0][1]); await page.mouse.down();
    for (const pt of sp) await page.mouse.move(pt[0], pt[1], { steps: 1 });
    await page.mouse.up(); await sleep(90);
  }
  const gs = await page.evaluate(() => window.__g.__state());
  check('الرقم ' + d + ': اكتمل ١٠٠٪', gs.won === true && gs.progress === 100, gs);
  if (gs.won) digitsOk++;
}
check('كل الأرقام ٠–٩ اكتملت', digitsOk === 10, { digitsOk });
await page.goto(BASE + '/tracedemo.html?letter=' + encodeURIComponent('٥') + '&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await page.waitForFunction('!!window.__g', { timeout: 10000 });
await sleep(400);
await page.screenshot({ path: 'test-artifacts/guided-digit-5-360x745.png' }).catch(() => {});

await browser.close();
if (srv) srv.kill();
console.log(fails ? ('FAIL — ' + fails + ' فشل') : 'PASS — الوضع المُوجَّه سليم');
process.exit(fails ? 1 : 0);
