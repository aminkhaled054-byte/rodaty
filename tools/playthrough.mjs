#!/usr/bin/env node
/* اختبار تشغيل كامل للتطبيق (headless) — بيشتغل لوحده ومش محتاج أي تدخل.
   التشغيل: node tools/playthrough.mjs [--url http://127.0.0.1:8899] [--out test-artifacts]
   بيخرج بكود ١ لو أي شرط وقع، وبيكتب تقرير JSON + سكرين لكل خطوة.
   المحرّك: puppeteer-core + Chrome المحلي (نفس اللي بيشتغل في البيئة دي). */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import puppeteer from '/tmp/wardtest/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const URL_BASE = arg('url', 'http://127.0.0.1:8899');
const OUT = arg('out', 'test-artifacts');
const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const KID = 'CH-ACD2B0';
const LESSONS = [['pre-letters', 0, 'أ'], ['pre-letters', 5, 'س']];

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
let failures = 0;
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail == null ? null : detail });
  if (!ok) failures++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail == null ? '' : ' · ' + JSON.stringify(detail)));
}

fs.mkdirSync(OUT, { recursive: true });
const server = spawn('python3', ['-m', 'http.server', new URL(URL_BASE).port || '8899'], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(1200);

const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 665, deviceScaleFactor: 1 });
await page.setRequestInterception(true);
page.on('request', r => {
  const u = r.url();
  if (/sw\.js/.test(u)) return r.abort().catch(() => {});
  if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: CORS, body: '' }).catch(() => {});
  if (/child\/login/.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ token: 't', child: { id: 'c9', name: 'حمزة', level: 'kg1', class_name: 'الفراشات' } }) }).catch(() => {});
  if (/\/api\//.test(u)) return r.respond({ status: 200, contentType: 'application/json', headers: CORS, body: '{}' }).catch(() => {});
  r.continue().catch(() => {});
});
await page.evaluateOnNewDocument(() => {
  try {
    localStorage.clear();
    /* تسجيل كل صوت: مين اتطلب، إمتى، وإمتى وقف */
    window.__aud = [];
    const now = () => Math.round(performance.now());
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const el = this;
      window.__aud.push({ t: now(), ev: 'play', src: String(el.src || '').split('/').pop().split('?')[0] });
      el.addEventListener('ended', () => window.__aud.push({ t: now(), ev: 'ended', src: String(el.src || '').split('/').pop().split('?')[0] }), { once: true });
      el.addEventListener('pause', () => window.__aud.push({ t: now(), ev: 'pause', src: String(el.src || '').split('/').pop().split('?')[0] }), { once: true });
      return play.apply(this, arguments);
    };
  } catch (e) {}
});

