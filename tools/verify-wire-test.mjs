#!/usr/bin/env node
/* اختبار التوصيل: الحكم من /api/verify (DTW) والعرض من /api/asr — بميك وهمي وردود مزروعة */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const PORT = 8916;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (d == null ? '' : ' · ' + JSON.stringify(d))); if (!ok) fails++; };
const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(1200);
const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:' + PORT + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await page.waitForFunction('!!window.Asr', { timeout: 20000 });
await sleep(1500);

async function run(verifyRes, asrRes, refOk = true) {
  return page.evaluate(async (v, a, r) => {
    const orig = window.fetch;
    window.__calls = [];
    window.fetch = function (u, o) {
      const url = String(u);
      if (url.indexOf('/api/asr') === 0) { window.__calls.push('asr'); return Promise.resolve({ ok: true, json: () => Promise.resolve(a) }); }
      if (url.indexOf('/api/verify') === 0) { window.__calls.push('verify'); return Promise.resolve({ ok: true, json: () => Promise.resolve(v) }); }
      if (url.indexOf('assets/sounds/') === 0 && url.indexOf('.mp3') > 0) {
        window.__calls.push('ref:' + url);
        if (!r) return Promise.resolve({ ok: false });
        return orig.call(window, u, o);
      }
      return orig.call(window, u, o);
    };
    let out = null;
    try { out = await window.Asr.listen(['ب', 'بطة'], {}); } catch (e) { out = { thrown: String(e && e.message) }; }
    window.fetch = orig;
    return { out, calls: window.__calls };
  }, verifyRes, asrRes, refOk);
}

/* ١) DTW يقول صح وwhisper يقول فشل → الطفل يعدّي */
let r = await run({ ok: true, dist: 0.05, threshold: 0.2 }, { ok: false, error: 'nomatch', text: 'أشياء' });
check('DTW = الحكم: صح رغم إن whisper فشل', r.out && r.out.ok === true && r.out.gate === 'verify', { out: r.out, calls: r.calls });
check('النص المعروض جاي من whisper (للعرض بس)', r.out && r.out.text === 'أشياء', { text: r.out && r.out.text });

/* ٢) DTW يقول فشل وwhisper يقول صح → مفيش نجاح */
r = await run({ ok: false, error: 'far', dist: 0.31, threshold: 0.2 }, { ok: true, text: 'بطة' });
check('DTW = الحكم: فشل رغم إن whisper قال صح', r.out && r.out.ok === false && r.out.gate === 'verify' && r.out.asrOk === true, { out: r.out });
check('رسالة الفشل واحدة من رسالتين', r.out && r.out.msg === 'مش سامع الكلمة صح — جرّب تاني', { msg: r.out && r.out.msg });

/* ٣) مقطع قصير جدًا */
r = await run({ ok: false, error: 'too_short', recMs: 400 }, { ok: false, error: 'nomatch' });
check('too_short رسالته مختلفة', r.out && r.out.msg === 'قرب من الميك وقولها تاني', { out: r.out });

/* ٤) المرجع مش موجود → الرجوع لحكم whisper مع بيان البوابة */
r = await run({ ok: false, error: 'no_ref' }, { ok: true, text: 'بطة' }, false);
check('مفيش مرجع: البوابة بتبان (asr) مش مخفية', r.out && r.out.gate === 'asr', { out: r.out });

await browser.close();
srv.kill();
console.log((fails ? 'FAIL — ' : 'PASS — ') + fails + ' فشل');
process.exit(fails ? 1 : 0);
