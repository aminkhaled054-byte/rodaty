/* قياس درس حرف على مقاس معيّن — للمراجعة المستقلة.
   الاستخدام:  node tools/verify-letter.mjs <book> <index> <width> <height>
   مثال:       node tools/verify-letter.mjs kg1-ar-letters 0 360 791

   بيطبع لكل خطوة:
     cardH      ارتفاع الكارت (px)
     overV      أقصى تعدية رأسية تحت حد الكارت (px) — لازم ٠
     overH      أقصى تعدية أفقية برّه الشاشة (px) — لازم ٠
     scrollOver عدد العناصر اللي محتواها أوسع من صندوقها — لازم ٠
     docOverX   تجاوز عرض الصفحة (px) — لازم ٠
     btns       كل الأزرار الظاهرة في الشاشة وقت الخطوة
     au         الأصوات اللي اتطلبت (play/seq) وقت فتح الخطوة

   ملاحظات قياس (اتعلمناها بالغلط قبل كده):
   - القياس على الحاوية بس بيضلّل: «اسمع تاني» بيتنقل لشريط تحت الكارت (.steps-extra).
   - الأرقام من عناصر مخفية = ٠ كاذب: بنفلتر بـ offsetParent.
   - لازم نفتح الدرس بعد درس تاني كمان: بعض العيوب بتظهر بس في التنقّل (v1009). */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';

const CHROME = '/opt/google/chrome/chrome';
const PORT = 9241;
const BASE = 'http://127.0.0.1:' + PORT;
const [book = 'kg1-ar-letters', idx = '0', w = '360', h = '791'] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(900);
const br = await puppeteer.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
});
const page = await br.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
await page.goto(BASE + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await sleep(2600);

/* شاشة الضيف */
for (let g = 0; g < 4; g++) {
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')]
      .find(x => /كضيف|كمّل|تخطى|من غير/.test((x.textContent || '').trim()) && x.offsetParent);
    if (b) { b.click(); return 1; }
    return 0;
  });
  if (!clicked) break;
  await sleep(600);
}

/* تسجيل كل نداء صوت */
await page.evaluate(() => {
  window.__au = [];
  const op = window.Voice.play.bind(window.Voice);
  const os = window.Voice.seq.bind(window.Voice);
  window.Voice.play = function (k, o) { window.__au.push('play:' + k); return op(k, o); };
  window.Voice.seq = function (l, o) { window.__au.push('seq:' + JSON.stringify(l)); return os(l, o); };
});

/* درس تاني الأول — عشان نمسك عيوب التنقّل */
await page.evaluate(() => { location.hash = '#/dars/kg1-ar-letters/0'; });
await sleep(2600);
await page.evaluate(() => { location.hash = '#/'; });
await sleep(900);

await page.evaluate(r => { location.hash = '#/dars/' + r; }, book + '/' + idx);
await sleep(3000);

const out = await page.evaluate(async () => {
  let W = window.__lessonSteps;
  for (let q = 0; q < 24 && !W; q++) { await new Promise(r => setTimeout(r, 250)); W = window.__lessonSteps; }
  if (!W) return { err: 'no __lessonSteps' };
  const n = W.__count();
  const rows = [];
  for (let k = 0; k < n; k++) {
    window.__au = [];
    W.__show(k);
    await new Promise(r => setTimeout(r, 1800));
    const c = [...W.querySelectorAll('.step-card')][k];
    if (!c) { rows.push({ k, err: 'no card' }); continue; }
    const cb = c.getBoundingClientRect();
    let overV = 0, overH = 0;
    [...c.querySelectorAll('*')].filter(e => e.offsetParent).forEach(e => {
      const r2 = e.getBoundingClientRect();
      if (r2.height > 0 && r2.bottom > cb.bottom + 2) overV = Math.max(overV, Math.round(r2.bottom - cb.bottom));
      if (r2.width > 0 && (r2.right > window.innerWidth + 1 || r2.left < -1)) {
        overH = Math.max(overH, Math.round(Math.max(r2.right - window.innerWidth, -r2.left)));
      }
    });
    const scrollOver = [...c.querySelectorAll('*')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).length;
    const btns = [...document.querySelectorAll('button')]
      .filter(b => b.offsetParent)
      .map(b => (b.textContent || '').trim().slice(0, 12));
    rows.push({
      k,
      head: ((c.querySelector('.step-h') || {}).textContent || '').trim().slice(0, 18),
      cardH: Math.round(cb.height),
      overV, overH, scrollOver,
      docOverX: Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth)),
      btns, au: window.__au.slice(0, 3)
    });
  }
  return { n, rows };
});

console.log(`== ${book}/${idx} @ ${w}x${h} — ${out.n || out.err} خطوات`);
(out.rows || []).forEach(r => console.log('  ' + JSON.stringify(r)));

await br.close();
srv.kill();
