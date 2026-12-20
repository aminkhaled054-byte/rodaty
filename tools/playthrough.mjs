#!/usr/bin/env node
/* اختبار تشغيل كامل (headless) — بيشتغل لوحده ومش محتاج تدخل.
   التشغيل: node tools/playthrough.mjs [--url http://127.0.0.1:8899] [--out test-artifacts]
   كود خروج ١ لو أي شرط وقع. بيطلع تقرير JSON + سكرين لكل خطوة.
   المحرّك: puppeteer-core + Chrome المحلي. */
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
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const results = []; let failures = 0;
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail == null ? null : detail });
  if (!ok) failures++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail == null ? '' : ' · ' + JSON.stringify(detail)));
}
fs.mkdirSync(OUT, { recursive: true });

const port = new URL(URL_BASE).port || '8899';
const server = spawn('python3', ['-m', 'http.server', port], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(1200);

const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 30000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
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
    window.__aud = [];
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
await sleep(4200);
await page.evaluate((k) => {
  const i = document.querySelector('#kid-entry input'); if (i) { i.value = k; i.dispatchEvent(new Event('input', { bubbles: true })); }
  const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click();
}, KID);
await sleep(3200);

const VIS = `const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0; const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];`;

for (const [book, idx] of LESSONS) {
  await page.evaluate((r) => { try { App.go(r); } catch (e) { location.hash = r; } }, `#/dars/${book}/${idx}`);
  await sleep(1600);
  for (let step = 0; step < 5; step++) {
    if (step > 0) await page.evaluate(() => { window.__aud = []; });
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
    if (step === 0) check(`${tag}: خطوة «اسمع» فيها صوت`, m.aud.some(a => a.ev === 'play' && !/^ui-/.test(a.src)), { n: m.aud.length });
    if (step === 2) {
      check(`${tag}: مسار الكتابة موجود`, Number(m.beads) > 0, { beads: m.beads });
      check(`${tag}: البيليه جوّه الحبر`, m.beadInside === true, { beadInside: m.beadInside });
    }
    await page.screenshot({ path: path.join(OUT, tag + '.png') }).catch(() => {});

    if (step === 3 || step === 4) {
      const kind = await page.evaluate(`(() => { ${VIS} if (!host) return null; if (host.querySelector('.match-grid')) return 'match'; if (host.querySelector('.quiz-host')) return 'quiz';
        if (host.querySelector('.q, .opt, .lesson-games, .game')) return 'find'; return 'other'; })()`);
      if (kind === 'match') {
        const tiles = await page.evaluate(`(() => { ${VIS}
          const words = [...host.querySelectorAll('.match-word')];
          const emo = /[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u;
          return { pairs: words.length, imgs: words.filter(w => w.querySelector('img.mw-pic')).length,
            emoji: words.filter(w => emo.test(w.textContent || '')).length,
            letterEmoji: [...host.querySelectorAll('.match-letter')].filter(w => emo.test(w.textContent || '')).length };
        })()`);
        check(`${tag}: «وصّل» كلماتها صور حقيقية`, tiles.pairs > 0 && tiles.imgs === tiles.pairs, tiles);
        check(`${tag}: «وصّل» مفيش إيموجي`, tiles.emoji === 0 && tiles.letterEmoji === 0, tiles);
        for (let pi = 0; pi < tiles.pairs; pi++) {
          await page.evaluate(`(() => { ${VIS} const l = host.querySelector('.match-letter[data-pair="${pi}"]'); if (l) l.click(); })()`).catch(() => {});
          await sleep(280);
          await page.evaluate(`(() => { ${VIS} const w = host.querySelector('.match-word[data-pair="${pi}"]'); if (w) w.click(); })()`).catch(() => {});
          await sleep(480);
        }
        const dn = await page.evaluate(`(() => { ${VIS} return { ok: host ? host.querySelectorAll('.match-tile.is-ok').length : 0 }; })()`);
        check(`${tag}: «وصّل» اتلعبت كل الأزواج`, tiles.pairs > 0 && dn.ok >= tiles.pairs, dn);
        await page.screenshot({ path: path.join(OUT, tag + '-done.png') }).catch(() => {});
      } else if (kind === 'find') {
        const seen = new Set();
        for (let rr = 0; rr < 5; rr++) {
          const rd = await page.evaluate(`(() => { ${VIS} if (!host) return null;
            const q = host.querySelector('.q');
            const btns = [...host.querySelectorAll('button')].filter(b => vis(b) && (b.textContent || '').trim());
            return { q: q ? q.textContent.trim() : null, opts: btns.map(b => (b.textContent || '').trim()),
              imgs: [...host.querySelectorAll('button img')].map(i => i.getAttribute('src') || ''), target: host.getAttribute('data-target') };
          })()`).catch(() => null);
          if (!rd || !rd.opts.length) break;
          const key = (rd.q || '') + '|' + rd.opts.slice().sort().join(',');
          check(`${tag}: جولة ${rr + 1} مش مكررة`, !seen.has(key), { q: rd.q, opts: rd.opts });
          seen.add(key);
          if (rd.imgs.length) check(`${tag}: جولة ${rr + 1} خياراتها صور`, rd.imgs.every(x => /word-/.test(x)), rd.imgs.length);
          else check(`${tag}: جولة ${rr + 1} مفيش إيموجي`, !rd.opts.some(o => EMOJI.test(o)), rd.opts);
          const pick = rd.target && rd.opts.includes(rd.target) ? rd.target : rd.opts[0];
          await page.evaluate((p2) => {
            const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
            const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
            const b = [...host.querySelectorAll('button')].find(x => (x.textContent || '').trim() === p2);
            if (b) b.click();
          }, pick).catch(() => {});
          await sleep(1400);
        }
      } else if (kind === 'quiz') {
        const seen = new Set();
        for (let rr = 0; rr < 3; rr++) {
          const rd = await page.evaluate(`(() => { ${VIS} if (!host) return null;
            const q = host.querySelector('.quiz-p');
            const box = host.querySelector('.quiz-q');
            const opts = [...host.querySelectorAll('.quiz-o')].map(b => (b.textContent || '').trim());
            return { q: q ? q.textContent.trim() : null, opts, answer: box ? box.getAttribute('data-answer') : null };
          })()`).catch(() => null);
          if (!rd || !rd.opts.length) break;
          const key = (rd.q || '') + '|' + rd.opts.slice().sort().join(',');
          check(`${tag}: سؤال ${rr + 1} مش مكرر`, !seen.has(key), { q: rd.q, opts: rd.opts });
          seen.add(key);
          check(`${tag}: سؤال ${rr + 1} مفيش إيموجي`, !rd.opts.some(o => EMOJI.test(o)), rd.opts);
          const pick = rd.answer && rd.opts.includes(rd.answer) ? rd.answer : rd.opts[0];
          await page.evaluate((p2) => {
            const vis = el => el && getComputedStyle(el).display !== 'none';
            const host = [...document.querySelectorAll('.step-node')].filter(vis)[0];
            const b = [...host.querySelectorAll('.quiz-o')].find(x => (x.textContent || '').trim() === p2);
            if (b) b.click();
          }, pick).catch(() => {});
          await sleep(1300);
        }
      } else if (kind === 'other') {
        check(`${tag}: نوع اللعبة معروف`, false, kind);
      }
    }
  }
}
await browser.close();
server.kill();
const report = { at: new Date().toISOString(), url: URL_BASE, failures, checks: results.length, results };
fs.writeFileSync(path.join(OUT, 'playthrough.json'), JSON.stringify(report, null, 1));
console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'} — ${results.length} فحص، ${failures} فشل.`);
process.exit(failures === 0 ? 0 : 1);
