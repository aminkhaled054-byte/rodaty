#!/usr/bin/env node
/* اختبار تشغيل كامل (headless) — بيشتغل لوحده ومش محتاج تدخل.
   التشغيل: node tools/playthrough.mjs [--url http://127.0.0.1:8899] [--out test-artifacts]
   كود خروج ١ لو أي شرط وقع. بيطلع تقرير JSON + سكرين لكل خطوة.
   المحرّك: puppeteer-core + Chrome المحلي. */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const URL_BASE = process.env.BASE_URL || arg('url', 'http://127.0.0.1:8899');
console.log('BASE_URL = ' + URL_BASE);
const OUT = arg('out', 'test-artifacts');
const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const KID = 'CH-ACD2B0';
const ONLY = arg('only', '');   /* --only pre-letters:0 لدرس واحد وقت التطوير */
const LESSONS = [['pre-letters', 0, 'أ'], ['pre-letters', 5, 'س'], ['kg1-ar-letters', 0, 'أ']].filter(function (L) { return !ONLY || ONLY === (L[0] + ':' + L[1]); });
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const results = []; let failures = 0;
/* رد السيرفر الوهمي لـ/api/asr: الاختبار بيحدد asrText/asrOK زي __srSay */
let asrText = '', asrOK = false;
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail == null ? null : detail });
  if (!ok) failures++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail == null ? '' : ' · ' + JSON.stringify(detail)));
}
fs.mkdirSync(OUT, { recursive: true });

const port = new URL(URL_BASE).port || '8899';
let server = null;
if (/127\.0\.0\.1|localhost/.test(URL_BASE)) { server = spawn('python3', ['-m', 'http.server', port], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(1200); }

const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 240000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 665, deviceScaleFactor: 1 });
await page.setRequestInterception(true);
page.on('request', r => {
  const u = r.url();
  if (/sw\.js/.test(u)) return r.abort().catch(() => {});
  if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: CORS, body: '' }).catch(() => {});
  if (/child\/login/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ token: 't', child: { id: 'c9', name: 'حمزة', level: 'kg1', class_name: 'الفراشات' } }) }).catch(() => {});
  if (/\/api\/asr\/health/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ enabled: true, engine: 'whisper' }) }).catch(() => {});
  if (/\/api\/asr$/.test(u)) {
    let t = '';
    try { t = (JSON.parse(r.request().postData() || '{}') || {}).target || ''; } catch (e) {}
    return r.respond({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ ok: !!asrOK, text: asrText, heard: asrText, target: t, ms: 120 }) }).catch(() => {});
  }
  if (/\/api\//.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: CORS, body: '{}' }).catch(() => {});
  r.continue().catch(() => {});
});
await page.evaluateOnNewDocument(() => {
  try {
    window.__audioTrace = [];
    try {
      var OA0 = window.Audio;
      /* بنسجّل التشغيل الفعلي (play) مش مجرد إنشاء عنصر — الأصوات بتتحمّل مسبقًا */
      window.Audio = new Proxy(OA0, { construct: function (t, args) {
        var elp = new t(...args);
        try {
          var op = elp.play.bind(elp);
          elp.play = function () { try { window.__audioTrace.push({ src: 'play ' + String(elp.src || args[0] || ''), t: Date.now() }); } catch (e) {} return op(); };
        } catch (e2) {}
        return elp;
      } });
    } catch (eA0) {}
    localStorage.clear();
    try { localStorage.setItem('rodaty.srv.guest', '1'); localStorage.setItem('hamza.student.name', 'حمزة'); localStorage.setItem('hamza.student.asked', '1'); } catch (e) {}
    window.__aud = [];
    /* ستَب Web Speech: الاختبار بيحدّد window.__srSay والنتيجة بترجع منه */
    try {
      function FakeSR() {}
      FakeSR.prototype.start = function () {
        var self = this;
        setTimeout(function () {
          var t = window.__srSay;
          if (t == null) { try { self.onerror && self.onerror({ error: 'no-speech' }); } catch (e) {} return; }
          var r = [{ transcript: t }]; r.isFinal = true;
          try { self.onresult && self.onresult({ resultIndex: 0, results: [r] }); } catch (e2) {}
        }, 220);
      };
      FakeSR.prototype.stop = function () {};
      FakeSR.prototype.abort = function () {};
      window.SpeechRecognition = FakeSR;
      window.webkitSpeechRecognition = FakeSR;
    } catch (eSR) {}
    const now = () => Math.round(performance.now());
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const el = this, s = String(el.src || '').split('/').pop().split('?')[0];
      window.__aud.push({ t: now(), ev: 'play', src: s });
      el.addEventListener('ended', () => window.__aud.push({ t: now(), ev: 'ended', src: s }), { once: true });
      return play.apply(this, arguments);
    };
  } catch (e) {}
});
await page.goto(URL_BASE + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });

