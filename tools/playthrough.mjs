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

const VIS = `const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0; const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];`;

for (const [book, idx] of LESSONS) {
  await page.evaluate((r) => { try { App.go(r); } catch (e) { location.hash = r; } }, `#/dars/${book}/${idx}`);
  for (let w = 0; w < 12; w++) {
    const n = await page.evaluate(() => document.querySelectorAll('.step-node').length);
    if (n > 0) break;
    await sleep(600);
  }
  /* قناة الصوت الواحدة: عند دخول الدرس نداء واحد بس */
  await sleep(1800);
  /* تكات الواجهة (assets/sfx/ui-*) مش محتوى صوتي — بنستثنيها */
  const entryAudio = await page.evaluate(() => (window.__audioTrace || []).filter(a => !/assets\/sfx\/ui-/.test(a.src)));
  check(`${book}${idx}: نداء صوت واحد عند دخول الدرس`, entryAudio.length <= 1, { entryAudio });
  await page.evaluate(() => { window.__audioTrace = []; });
  await sleep(600);
  const where = await page.evaluate(() => ({ hash: location.hash, nodes: document.querySelectorAll('.step-node').length, entry: !!document.getElementById('kid-entry'), body: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 80) }));
  console.log('WHERE ' + JSON.stringify(where));
  for (let step = 0; step < 5; step++) {
    /* لو «التالي» قدّم الخطوة قبلي، الصوت بتاعها اتشغّل خلاص — ممنوع نصفّره */
    const curDot = await page.evaluate(() => { const d = document.querySelector('.step-dot.is-on'); return d ? +d.getAttribute('data-step') : null; });
    if (step > 0 && curDot !== step + 1) await page.evaluate(() => { window.__aud = []; });
    await page.evaluate((n) => { const w = document.querySelector('.steps'); if (w && w.__show) w.__show(n); }, step);
    await sleep(step === 0 ? 2200 : 1000);
    const m = await page.evaluate(`(() => { ${VIS}
      const nodes = [...document.querySelectorAll('.step-node')];
      const nx = [...document.querySelectorAll('.steps-foot .btn')].filter(vis).pop();
      const nr = nx ? nx.getBoundingClientRect() : null;
      const cv = document.querySelector('.tp-canvas'), bead = document.querySelector('.tp-guide-bead');
      const br = bead ? bead.getBoundingClientRect() : null, cr = cv ? cv.getBoundingClientRect() : null;
      const mb = cv ? (cv.getAttribute('data-maskbox') || '').split(',').map(Number) : [];
      return { nodes: nodes.length, shown: nodes.filter(vis).length,
        next: nr ? { h: Math.round(nr.height), bottom: Math.round(nr.bottom), inView: nr.bottom <= innerHeight + 1, gap: Math.round(innerHeight - nr.bottom) } : null,
        aud: (window.__aud || []).slice(), beads: cv ? cv.getAttribute('data-beads') : null,
        beadInside: (br && cr && mb.length === 4) ? ((br.left + br.width / 2 - cr.left) >= mb[0] && (br.left + br.width / 2 - cr.left) <= mb[2] && (br.top + br.height / 2 - cr.top) >= mb[1] && (br.top + br.height / 2 - cr.top) <= mb[3]) : null };
    })()`);
    const tag = `${book}${idx}-s${step}`;
    check(`${tag}: كارت واحد ظاهر`, m.shown === 1, { shown: m.shown, of: m.nodes });
    check(`${tag}: زر التالي جوّه الشاشة`, !!m.next && m.next.inView, m.next);
    const emoTxt = await page.evaluate(() => {
      const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
      const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
      if (!host) return [];
      const emo = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
      const out = [];
      host.querySelectorAll('*').forEach(el => { if (el.children.length === 0 && emo.test(el.textContent || '')) out.push((el.textContent || '').trim().slice(0, 24)); });
      return out;
    });
    check(`${tag}: مفيش إيموجي في أي نص`, emoTxt.length === 0, emoTxt);
    const realPlays = m.aud.filter(a => a.ev === 'play' && !/^ui-/.test(a.src));
    if (step === 0 || step === 4) check(`${tag}: صوت مطلوب في الخطوة`, realPlays.length > 0, { plays: realPlays.map(a => a.src) });
    else console.log('  صوت في الخطوة ' + step + ': ' + realPlays.length);
    if (step === 2) {
      /* الوضع المُوجَّه: بنمشي على المسار الحقيقي بإيدنا */
      const guided = await page.evaluate(() => {
        const g = document.querySelector('.gt-card');
        if (!g || !g.__count) return null;
        const n = g.__count();
        const all = [];
        for (let k = 0; k < n; k++) all.push(g.__pts(k));
        const marks = all.map((_, k) => !!(g.__mark && g.__mark(k)));
        return { n: n, pts: all, marks: marks, st: g.__state() };
      });
      if (guided) {
        check(`${tag}: الوضع المُوجَّه موجود (${guided.n} ضربة)`, guided.n >= 1, guided.st);
        for (let si = 0; si < guided.pts.length; si++) {
          const stroke = guided.pts[si];
          if (stroke.length === 1 || guided.marks[si]) { const mid = stroke[Math.floor(stroke.length / 2)]; await page.mouse.move(mid[0], mid[1]); await page.mouse.down(); await page.mouse.up(); await sleep(120); continue; }
          await page.mouse.move(stroke[0][0], stroke[0][1]); await page.mouse.down();
          for (const pt of stroke) await page.mouse.move(pt[0], pt[1], { steps: 1 });
          await page.mouse.up(); await sleep(120);
        }
        await sleep(300);
        const gst = await page.evaluate(() => { const g = document.querySelector('.gt-card'); return g && g.__state ? g.__state() : null; });
        check(`${tag}: التتبّع الموجّه كمّل الحرف (١٠٠٪)`, !!gst && gst.won === true && gst.progress === 100, gst);
      } else {
      check(`${tag}: مسار الكتابة موجود`, Number(m.beads) > 0, { beads: m.beads });
      check(`${tag}: البيليه جوّه الحبر`, m.beadInside === true, { beadInside: m.beadInside });
      /* رسم حقيقي: نخطّط على مستطيل حبر الحرف كله، وبعدها نقيس التغطية */
      const box = await page.evaluate(() => { const c = document.querySelector('.tp-canvas'); if (!c) return null; const r = c.getBoundingClientRect(); const mb = (c.getAttribute('data-maskbox') || '').split(',').map(Number); return { x: r.left, y: r.top, w: r.width, h: r.height, mb }; });
      if (box) {
        const mb2 = (box.mb && box.mb.length === 4 && box.mb[2] > box.mb[0]) ? box.mb : [box.w * 0.2, box.h * 0.15, box.w * 0.8, box.h * 0.85];
        const x0 = box.x + mb2[0], x1 = box.x + mb2[2], y0 = box.y + mb2[1], y1 = box.y + mb2[3];
        await page.mouse.move(x0, y0); await page.mouse.down();
        const rows = 22;
        for (let i = 0; i <= rows; i++) {
          const yy = y0 + (y1 - y0) * i / rows;
          await page.mouse.move(x0, yy); await page.mouse.move(x1, yy);
          await sleep(14);
        }
        await page.mouse.up(); await sleep(700);
        const cov = await page.evaluate(() => { const r = document.querySelector('.tp-ring'); const c = document.querySelector('.tp-canvas'); return { ring: r ? r.getAttribute('data-cov') : null, cv: c ? c.getAttribute('data-cov') : null }; });
        check(`${tag}: الرسم سجّل حبر وتقدّم`, cov.ring != null && Number(cov.ring) > 0, cov);
        check(`${tag}: التغطية وصلت حد النجاح (٥٠٪)`, Number(cov.cv) >= 50, cov);
      }
      }
    }
    await page.screenshot({ path: path.join(OUT, tag + '.png') }).catch(() => {});

    /* ---------- «التالي» الحقيقي: نفتحه بشرط الخطوة، ندوسه، ونتأكد إنه قدّم ---------- */
    const doAdvance = async () => {
    const readNext = () => page.evaluate(`(() => { ${VIS}
      const nx = document.querySelector('.steps-foot .steps-next');
      if (!nx) return { none: true, disabled: true };
      const r = nx.getBoundingClientRect();
      const d = document.querySelector('.step-dot.is-on');
      const lk = document.querySelector('.steps-lock');
      return { disabled: !!nx.disabled, label: (nx.textContent || '').trim(),
        lock: lk ? (lk.textContent || '').trim() : '', dot: d ? d.getAttribute('data-step') : null,
        inView: r.bottom <= innerHeight + 1 }; })()`);
    let adv = await readNext();
    if (step === 1) {
      /* الحالة الهادية: المايك + زرار واحد أساسي، وسطرين نص بالكتير */
      const quiet = await page.evaluate(`(() => { ${VIS}
        const host2 = host.querySelector('.letter-page.mic-step') || host;
        const isVis = e => !!e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
        const btns = [].slice.call(host2.querySelectorAll('button')).filter(isVis);
        const texts = [].slice.call(host2.querySelectorAll('.step-h,.mic-hint,.mic-last,.mic-err,.mic-heard,.mic-sec')).filter(isVis).map(e => (e.textContent || '').trim()).filter(Boolean);
        return { buttons: btns.map(b => (b.className || '') + '|' + (b.textContent || '').trim().slice(0, 18)), textLines: texts,
          nextVisible: (() => { const n = document.querySelector('.steps-foot .steps-next'); return !!n && getComputedStyle(n).visibility !== 'hidden'; })() };
      })()`);
      check(`${tag}: الحالة الهادية فيها مايك + زرار أساسي واحد (≤٣ أزرار ظاهرة)`, quiet.buttons.length <= 3, quiet);
      check(`${tag}: الحالة الهادية فيها سطرين نص بالكتير`, quiet.textLines.length <= 2, quiet);
      /* القاعدة الجديدة: خطوة النطق ليها مخرج دايمًا — «التالي» ظاهر قبل النجاح كمان */
      check(`${tag}: «التالي» ظاهر قبل النجاح (مخرج دايمًا)`, quiet.nextVisible === true, quiet);
      /* قياس على ٣٦٠×٧٤٥ كمان (مقاس موبايل أمين) */
      await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 1 });
      await sleep(400);
      const q745 = await page.evaluate(`(() => { ${VIS}
        const R = s => { const e = host.querySelector(s); if (!e || e.offsetParent === null) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) }; };
        const head = R('.step-h'), word = R('.tr-word'), hint = R('.mic-hint');
        const ov = (a, b) => !!a && !!b && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        return { vh: innerHeight, head, word, hint, headOnWord: ov(head, word), headClipped: !!head && head.h < 18 };
      })()`);
      check(`${tag}@745: العنوان والتعليمة مش متقاطعين ومش مقطوعين`, !q745.headOnWord && !q745.headClipped, q745);
      await page.screenshot({ path: path.join(OUT, tag + '-quiet-745.png') }).catch(() => {});
      await page.setViewport({ width: 360, height: 665, deviceScaleFactor: 1 });
      await sleep(300);
      /* ١) نطق غلط: لازم «جرّب تاني» والتالي يفضل مقفول ومفيش نجمة */
      const wrong = book === 'kg1-ar-letters' || book === 'pre-letters' ? 'زززز' : 'zzzz';
      await page.evaluate((w) => { window.__srSay = w; }, wrong);
      asrText = wrong; asrOK = false;
      /* أثر الصوت: أي كليب يتشغّل من لحظة دوسة المايك = عيب */
      await page.evaluate(() => {
        window.__audioTrace = [];
        if (!window.__aw) {
          window.__aw = 1;
          try {
            var OA = window.Audio;
            window.Audio = new Proxy(OA, { construct: function (t, args) { try { window.__audioTrace.push({ src: 'new Audio ' + String(args[0] || ''), t: Date.now() }); } catch (e) {} return new t(...args); } });
          } catch (e0) {}
          try { if (window.Voice && Voice.play && !Voice.__aw) { var op = Voice.play.bind(Voice); Voice.play = function (n, o) { try { window.__audioTrace.push({ src: 'Voice.play ' + n, t: Date.now() }); } catch (e) {} return op(n, o); }; Voice.__aw = 1; } } catch (e1) {}
          try { if (window.Sound && Sound.play && !Sound.__aw) { var sp = Sound.play.bind(Sound); Sound.play = function (n, o) { try { window.__audioTrace.push({ src: 'Sound.play ' + n, t: Date.now() }); } catch (e) {} return sp(n, o); }; Sound.__aw = 1; } } catch (e2) {}
        }
      });
      const stars0 = await page.evaluate(() => +(window.App && App.state && App.state.stars) || 0);
      await page.evaluate(`(() => { ${VIS} const m = host.querySelector('.mic-round'); if (m) m.click(); })()`).catch(() => {});
      /* صورة لحالة التسجيل نفسها (والتشخيص الحي ظاهر) قبل ما الرد يوصل */
      /* التلميح المسموع: اتنطق مرة واحدة عند دخول الخطوة (قبل المايك) */
      const hintPlays = await page.evaluate(() => (window.__audioTrace || []).filter(a => /^play |Voice\.play/.test(a.src)));
      check(`${tag}: التلميح المسموع اتنطق مرة واحدة قبل المايك`, hintPlays.length <= 1, { hintPlays });
      /* قفل ٤٠٠ مللي: نداء تاني في نفس اللحظة بيترفض */
      const lockTest = await page.evaluate(() => {
        if (!window.SayNow) return null;
        window.__sayNoGesture = true;   /* بنقيس القفل من غير دوسة */
        const a = SayNow.sayNow(function () {});
        const b = SayNow.sayNow(function () {});
        window.__sayNoGesture = false;
        return { first: a, second: b };
      });
      check(`${tag}: قفل ٤٠٠ مللي بيمنع النداء المتكرر`, !!lockTest && lockTest.first === true && lockTest.second === false, lockTest);
      /* المصفوفة لازم تفضل فاضية بعد دوسة المايك */
      await sleep(500);
      const audioAtMic = await page.evaluate(() => (window.__audioTrace || []).filter(a => !/assets\/sfx\/ui-/.test(a.src)));
      check(`${tag}: مفيش صوت بيتشغّل من دوسة المايك`, audioAtMic.length === 0, { audioAtMic });
      /* بداية التسجيل مش لحظية (فيه انتظار ٣٠٠ms لسكوت الصوت) — بنستنى لحد ٤ ثواني */
      let recDiag = null;
      for (let w = 0; w < 20; w++) {
        await sleep(200);
        recDiag = await page.evaluate(`(() => { ${VIS}
        const d = host.querySelector('.mic-diag');
        const S = (window.AudioRec && window.AudioRec.state) || {};
        return { text: d ? d.textContent : '', shown: !!d && d.offsetParent !== null, listening: !!host.querySelector('.mic-round.is-listening'),
          micErr: window.__micLastError || '', hasMD: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
          ar: { busy: !!S.busy, startedAt: S.startedAt || 0, peak: +(S.peak || 0).toFixed(3), voicedMs: S.voicedMs || 0, stream: !!S.stream },
          asr: (window.Asr && window.Asr.state) ? { ready: !!window.Asr.state.ready, checked: !!window.Asr.state.checked } : null };
      })()`);
        if (recDiag && !recDiag.shown && (recDiag.ar.peak > 0.01 || recDiag.ar.voicedMs > 0)) break;
      }
      /* سطر التشخيص ممنوع على شاشة الطفل — الفحص بقى يتأكد إن الميكروفون بيقرا صوت فعلاً
         وإن التشخيص مش ظاهر، بدل ما يطلب السطر اللي اتشال. */
      check(`${tag}: الميكروفون بيقرا صوت · مفيش تشخيص على شاشة الطفل`,
        !!recDiag && recDiag.shown === false && (recDiag.ar.peak > 0.01 || recDiag.ar.voicedMs > 0), recDiag);
      await page.screenshot({ path: path.join(OUT, tag + '-rec.png') }).catch(() => {});
      for (let t = 0; t < 40; t++) { await sleep(400); const h = await page.evaluate(`(() => { ${VIS} return (host.querySelector('.mic-hint') || {}).textContent || ''; })()`); if (/جرّب تاني|مش سامعك|قربت/.test(h)) break; }
      const failState = await page.evaluate(`(() => { ${VIS} return { hint: (host.querySelector('.mic-hint') || {}).textContent || '', said: !!host.querySelector('.mic-said') && host.querySelector('.mic-said').offsetParent !== null, err: (host.querySelector('.mic-err') || {}).textContent || '', micErr: window.__micLastError || '', asrState: (window.AudioRec && window.AudioRec.state) ? { busy: !!window.AudioRec.state.busy, peak: +(window.AudioRec.state.peak || 0).toFixed(3), voicedMs: window.AudioRec.state.voicedMs || 0 } : null }; })()`);
      /* رقم النسخة لازم يبقى أول سطر في لوحة ⋯ */
      await page.evaluate(`(() => { ${VIS} const b = host.querySelector('.mic-more-btn'); if (b) b.click(); })()`).catch(() => {});
      await sleep(200);
      const verTxt = await page.evaluate(`(() => { ${VIS} const v = host.querySelector('.mic-more-row .mic-ver'); return v ? (v.textContent || '').trim() : ''; })()`);
      check(`${tag}: رقم النسخة ظاهر في لوحة ⋯`, /نسخة\s*v\S+/.test(verTxt), { verTxt });
      await page.evaluate(`(() => { ${VIS} const b = host.querySelector('.mic-more-btn'); if (b) b.click(); })()`).catch(() => {});
      await sleep(150);
      /* «قلتها ✓» بقت جوّه قائمة ⋯ — بنفتحها ونقيس، وبعدين نقفلها */
      await page.evaluate(`(() => { ${VIS} const b = host.querySelector('.mic-more-btn'); if (b) b.click(); })()`).catch(() => {});
      await sleep(250);
      /* قياس هندسي لحالة الفشل: «قلتها ✓» لازم تبان كاملة ومتتقاطعش مع المايك أو «التالي» */
      const failGeo = await page.evaluate(`(() => { ${VIS}
        const R = s => { const e = host.querySelector(s); if (!e || e.offsetParent === null) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) }; };
        const said = R('.mic-said'), mic = R('.mic-round'), err = R('.mic-err'), next = document.querySelector('.steps-foot .steps-next');
        const nr = next ? next.getBoundingClientRect() : null;
        const ov = (a, b) => !!a && !!b && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        return { vh: innerHeight, said, mic, err, next: nr ? { top: Math.round(nr.top), bottom: Math.round(nr.bottom), h: Math.round(nr.height) } : null,
          saidCut: !!said && said.bottom > innerHeight + 1,
          saidOnMic: ov(said, mic), saidOnNext: !!said && !!nr && ov(said, { top: nr.top, bottom: nr.bottom }),
          saidOnErr: ov(said, err), docH: document.documentElement.scrollHeight };
      })()`);
      check(`${tag}: «قلتها ✓» بتبان كاملة مش مقطوعة`, !!failGeo.said && !failGeo.saidCut, failGeo);
      check(`${tag}: «قلتها ✓» مش فوق زرار المايك ولا «التالي»`, !failGeo.saidOnMic && !failGeo.saidOnNext, failGeo);
      /* القاعدة: أي شاشة اتلمست تتقاس على ٣ مقاسات */
      for (const vh of [695, 640, 560]) {
        await page.setViewport({ width: 360, height: vh, deviceScaleFactor: 1 });
        await sleep(450);
        const g = await page.evaluate(`(() => { ${VIS}
          const R = s => { const e = host.querySelector(s); if (!e || e.offsetParent === null) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) }; };
          const said = R('.mic-said'), mic = R('.mic-round'), err = R('.mic-err'), next = document.querySelector('.steps-foot .steps-next');
          const nr = next ? next.getBoundingClientRect() : null;
          const ov = (a, b) => !!a && !!b && a.top < b.bottom - 1 && b.top < a.bottom - 1;
          return { vh: innerHeight, said, mic, err, next: nr ? { top: Math.round(nr.top), bottom: Math.round(nr.bottom) } : null,
            saidCut: !!said && said.bottom > innerHeight + 1, saidOnMic: ov(said, mic),
            saidOnNext: !!said && !!nr && ov(said, { top: nr.top, bottom: nr.bottom }), docH: document.documentElement.scrollHeight };
        })()`);
        check(`${tag}@${vh}: «قلتها ✓» كاملة ومش متقاطعة`, !!g.said && !g.saidCut && !g.saidOnMic && !g.saidOnNext, g);
        await page.screenshot({ path: path.join(OUT, tag + '-mic-fail-' + vh + '.png') }).catch(() => {});
      }
      /* تراكب عنوان الخطوة مع الكلمة الكبيرة — بنقيسه على ٣ عروض */
      for (const vw of [320, 360, 412]) {
        await page.setViewport({ width: vw, height: 695, deviceScaleFactor: 1 });
        await sleep(400);
        const g2 = await page.evaluate(`(() => { ${VIS}
          const R = s => { const e = host.querySelector(s); if (!e || e.offsetParent === null) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) }; };
          const head = R('.step-h'), word = R('.tr-word'), hint = R('.mic-hint');
          const ov = (a, b) => !!a && !!b && a.top < b.bottom - 1 && b.top < a.bottom - 1;
          return { vw: innerWidth, head, word, hint, headOnWord: ov(head, word), headClipped: !!head && head.h < 18, wordOnHint: ov(word, hint) };
        })()`);
        check(`${tag}@w${vw}: عنوان الخطوة مش فوق الكلمة الكبيرة`, !g2.headOnWord && !g2.headClipped, g2);
        await page.screenshot({ path: path.join(OUT, tag + '-top-' + vw + '.png') }).catch(() => {});
      }
      await page.setViewport({ width: 360, height: 665, deviceScaleFactor: 1 });
      await sleep(300);
      await page.evaluate(`(() => { ${VIS} const b = host.querySelector('.mic-more-btn'); if (b) b.click(); })()`).catch(() => {});
      const stars1 = await page.evaluate(() => +(window.App && App.state && App.state.stars) || 0);
      check(`${tag}: نطق غلط بيقول «جرّب تاني»`, /جرّب تاني|مش سامعك|قربت/.test(failState.hint), failState);
      check(`${tag}: نطق غلط مبياخدش نجمة`, stars1 === stars0, { stars0, stars1 });
      /* القاعدة الجديدة: النطق مش إجباري — «التالي» مفتوح دايمًا. الفحص بقى على اللي بيهم:
         النطق الغلط ميديش نجمة وميعملش انتقال تلقائي ولا برافو. */
      /* القاعدة الحاكمة (١٧:٥١): «التالي» يفضل مقفول لحد ما ASR يقبل أو الطفل يدوس «قلتها ✓»،
         و«قلتها ✓» نفسها ممنوعة تبان قبل ١٠ ثواني أو محاولتين — عشان المايك مايتعداش بالتحايل. */
      check(`${tag}: نطق غلط: مفيش نجمة ومفيش انتقال تلقائي ومفيش برافو`, await page.evaluate((st) => {
        const d = document.querySelector('.step-dot.is-on');
        const pr = !!document.querySelector('.praise, .is-praise, .praise-card');
        return (d ? d.getAttribute('data-step') : null) === String(st + 1) && !pr;
      }, step), failState);
      /* ملاحظة: عدد المحاولات في الهارنس مش مضمون (الخطوة بتبدأ تسجيل لوحدها)،
         فـ«قلتها ✓» بتتقاس في tools/said10.mjs — هنا بنقيس بوابة «التالي» بس. */
      check(`${tag}: «التالي» مقفول لحد ما المايك يقبل أو «قلتها ✓»`, await page.evaluate(() => {
        const n = document.querySelector('.steps-foot .steps-next');
        return !!n && !!n.disabled;
      }), failState);
      /* ٢) نطق صح: برافو + نجمة + التالي يفتح */
      const right = (LESSONS.find(l => l[0] === book && l[1] === idx) || [])[2] || 'أ';
      /* نستنى المايك يرجع يتفعّل بعد المحاولة الغلط */
      for (let t = 0; t < 30; t++) { const ready = await page.evaluate(`(() => { ${VIS} const m = host.querySelector('.mic-round'); return !!m && !m.disabled; })()`); if (ready) break; await sleep(400); }
      await page.evaluate((w) => { window.__srSay = w; }, right);
      asrText = right; asrOK = true;
      await page.evaluate(`(() => { ${VIS} const m = host.querySelector('.mic-round'); if (m) m.click(); })()`).catch(() => {});
      let okHint = '';
      for (let t = 0; t < 30; t++) { await sleep(400); okHint = await page.evaluate(`(() => { ${VIS} return (host.querySelector('.mic-hint') || {}).textContent || ''; })()`); if (/برافو/.test(okHint)) break; }
      const afterOk = await page.evaluate(`(() => { const n = document.querySelector('.steps-foot .steps-next'); return n ? { vis: getComputedStyle(n).visibility, disabled: !!n.disabled } : null; })()`);
      check(`${tag}: «التالي» بان بعد النجاح`, !!afterOk && afterOk.vis === 'visible', afterOk);
      const stars2 = await page.evaluate(() => +(window.App && App.state && App.state.stars) || 0);
      check(`${tag}: نطق صح بيقول «برافو»`, /برافو/.test(okHint), { okHint });
      check(`${tag}: نطق صح بياخد نجمة`, stars2 > stars1, { stars1, stars2 });
      /* المايك لازم يقفل بعد المحاولة — ممنوع يفضل شغال في الخلفية */
      const micOpen = await page.evaluate(() => !!(window.Mic && Mic.active && Mic.active()));
      check(`${tag}: المايك اتقفل بعد المحاولة`, micOpen === false, { micOpen });
      /* بعد النجاح بثانيتين: المايك مقفول ومفيش عنصر معلّق تحته */
      await sleep(2000);
      const closed = await page.evaluate(`(() => { ${VIS}
        const live = host.querySelector('.mic-live'), sec = host.querySelector('.mic-sec'), send = host.querySelector('.mic-send');
        const vis2 = e => !!e && e.offsetParent !== null;
        return { active: !!(window.AudioRec && AudioRec.active && AudioRec.active()),
          listening: !!host.querySelector('.mic-round.is-listening'),
          liveShown: vis2(live), secShown: vis2(sec), sendShown: vis2(send) };
      })()`);
      check(`${tag}: المايك اتقفل بعد النجاح ومفيش عنصر معلّق`, closed.active === false && !closed.listening && !closed.liveShown && !closed.secShown && !closed.sendShown, closed);
      await page.screenshot({ path: path.join(OUT, tag + '-mic-closed.png') }).catch(() => {});
      await page.screenshot({ path: path.join(OUT, tag + '-mic-ok.png') }).catch(() => {});
      await page.evaluate(() => { window.__srSay = null; });
    }
    if (step === 1 && adv.disabled) {
      /* خطوة النطق: الطفل بيدوس المايك — أي محاولة (حتى الخطأ) بتفتح التالي */
      await page.evaluate(`(() => { ${VIS} const m = host.querySelector('.mic-round'); if (m) m.click(); })()`).catch(() => {});
      for (let t = 0; t < 14 && adv.disabled; t++) { await sleep(500); adv = await readNext(); }
    }
    for (let t = 0; t < 6 && adv.disabled; t++) { await sleep(500); adv = await readNext(); }
    /* الخطوة الأخيرة: الزرار اسمه «خلّص الدرس» ومقفول عن قصد لحد آخر سؤال مراجعة (v465) */
    const lastStep = /خلّص الدرس/.test(String(adv.label || ''));
    check(`${tag}: زر التالي اتفتح بعد عمل الخطوة`, !adv.disabled || lastStep, { label: adv.label, lock: adv.lock, lastStep });
    if (!adv.disabled) {
      await page.evaluate(`(() => { const nx = document.querySelector('.steps-foot .steps-next'); if (nx) nx.click(); })()`).catch(() => {});
      await sleep(step === 4 ? 2600 : 1100);
      const after = await page.evaluate(() => { const d = document.querySelector('.step-dot.is-on'); return { dot: d ? d.getAttribute('data-step') : null, hash: location.hash }; });
      if (step < 4) check(`${tag}: «التالي» قدّم للخطوة ${step + 2}`, after.dot === String(step + 2), after);
      else if (book === LESSONS[LESSONS.length - 1][0] && idx === LESSONS[LESSONS.length - 1][1]) {
        /* آخر درس: «خلّص الدرس» لازم يوصل لشاشة النهاية بالنجوم */
        const dn = await page.evaluate(() => {
          const s = document.querySelector('.done-screen');
          const txt = s ? (s.innerText || '').replace(/\s+/g, ' ').trim() : '';
          const emo = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
          const st = s ? s.querySelector('.done-stars') : null;
          const stT = st ? (st.textContent || '').trim() : null;
          return { hash: location.hash, has: !!s, txt: txt.slice(0, 140), stars: stT,
            zero: !!stT && /(^|\D)0(\D|$)/.test(stT), emoji: s ? emo.test(txt) : false,
            aud: (window.__aud || []).filter(a => a.ev === 'play').map(a => a.src) };
        });
        check('النهاية: شاشة «برافو» ظهرت بعد خلّص الدرس', dn.hash === '#/done' && dn.has, { hash: dn.hash, txt: dn.txt });
        check('النهاية: نجوم ظاهرة ومفيش «٠ نجمة»', !!dn.stars && !dn.zero, { stars: dn.stars });
        check('النهاية: مفيش إيموجي في نص الشاشة', !dn.emoji, { txt: dn.txt });
        await page.screenshot({ path: path.join(OUT, 'done.png') }).catch(() => {});
      }
    }
    };
    if (step !== 3 && step !== 4) await doAdvance();

    /* ---------- خطوة اللعب: التلات ألعاب بالترتيب (وصّل · اسمع واختار · ابني الكلمة) ---------- */
    if (step === 3) {
      const nextRect = () => page.evaluate(`(() => { ${VIS}
        const nx = document.querySelector('.steps-foot .steps-next');
        if (!nx) return null;
        const r = nx.getBoundingClientRect();
        return { h: Math.round(r.height), bottom: Math.round(r.bottom), gap: Math.round(innerHeight - r.bottom), inView: r.bottom <= innerHeight + 1 }; })()`);
      const gstate = () => page.evaluate(`(() => { ${VIS} if (!host) return { kind: 'none' };
        if (document.querySelector('.cel-overlay')) return { kind: 'celeb' };
        if (host.querySelector('.result')) return { kind: 'result' };
        if (host.querySelector('.balloon-field')) return { kind: 'balloons' };
        if (host.querySelector('.match-grid')) return { kind: 'match' };
        if (host.querySelector('.letter-pool')) return { kind: 'build' };
        if (host.querySelector('.opts')) return { kind: 'find' };
        return { kind: 'wait' }; })()`);
      /* تقاطع مستطيل «التالي» مع أي عنصر تفاعلي في الخطوة = FAIL */
      const overlap = () => page.evaluate(`(() => { ${VIS}
        const nx = document.querySelector('.steps-foot .steps-next');
        const body = document.querySelector('.steps-body');
        if (!nx || !host || !body) return null;
        const r = nx.getBoundingClientRect(), br = body.getBoundingClientRect();
        const bad = [];
        [...host.querySelectorAll('button, .opt, .pool-btn, .slot, .match-tile, canvas')].forEach(el => {
          if (!vis(el)) return;
          if (nx.contains(el) || el.closest('.steps-foot')) return;
          const b = el.getBoundingClientRect();
          /* الجزء الظاهر فعلاً = تقاطع العنصر مع صندوق السكرول (اللي برّه مخفي) */
          const top = Math.max(b.top, br.top), bottom = Math.min(b.bottom, br.bottom);
          const left = Math.max(b.left, br.left), right = Math.min(b.right, br.right);
          if (bottom <= top || right <= left) return;
          if (bottom > r.top + 1 && top < r.bottom - 1 && right > r.left + 1 && left < r.right - 1) {
            bad.push({ cls: (el.className || '').toString().slice(0, 24), txt: (el.textContent || '').trim().slice(0, 10), top: Math.round(top), bottom: Math.round(bottom) });
          }
        });
        return { btnTop: Math.round(r.top), bad: bad.slice(0, 4), n: bad.length }; })()`);
      const seenFind = new Set(), seenBuild = new Set();
      /* الشكل: طفل ٥ سنين مش هيعمل سكرول جوّه كارت — لازم كل حاجة في شاشة واحدة */
      const fit = () => page.evaluate(`(() => { ${VIS}
        const body = document.querySelector('.steps-body');
        const out = [];
        if (host) [...host.querySelectorAll('.pool-btn,.slot,.opt,.steps-next,.prompt .btn.sun,.play-cont')].forEach(el => {
          if (!vis(el)) return;
          const r = el.getBoundingClientRect();
          if (r.bottom > innerHeight + 1 || r.top < 0) out.push({ cls: (el.className || '').toString().slice(0, 18), bottom: Math.round(r.bottom) });
        });
        return { scrollH: body ? body.scrollHeight : null, clientH: body ? body.clientHeight : null,
          needScroll: body ? body.scrollHeight > body.clientHeight + 4 : null,
          poolVisible: host ? [...host.querySelectorAll('.pool-btn')].filter(vis).length : 0,
          slotsVisible: host ? [...host.querySelectorAll('.slot')].filter(vis).length : 0,
          outside: out.slice(0, 4) }; })()`);
      const roundNo = () => page.evaluate(`(() => { const r = document.querySelector('.round bdi'); return r ? r.textContent.trim() : ''; })()`);
      const waitRound = async (before, n) => { for (let t = 0; t < (n || 16); t++) { await sleep(260); const x = await roundNo(); if (x !== before) return x; } return before; };
      for (let gi = 1; gi <= 2; gi++) {
        const gtag = `${tag}-g${gi}`;
        let g0 = { kind: 'wait' };
        for (let t = 0; t < 24; t++) { g0 = await gstate(); if (!['wait', 'none'].includes(g0.kind)) break; await sleep(400); }
        if (['wait', 'none'].includes(g0.kind)) {
          g0.diag = await page.evaluate(() => {
            const pb = document.querySelector('.step-node .ge-host') || document.querySelector('.ge-host');
            const box = document.querySelector('.play-box') || (pb && pb.parentNode);
            return { hasHost: !!pb, hostKids: pb ? pb.children.length : -1, prog: (document.querySelector('.play-seq') || {}).textContent || '',
              seqFlag: !!(box && box.__seq), lg: window.__lessonGame || null,
              stepNodes: [...document.querySelectorAll('.step-node')].filter(e => e.offsetParent).length };
          });
        }
        check(`${gtag}: اللعبة ${gi} ظهرت`, ['balloons', 'match', 'find', 'build'].includes(g0.kind), g0);
        if (!['balloons', 'match', 'find', 'build'].includes(g0.kind)) break;
        if (g0.kind === 'balloons') {
          /* لعبة البالونات: نضرب البالونة الصح ٣ جولات */
          const tgt = await page.evaluate(() => (window.__lessonGame || {}).target || '');
          let okRounds = 0;
          for (let rr = 0; rr < 3; rr++) {
            let clicked = false;
            for (let t = 0; t < 12; t++) {
              clicked = await page.evaluate((t2) => {
                const bs = [...document.querySelectorAll('.balloon')];
                const b = bs.find(x => (x.getAttribute('data-letter') || (x.textContent || '').trim()) === t2 && !x.classList.contains('is-done'));
                if (b) { b.click(); return true; }
                return false;
              }, tgt);
              if (clicked) break;
              await sleep(300);
            }
            if (clicked) okRounds++;
            await sleep(900);
          }
          check(`${gtag}: البالونات اتلعبت (${okRounds}/3 جولات)`, okRounds === 3, { tgt, okRounds });
          for (let t = 0; t < 12; t++) { await sleep(400); const g = await gstate(); if (g.kind !== 'balloons') break; }
          continue;
        }
        let nR = await nextRect();
        check(`${gtag}: التالي جوّه الشاشة أثناء اللعب (${g0.kind})`, !!nR && nR.inView && nR.gap >= 8, nR);
        const ov0 = await overlap();
        check(`${gtag}: مفيش عنصر تفاعلي متداخل مع شريط التالي`, !!ov0 && ov0.n === 0, ov0);
        const f0 = await fit();
        check(`${gtag}: صفر سكرول جوّه الكارت`, f0.needScroll === false, f0);
        check(`${gtag}: مفيش عنصر تفاعلي برّه الشاشة`, f0.outside.length === 0, f0);
        if (g0.kind === 'build') check(`${gtag}: حروف السحب كلها ظاهرة`, f0.poolVisible > 0, f0);
        if (g0.kind === 'match') {
          const tiles = await page.evaluate(`(() => { ${VIS}
            const words = [...host.querySelectorAll('.match-word')];
            const emo = /[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u;
            return { pairs: words.length, imgs: words.filter(w => w.querySelector('img.mw-pic')).length,
              emoji: words.filter(w => emo.test(w.textContent || '')).length,
              letterEmoji: [...host.querySelectorAll('.match-letter')].filter(w => emo.test(w.textContent || '')).length }; })()`);
          check(`${gtag}: «وصّل» كلماتها صور حقيقية`, tiles.pairs > 0 && tiles.imgs === tiles.pairs, tiles);
          check(`${gtag}: «وصّل» مفيش إيموجي`, tiles.emoji === 0 && tiles.letterEmoji === 0, tiles);
          /* التوصيل بقى بالسحب: بنسحب فعليًا بالماوس من الحرف للصورة */
          for (let pi = 0; pi < tiles.pairs; pi++) {
            const box = await page.evaluate(`(() => { ${VIS} const l = host.querySelector('.match-letter[data-pair="${pi}"]');
              const w = host.querySelector('.match-word[data-pair="${pi}"]');
              if (!l || !w) return null;
              const a = l.getBoundingClientRect(), b = w.getBoundingClientRect();
              return { ax: a.left + a.width / 2, ay: a.top + a.height / 2, bx: b.left + b.width / 2, by: b.top + b.height / 2 }; })()`);
            if (!box) continue;
            await page.mouse.move(box.ax, box.ay); await page.mouse.down(); await sleep(90);
            for (let st = 1; st <= 6; st++) { await page.mouse.move(box.ax + (box.bx - box.ax) * st / 6, box.ay + (box.by - box.ay) * st / 6); await sleep(45); }
            await page.mouse.up(); await sleep(520);
          }
          const dn = await page.evaluate(`(() => { ${VIS} return { ok: host ? host.querySelectorAll('.match-tile.is-ok').length : 0 }; })()`);
          check(`${gtag}: «وصّل» اتلعبت كل الأزواج`, tiles.pairs > 0 && dn.ok >= tiles.pairs, dn);
          for (let t = 0; t < 24; t++) {
            const has = await page.evaluate(`(() => !!document.querySelector('.play-cont') || !![...document.querySelectorAll('.step-node')].filter(el => el && getComputedStyle(el).display !== 'none').map(el => el.querySelector('.result')).filter(Boolean).length)()`);
            if (has) break;
            await sleep(250);
          }
        } else if (g0.kind === 'find') {
          for (let rr = 0; rr < 5; rr++) {
            const rd = await page.evaluate(`(() => { ${VIS} if (!host) return null;
              const q = host.querySelector('.q');
              const btns = [...host.querySelectorAll('button.opt')].filter(b => vis(b));
              return { q: q ? q.textContent.trim() : null, opts: btns.map(b => (b.textContent || '').trim()),
                imgs: btns.map(b => (b.querySelector('img') || {}).getAttribute ? (b.querySelector('img').getAttribute('src') || '') : ''),
                target: host.getAttribute('data-target') }; })()`).catch(() => null);
            if (!rd || !rd.opts.length) break;
            /* القاعدة الملزمة: هدف كل جولة من حرف الدرس نفسه (التكرار مسموح ومقصود) */
            const norm = t => String(t || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').trim();
            const mq = /«(.+?)»/.exec(rd.q || '');
            const qLetter = norm(mq ? mq[1] : rd.q).charAt(0);
            const lessonLetter = norm(LESSONS.find(L => L[0] === book && L[1] === idx)[2] || '').charAt(0);
            check(`${gtag}: «اسمع واختار» جولة ${rr + 1} هدفها من حرف الدرس`, qLetter === lessonLetter, { q: rd.q, qLetter, lessonLetter });
            seenFind.add((rd.q || '') + '|' + rd.opts.slice().sort().join(','));
            check(`${gtag}: «اسمع واختار» جولة ${rr + 1} مفيش إيموجي`, !EMOJI.test((rd.q || '') + ' ' + rd.opts.join(' ')), { q: rd.q, opts: rd.opts });
            if (rd.imgs.some(Boolean)) check(`${gtag}: «اسمع واختار» جولة ${rr + 1} خياراتها صور حقيقية`, rd.imgs.filter(Boolean).every(x => /word-/.test(x)), rd.imgs);
            const promptImg = await page.evaluate(`(() => { ${VIS} return !!(host && host.querySelector('.prompt-pic img, .big-emoji')); })()`);
            if (rd.imgs.some(Boolean)) check(`${gtag}: جولة صور الكارت نص بس (مفيش صورة إجابة)`, promptImg === false, { promptImg });
            /* جولة صور: الخيارات صور بدون نص، فبنختار بالصورة الصح بتاعة حرف السؤال */
            const picWant = rd.imgs.some(Boolean)
              ? await page.evaluate((t) => { try { return (t && window.wordImg) ? window.wordImg(t) : null; } catch (e) { return null; } }, rd.target).catch(() => null)
              : null;
            const pick = (picWant ? null : (rd.target && rd.opts.includes(rd.target) ? rd.target : rd.opts[0]));
            await page.evaluate((arg) => {
              const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
              const host2 = [...document.querySelectorAll('.step-node')].filter(vis)[0];
              if (!host2) return;
              const btns = [...host2.querySelectorAll('button.opt')];
              let b = null;
              if (arg && arg.src) {
                b = btns.find(x => { const im = x.querySelector('img'); return im && im.getAttribute('src') === arg.src; });
                if (!b) {
                  const bl = (c) => { try { return window.baseLetter ? window.baseLetter(c) : c; } catch (e) { return c; } };
                  const keys = (window.WORD_KEY ? Object.keys(window.WORD_KEY).filter(L => bl(L) === bl(arg.target)).map(L => window.WORD_KEY[L]) : []);
                  b = btns.find(x => { const im = x.querySelector('img'); const m = im && (im.getAttribute('src') || '').match(/word-([a-z0-9]+)-600/); return !!(m && keys.indexOf(m[1]) >= 0); });
                }
              } else {
                b = btns.find(x => (x.textContent || '').trim() === arg.text);
              }
              b = b || btns[0];
              if (b) b.click();
            }, picWant ? { src: picWant, target: rd.target } : { text: pick }).catch(() => {});
            await waitRound(await roundNo());
          }
        } else {
          /* «ابني الكلمة»: نلعبها من جوّه الصفحة (حلقة واحدة) — القراءة والدوس
             في نفس السياق، فمفيش تأخير يخلّي الجولة تتغيّر تحت إيدنا */
          await page.evaluate(async () => {
            const sleep = ms => new Promise(r => setTimeout(r, ms));
            const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
            window.__buildLog = [];
            window.__bSig = null; window.__bTried = {};
            for (let guard = 0; guard < 90; guard++) {
              const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
              if (!host) break;
              if (host.querySelector('.result')) break;
              const slots = [...host.querySelectorAll('.slot')];
              if (!slots.length) { await sleep(200); continue; }
              const pool = [...host.querySelectorAll('.pool-btn')];
              const sig = pool.map(x => (x.textContent || '').trim()).sort().join('') + '/' + slots.length;
              if (window.__bSig !== sig) {
                window.__bSig = sig; window.__bTried = {};
                const img = host.querySelector('.prompt-pic img');
                window.__buildLog.push({ sig, slots: slots.length, img: img ? (img.getAttribute('src') || '').split('/').pop() : null,
                  emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test((host.querySelector('.prompt') || {}).textContent || '') });
              }
              /* الخانات بتتملى من اليمين (العربية) — أول خانة فاضية من اليمين */
              let pos = -1;
              for (let qi = slots.length - 1; qi >= 0; qi--) { if (!slots[qi].classList.contains('filled')) { pos = qi; break; } }
              if (pos < 0) { await sleep(260); continue; }
              const tried = window.__bTried[pos] = window.__bTried[pos] || [];
              const b = [...host.querySelectorAll('.pool-btn')].filter(x => !x.classList.contains('used') && !x.classList.contains('is-wrong') && tried.indexOf((x.textContent || '').trim()) < 0)[0];
              if (!b) { await sleep(260); continue; }
              tried.push((b.textContent || '').trim());
              b.click();
              await sleep(760);
            }
          });
          const bl = await page.evaluate(() => window.__buildLog || []);
          const sigs = bl.map(x => x.sig);
          check(`${gtag}: «ابني الكلمة» ${bl.length} جولة`, bl.length >= 3, sigs);
          check(`${gtag}: «ابني الكلمة» كل جولة كلمة مختلفة`, new Set(sigs).size === sigs.length, sigs);
          check(`${gtag}: «ابني الكلمة» مفيش إيموجي`, bl.every(x => x.emoji === false), bl.map(x => x.emoji));
          const bres = await page.evaluate(`(() => { ${VIS} if (!host) return null; const s = [...host.querySelectorAll('.slot')]; return { filled: s.filter(x => x.classList.contains('filled')).length, slots: s.length, result: !!host.querySelector('.result') }; })()`);
          check(`${gtag}: «ابني الكلمة» خلصت لشاشة النتيجة`, !!bres && bres.result, bres);
        }
        let gR = { kind: 'wait' };
        for (let t = 0; t < 20; t++) { gR = await gstate(); if (gR.kind === 'result' || gR.kind !== g0.kind) break; await sleep(400); }
        /* «وصّل» بتنقل للعبة اللي بعدها من غير شاشة نتيجة — النتيجة مطلوبة للألعاب اللي بعدها بس */
        if (g0.kind === 'match') check(`${gtag}: «وصّل» خلصت وانتقلت`, gR.kind !== 'match', gR);
        else check(`${gtag}: شاشة نتيجة اللعبة ${gi}`, gR.kind === 'result' || gR.kind === 'celeb', gR);
        nR = await nextRect();
        check(`${gtag}: التالي جوّه الشاشة على شاشة النتيجة`, !!nR && nR.inView && nR.gap >= 8, nR);
        const ovR = await overlap();
        check(`${gtag}: شاشة النتيجة مفيش تداخل مع التالي`, !!ovR && ovR.n === 0, ovR);
        const fR = await fit();
        check(`${gtag}: كارت النتيجة صفر سكرول`, fR.needScroll === false, fR);
        if (g0.kind !== 'match') {
          const cont = await page.evaluate(`(() => { const c = document.querySelector('.play-cont') || document.querySelector('.celeb-go'); if (!c) return null; const r = c.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), full: r.top >= 0 && r.bottom <= innerHeight + 1 }; })()`);
          check(`${gtag}: زر «كمّل» ظاهر كامل`, !!cont && cont.full, cont);
        }
        await page.screenshot({ path: path.join(OUT, gtag + '-result.png') }).catch(() => {});
        await page.evaluate(`(() => { const b = document.querySelector('.play-cont') || document.querySelector('.celeb-go'); if (b) b.click(); })()`).catch(() => {});
        await sleep(1000);
      }
      let starred = null;
      for (let t = 0; t < 20; t++) {
        starred = await page.evaluate(`(() => { const s = document.querySelector('.play-star'); if (s && s.offsetParent) return (s.textContent || '').replace(/\\s+/g, ' ').trim(); const ov = document.querySelector('.cel-overlay'); if (ov) { const t = ov.querySelector('.celeb-title'), sb = ov.querySelector('.celeb-sub'); return ((t ? t.textContent : '') + ' ' + (sb ? sb.textContent : '')).replace(/\\s+/g, ' ').trim(); } return null; })()`);
        if (starred) break;
        await sleep(400);
      }
      check(`${tag}: «خلصت التلات ألعاب» ظهرت`, !!starred, { starred });
      const nEnd = await nextRect();
      check(`${tag}: التالي جوّه الشاشة بعد التلات ألعاب`, !!nEnd && nEnd.inView && nEnd.gap >= 8, nEnd);
      await page.screenshot({ path: path.join(OUT, tag + '-after-games.png') }).catch(() => {});
      await page.evaluate(`(() => { const b = document.querySelector('.celeb-go'); if (b) b.click(); })()`).catch(() => {});
      await sleep(1200);
      await doAdvance();
    }

    /* ---------- خطوة المراجعة ---------- */
    if (step === 4) {
      const seenR = new Set();
      for (let rr = 0; rr < 4; rr++) {
        const kind = await page.evaluate(`(() => { ${VIS} if (!host) return null;
          if (host.querySelector('.quiz-host')) return 'quiz'; if (host.querySelector('.rv-opts')) return 'rv'; return 'other'; })()`);
        if (kind === 'rv') {
          const opts = await page.evaluate(`(() => { ${VIS} return [...host.querySelectorAll('.rv-opt')].map(b => (b.textContent || '').trim()); })()`);
          check(`${tag}: سؤال المراجعة ظاهر`, opts.length >= 2, opts);
          check(`${tag}: سؤال المراجعة مفيش إيموجي`, !opts.some(o => EMOJI.test(o)), opts);
          for (let oi = 0; oi < opts.length; oi++) {
            const doneOk = await page.evaluate(`(() => { ${VIS}
              const bs = [...host.querySelectorAll('.rv-opt')].filter(b => !b.disabled);
              if (!bs.length) return 'locked';
              bs[0].click(); return !!host.querySelector('.rv-ok'); })()`).catch(() => 'err');
            await sleep(700);
            const okNow = await page.evaluate(`(() => { ${VIS} return !!host.querySelector('.rv-ok'); })()`);
            if (okNow) { check(`${tag}: المراجعة اتجاوبت`, true, { okNow }); break; }
          }
          break;
        }
        if (kind === 'quiz') {
          const rd = await page.evaluate(`(() => { ${VIS}
            const q = host.querySelector('.quiz-p'); const box = host.querySelector('.quiz-q');
            const opts = [...host.querySelectorAll('.quiz-o')].map(b => (b.textContent || '').trim());
            return { q: q ? q.textContent.trim() : null, opts, answer: box ? box.getAttribute('data-answer') : null,
              start: !!host.querySelector('.quiz-start') }; })()`).catch(() => null);
          if (!rd) break;
          if (rd.start) { await page.evaluate(`(() => { ${VIS} const b = host.querySelector('.quiz-start'); if (b) b.click(); })()`).catch(() => {}); await sleep(900); continue; }
          if (!rd.opts.length) break;
          const key = (rd.q || '') + '|' + rd.opts.slice().sort().join(',');
          check(`${tag}: سؤال المراجعة ${rr + 1} مش مكرر`, !seenR.has(key), { q: rd.q, opts: rd.opts });
          seenR.add(key);
          check(`${tag}: سؤال المراجعة ${rr + 1} مفيش إيموجي`, !EMOJI.test((rd.q || '') + ' ' + rd.opts.join(' ')), { q: rd.q });
          const pick = rd.answer && rd.opts.includes(rd.answer) ? rd.answer : rd.opts[0];
          await page.evaluate((p2) => {
            const vis = el => el && getComputedStyle(el).display !== 'none';
            const host2 = [...document.querySelectorAll('.step-node')].filter(vis)[0];
            const b = [...host2.querySelectorAll('.quiz-o')].find(x => (x.textContent || '').trim() === p2);
            if (b) b.click();
          }, pick).catch(() => {});
          await sleep(900);
          continue;
        }
        break;
      }
      await doAdvance();
    }
  }
}
await browser.close();
if (server) server.kill();
const report = { at: new Date().toISOString(), url: URL_BASE, failures, checks: results.length, results };
fs.writeFileSync(path.join(OUT, 'playthrough.json'), JSON.stringify(report, null, 1));
console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'} — ${results.length} فحص، ${failures} فشل.`);
process.exit(failures === 0 ? 0 : 1);
