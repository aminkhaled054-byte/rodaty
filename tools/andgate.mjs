#!/usr/bin/env node
/* اختبار تشغيل كامل (headless) — بيشتغل لوحده ومش محتاج تدخل.
   التشغيل: node tools/playthrough.mjs [--url http://127.0.0.1:8899] [--out test-artifacts]
   كود خروج ١ لو أي شرط وقع. بيطلع تقرير JSON + سكرين لكل خطوة.
   المحرّك: puppeteer-core + Chrome المحلي. */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';

/* REPORT MODE: --report يقرا gate-results.jsonl ويطلع البوابة من غير ما يشغّل أي سيناريو */
const _ri = process.argv.indexOf('--report');
if (_ri > 0) {
  const fsr = await import('fs');
  const file = (process.argv[_ri + 1] && !process.argv[_ri + 1].startsWith('--')) ? process.argv[_ri + 1] : 'gate-results.jsonl';
  const lines = fsr.existsSync(file) ? fsr.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean) : [];
  const last = new Map();
  for (const ln of lines) { try { const o = JSON.parse(ln); last.set(o.name, o); } catch (e) {} }
  const all = [...last.values()];
  const fails = all.filter(o => !o.ok);
  console.log('GATE-REPORT file=' + file + ' checks=' + all.length + ' pass=' + (all.length - fails.length) + ' fail=' + fails.length);
  for (const f of fails) console.log('FAIL ' + f.name + ' · ' + JSON.stringify(f.detail));
  const vers = [...new Set(all.map(o => o.ver).filter(Boolean))];
  console.log('GATE-VERSIONS ' + JSON.stringify(vers));
  process.exit(fails.length ? 1 : 0);
}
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

const SECTION = arg('section', 'all');           /* static | play | all */
const JSONL = arg('jsonl', 'gate-results.jsonl');
let VER = ''; try { VER = JSON.parse(fs.readFileSync('version.json', 'utf8')).version || ''; } catch (e) {}
const results = []; let failures = 0;
/* رد السيرفر الوهمي لـ/api/asr: الاختبار بيحدد asrText/asrOK زي __srSay */
let asrText = '', asrOK = false;
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail == null ? null : detail });
  if (!ok) failures++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail == null ? '' : ' · ' + JSON.stringify(detail)));
  try { fs.appendFileSync(JSONL, JSON.stringify({ name, ok: !!ok, detail: detail == null ? null : detail, section: SECTION, ver: VER, at: new Date().toISOString() }) + '\n'); } catch (eJ) {}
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
/* andgate: مصفوفة شرط خطوة «اتكلم ولوّن» — لون لوحده / قلتها لوحدها / الاتنين / مايك مرفوض */
const st = () => page.evaluate(() => {
  const nx = [...document.querySelectorAll('.steps-foot .btn')].pop();
  const pad = document.querySelector('.colorpad');
  const node = pad ? pad.closest('.step-node') : null;
  return {
    next: nx ? { txt: (nx.textContent || '').trim().slice(0, 14), disabled: !!nx.disabled, locked: nx.classList.contains('is-locked') } : null,
    satisfied: pad ? pad.dataset.satisfied || null : null,
    done: document.querySelectorAll('.step-dot.is-done').length,
    cur: (document.querySelector('.steps') || {}).__cur ? document.querySelector('.steps').__cur() : null,
    len: (document.querySelector('.steps') || {}).__len ? document.querySelector('.steps').__len() : null,
    skipShown: (() => { const b = document.querySelector('.mic-skip'); return b ? getComputedStyle(b).display !== 'none' : null; })(),
    skipTxt: (() => { const b = document.querySelector('.mic-skip'); return b ? (b.textContent || '').trim().slice(0, 30) : null; })()
  };
});
const openLesson = async (r) => {
  await page.evaluate((x) => { try { App.go(x); } catch (e) { location.hash = x; } }, r);
  for (let w = 0; w < 12; w++) { const n = await page.evaluate(() => document.querySelectorAll('.step-node').length); if (n > 0) break; await sleep(600); }
  await sleep(2200);
  const idx = await page.evaluate(() => [...document.querySelectorAll('.step-node')].findIndex(n => n.querySelector('.colorpad')));
  if (idx >= 0) { await page.evaluate((n) => { const w = document.querySelector('.steps'); if (w && w.__show) w.__show(n); }, idx); await sleep(1800); }
  return idx;
};

if (SECTION === 'static') {
  console.log('SECTION static — السيناريوهات اتخطّت (شغّلها بـ--section play)');
  try { await browser.close(); } catch (e) {}
  if (server) { try { server.close(); } catch (e) {} }
  console.log('GATE-SECTION-DONE static checks=' + results.length + ' fail=' + failures);
  process.exit(failures ? 1 : 0);
}
/* أ) الدروس: لون لوحده ثم قلتها */
const idx = await openLesson('#/dars/pre-colors/0');
console.log('playStepIdx=' + idx + ' start=' + JSON.stringify(await st()));
await page.evaluate(() => { const b = [...document.querySelectorAll('.cp-tile')].find(x => /أَحْمَر/.test(x.getAttribute('aria-label') || '')); if (b) b.click(); });
await sleep(900);
console.log('A color-only  ' + JSON.stringify(await st()));
await page.evaluate(() => { const b = document.querySelector('.mic-said'); if (b) b.click(); });
await sleep(1200);
console.log('B color+said  ' + JSON.stringify(await st()));

/* ب) مايك مرفوض من الأول */
await page.evaluate(() => { try { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; } catch (e) {} try { navigator.mediaDevices.getUserMedia = function () { return Promise.reject(new Error('denied')); }; } catch (e) {} });
const idx2 = await openLesson('#/dars/pre-colors/1');
console.log('playStepIdx2=' + idx2 + ' start=' + JSON.stringify(await st()));
await page.evaluate(() => { const b = document.querySelector('.mic-skip'); if (b && getComputedStyle(b).display !== 'none') b.click(); });
await sleep(900);
console.log('C micblocked-only ' + JSON.stringify(await st()));
await page.evaluate(() => { const b = [...document.querySelectorAll('.cp-tile')].find(x => /أَزْرَق/.test(x.getAttribute('aria-label') || '')); if (b) b.click(); });
await sleep(900);
console.log('D micblocked+color ' + JSON.stringify(await st()));
await browser.close();