/* رقم النسخة: CACHE في sw.js = version.json = <meta app-ver> = window.APP_VER
   — عشان مايحصلش نشر برقمين (كان meta مكتوب بإيد وفضل v432). */
try {
  const swSrc = fs.readFileSync('sw.js', 'utf8');
  const mSw = /CACHE\s*=\s*'([^']+)'/.exec(swSrc);
  const cacheVer = mSw ? mSw[1] : null;
  let jsonVer = null;
  try { jsonVer = JSON.parse(fs.readFileSync('version.json', 'utf8')).ver; } catch (eJ) { jsonVer = null; }
  /* الصفحة بتنقّل نفسها (#/welcome) أول ما تفتح — فبنعيد المحاولة بدل ما الفحص
     يقع بـ«Execution context was destroyed» */
  let metaVer = null, appVer = null;
  for (let t = 0; t < 4; t++) {
    await sleep(t === 0 ? 400 : 500);
    try {
      metaVer = await page.evaluate(() => { const e = document.querySelector('meta[name="app-ver"]'); return e ? e.getAttribute('content') : null; });
      appVer = await page.evaluate(() => window.APP_VER || null);
      if (metaVer && appVer) break;
    } catch (eNav) { metaVer = null; appVer = null; }
  }
  check('رقم النسخة مصدر واحد (sw = version.json = meta = APP_VER)',
    !!cacheVer && cacheVer === jsonVer && cacheVer === metaVer && cacheVer === appVer,
    { sw: cacheVer, json: jsonVer, meta: metaVer, appVer });
} catch (eV) {
  check('رقم النسخة مصدر واحد (sw = version.json = meta = APP_VER)', false, { err: String(eV).slice(0, 90) });
}
await sleep(4200);
await page.evaluate((k) => {
  const i = document.querySelector('#kid-entry input'); if (i) { i.value = k; i.dispatchEvent(new Event('input', { bubbles: true })); }
  const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click();
}, KID);
await sleep(1500);
/* شاشة «مين بيلعب؟» / «اختار شخصيتك»: كمّل كضيف */
for (let g = 0; g < 3; g++) {
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent || '').trim()) && x.offsetParent);
    if (b) { b.click(); return (b.textContent || '').trim(); }
    return null;
  });
  if (!clicked) break;
  console.log('gate: ' + clicked);
  await sleep(1200);
}
await sleep(1500);
await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 2 });
await page.evaluate(() => { try { App.go('#/dars/pre-skills/0'); } catch (e) { location.hash = '#/dars/pre-skills/0'; } });
for (let w = 0; w < 12; w++) { const n = await page.evaluate(() => document.querySelectorAll('.step-node').length); if (n > 0) break; await sleep(600); }
await sleep(2600);
const idx = await page.evaluate(() => [...document.querySelectorAll('.step-node')].findIndex(n => n.querySelector('.tp-canvas')));
await page.evaluate((n) => { const w = document.querySelector('.steps'); if (w && w.__show) w.__show(n); }, idx);
await sleep(2200);
const before = await page.evaluate((n) => {
  const node = [...document.querySelectorAll('.step-node')][n];
  const gh = node.querySelector('.tp-ghost');
  const txt = (node.innerText || '');
  return { step: n, ghostText: gh ? JSON.stringify(gh.textContent) : null, hasEnglish: /[A-Za-z]{3,}/.test(txt), englishBits: (txt.match(/[A-Za-z]{3,}/g) || []).slice(0, 5), head: (node.querySelector('.tp-head') || {}).textContent };
}, idx);
console.log('BEFORE ' + JSON.stringify(before));
await page.screenshot({ path: '/downloads/free-v598.png' });
/* سحب حقيقي بإصبع: خط أفقي طويل */
const box = await page.evaluate((n) => { const cv = [...document.querySelectorAll('.step-node')][n].querySelector('.tp-canvas'); const r = cv.getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2, w: r.width }; }, idx);
await page.mouse.move(box.x, box.y);
await page.mouse.down();
for (let i = 1; i <= 24; i++) { await page.mouse.move(box.x + (box.w - 80) * i / 24, box.y + Math.sin(i / 3) * 8); await sleep(16); }
await page.mouse.up();
await sleep(1200);
const after = await page.evaluate((n) => {
  const node = [...document.querySelectorAll('.step-node')][n];
  const cv = node.querySelector('.tp-canvas');
  return { fdlen: cv ? cv.getAttribute('data-fdlen') : null, won: node.classList.contains('tp-won') || !!node.querySelector('.tp-won'), head: (node.querySelector('.tp-head') || {}).textContent, txt: (node.innerText || '').slice(0, 120) };
}, idx);
console.log('AFTER ' + JSON.stringify(after));
await page.screenshot({ path: '/downloads/free-v598-after.png' });
await browser.close();
