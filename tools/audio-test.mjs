#!/usr/bin/env node
/* اختبار ميكانيكي لطبقة التسجيل (AudioRec) لوحدها: مايك وهمي، قياس، تسجيل، تشغيل، وقفل الستريم.
   التشغيل: node tools/audio-test.mjs */
import fs from 'fs';
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const PORT = 8907;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (d == null ? '' : ' · ' + JSON.stringify(d))); if (!ok) fails++; };

const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(1200);
const browser = await puppeteer.launch({
  executablePath: CHROME, protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
    '--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 665 });
await page.setRequestInterception(true);
page.on('request', r => { if (/sw\.js/.test(r.url())) return r.abort().catch(() => {}); r.continue().catch(() => {}); });
await page.goto('http://127.0.0.1:' + PORT + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await sleep(2500);
/* التطبيق ممكن يعمل redirect لصفحة تانية — بنحمّل الموديول لو مش موجود */
if (!(await page.evaluate(() => !!window.AudioRec))) {
  try { await page.addScriptTag({ url: '/audio-rec.js?v=' + Date.now() }); } catch (e) {}
}
await page.waitForFunction('!!window.AudioRec', { timeout: 15000 });

check('الموديل محمّل: AudioRec موجود', await page.evaluate(() => !!window.AudioRec));
const mime = await page.evaluate(() => window.AudioRec.pickMime());
check('فيه صيغة تسجيل مدعومة على المتصفح ده', !!mime, { mime });

/* تسجيل ثانيتين بمايك وهمي + قياس المستوى */
const rec = await page.evaluate(async () => {
  const levels = [];
  const st = await AudioRec.start({ maxMs: 2000, onLevel: v => levels.push(v) });
  if (!st.ok) return { error: st.error };
  await new Promise(r => setTimeout(r, 2000));
  const activeDuring = AudioRec.active();
  const out = await AudioRec.stop();
  return {
    activeDuring, levels: levels.length, maxLevel: Math.max.apply(null, levels.concat([0])),
    ms: out.ms, peak: +(out.peak || 0).toFixed(4), voicedMs: out.voicedMs,
    wavBytes: Math.round(((out.wav || '').length) * 0.75), wavHead: (out.wav || '').slice(0, 0),
    hasUrl: !!out.url, activeAfter: AudioRec.active()
  };
});
check('التسجيل بدأ والستريم كان مفتوح', !rec.error && rec.activeDuring === true, rec);
check('مقياس الصوت اتحرك (مستوى حقيقي من المايك)', rec.maxLevel > 0.05 && rec.levels > 20, { maxLevel: rec.maxLevel, samples: rec.levels });
check('wav اتبنى بحجم كافٍ للسيرفر (>10KB)', rec.wavBytes > 10000, { wavBytes: rec.wavBytes });
check('الستريم اتقفل بعد التسجيل', rec.activeAfter === false, { activeAfter: rec.activeAfter });
check('فيه تسجيل جاهز للتشغيل', rec.hasUrl === true, { hasUrl: rec.hasUrl });
const played = await page.evaluate(() => window.AudioRec.play());
check('«اسمع نفسك» بيشغّل التسجيل فعلاً', played === true, { played });
const wavHead = await page.evaluate(async () => {
  const out = await AudioRec.start({ maxMs: 800 });
  if (!out.ok) return 'start-failed';
  await new Promise(r => setTimeout(r, 700));
  const r2 = await AudioRec.stop();
  const bin = atob((r2.wav || '').slice(0, 16));
  return bin.slice(0, 4) + '|' + bin.slice(8, 12);
});
check('الصيغة wav صحيحة (RIFF|WAVE)', wavHead === 'RIFF|WAVE', { wavHead });

await browser.close();
srv.kill();
console.log(fails ? ('FAIL — ' + fails + ' فشل') : 'PASS — طبقة التسجيل سليمة');
process.exit(fails ? 1 : 0);