await page.goto(URL_BASE + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await sleep(4200);
await page.evaluate((k) => {
  const i = document.querySelector('#kid-entry input'); if (i) { i.value = k; i.dispatchEvent(new Event('input', { bubbles: true })); }
  const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click();
}, KID);
await sleep(3200);

for (const [book, idx, letter] of LESSONS) {
  await page.evaluate((r) => { try { App.go(r); } catch (e) { location.hash = r; } }, `#/dars/${book}/${idx}`);
  await sleep(1800);
  const playedThisStep = [];
  for (let step = 0; step < 5; step++) {
    if (step > 0) await page.evaluate(() => { window.__aud = []; });
    await page.evaluate((n) => { const w = document.querySelector('.steps'); if (w && w.__show) w.__show(n); }, step);
    await sleep(step === 0 ? 2200 : 1000);
    const m = await page.evaluate(() => {
      const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
      const nodes = [...document.querySelectorAll('.step-node')];
      const shown = nodes.filter(vis);
      const nx = [...document.querySelectorAll('.steps-foot .btn')].filter(vis).pop();
      const nr = nx ? nx.getBoundingClientRect() : null;
      const cv = document.querySelector('.tp-canvas');
      const bead = document.querySelector('.tp-guide-bead');
      const br = bead ? bead.getBoundingClientRect() : null;
      const cr = cv ? cv.getBoundingClientRect() : null;
      const mb = cv ? (cv.getAttribute('data-maskbox') || '').split(',').map(Number) : [];
      return {
        nodes: nodes.length, shown: shown.length,
        head: shown[0] ? (shown[0].innerText || '').replace(/\s+/g, ' ').slice(0, 60) : null,
        next: nr ? { h: Math.round(nr.height), bottom: Math.round(nr.bottom), inView: nr.bottom <= innerHeight + 1, gap: Math.round(innerHeight - nr.bottom) } : null,
        aud: (window.__aud || []).slice(),
        beads: cv ? cv.getAttribute('data-beads') : null,
        beadInside: (br && cr && mb.length === 4) ? ((br.left + br.width / 2 - cr.left) >= mb[0] && (br.left + br.width / 2 - cr.left) <= mb[2] && (br.top + br.height / 2 - cr.top) >= mb[1] && (br.top + br.height / 2 - cr.top) <= mb[3]) : null,
        beadRel: (br && cr) ? [Math.round(br.left + br.width / 2 - cr.left), Math.round(br.top + br.height / 2 - cr.top)] : null,
        opts: document.querySelectorAll('.opt').length,
        gameBtns: shown[0] ? [...shown[0].querySelectorAll('button')].map(b => (b.textContent || '').trim()).filter(Boolean).length : 0
      };
    });
    const tag = `${book}${idx}-s${step}`;
    check(`${tag}: كارت واحد ظاهر`, m.shown === 1, { shown: m.shown, of: m.nodes });
    check(`${tag}: زر التالي جوّه الشاشة`, !!m.next && m.next.inView, m.next);
    playedThisStep.push(...m.aud.filter(a => a.ev === 'play' && !/^ui-/.test(a.src)).map(a => a.src));
    if (step === 0) check(`${tag}: خطوة «اسمع» فيها صوت`, m.aud.some(a => a.ev === 'play' && !/^ui-/.test(a.src)), { aud: m.aud.map(a => a.ev + ':' + a.src) });
    if (step === 2) {
      check(`${tag}: مسار الكتابة موجود`, Number(m.beads) > 0, { beads: m.beads });
      check(`${tag}: البيليه جوّه الحبر`, m.beadInside === true, { beadInside: m.beadInside });
    }
    await page.screenshot({ path: path.join(OUT, tag + '.png') }).catch(() => {});
    // الألعاب: نجاوب صح لو فيه خيارات
    if (step === 3 || step === 4) {
      /* جولات اللعبة: نسجّل السؤال والخيارات، ونتأكد مفيش تكرار ومفيش إيموجي */
      const seenQ = new Set();
      const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
      for (let rr = 0; rr < 3; rr++) {
        let rd = null;
        try {
          rd = await page.evaluate(() => {
            const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
            const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
            if (!host) return null;
            const q = host.querySelector('.q');
            const btns = [...host.querySelectorAll('button')].filter(b => vis(b) && (b.textContent || '').trim());
            return { q: q ? q.textContent.trim() : null,
              opts: btns.map(b => (b.textContent || '').trim()),
              imgs: [...host.querySelectorAll('button img')].map(i => i.getAttribute('src') || ''),
              target: host.getAttribute('data-target') };
          });
        } catch (eRd) { break; }
        if (!rd || !rd.opts.length) break;
        const key = (rd.q || '') + '|' + rd.opts.slice().sort().join(',');
        check(`${tag}: جولة ${rr + 1} مش مكررة`, !seenQ.has(key), { q: rd.q, opts: rd.opts });
        seenQ.add(key);
        if (rd.imgs.length) {
          check(`${tag}: خيارات الجولة ${rr + 1} صور word- حقيقية`, rd.imgs.every(s => /word-/.test(s)), rd.imgs);
        } else if (rd.opts.some(o => emojiRe.test(o))) {
          check(`${tag}: جولة ${rr + 1} فيها إيموجي بدل صورة`, false, rd.opts);
        }
        const pick = rd.target && rd.opts.includes(rd.target) ? rd.target : rd.opts[0];
        await page.evaluate((p2) => {
          const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
          const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
          const b = [...host.querySelectorAll('button')].find(x => (x.textContent || '').trim() === p2);
          if (b) b.click();
        }, pick).catch(() => {});
        await sleep(1500);
      }
      for (let r = 0; r < 5; r++) {
        let round = null;
        try { round = await page.evaluate((L) => {
          const vis = el => el && getComputedStyle(el).display !== 'none';
          const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
          if (!host) return null;
          const q = host.querySelector('.q');
          const btns = [...host.querySelectorAll('button')].filter(b => vis(b) && (b.textContent || '').trim());
          const target = host.getAttribute('data-target');
          return { q: q ? q.textContent.trim() : null, opts: btns.map(b => (b.textContent || '').trim()), target, imgs: host.querySelectorAll('.opt img').length };
        }, letter); } catch (eR) { check(`${tag}: جولة ${r + 1} — الصفحة ردّت`, false, String(eR.message || eR).slice(0, 80)); break; }
        if (!round || !round.opts.length) break;
        results.push({ name: `${tag}: جولة ${r + 1}`, ok: true, detail: round });
        const pick = round.target && round.opts.includes(round.target) ? round.target : round.opts[0];
        await page.evaluate((p) => {
          const vis = el => el && getComputedStyle(el).display !== 'none';
          const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
          const b = [...host.querySelectorAll('button')].find(x => (x.textContent || '').trim() === p);
          if (b) b.click();
        }, pick);
        await sleep(1400);
      }
    }
  }
}

await browser.close();
server.kill();

const report = { at: new Date().toISOString(), url: URL_BASE, lessons: LESSONS.map(l => l.join('/')), failures, results };
fs.writeFileSync(path.join(OUT, 'playthrough.json'), JSON.stringify(report, null, 1));
console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'} — ${results.length} فحص، ${failures} فشل. التقرير: ${path.join(OUT, 'playthrough.json')}`);
process.exit(failures === 0 ? 0 : 1);
