/* بند ٢٤: بيدوّر على كلمة undefined في DOM كل مسار وكل درس.
   الاستخدام: node tools/undefscan.mjs [w] [h] */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME = '/opt/google/chrome/chrome', PORT = 9167, B = 'http://127.0.0.1:' + PORT;
const W = +(process.argv[2] || 768), H = +(process.argv[3] || 1024);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(900);
const br = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await br.newPage(); await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true });
try { await page.goto(B + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' }); } catch (e) {}
await sleep(2200);
try { await page.evaluate(() => { const i = document.querySelector('#kid-entry input'); if (i) { i.value = 'حمزة'; i.dispatchEvent(new Event('input', { bubbles: true })); } const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click(); }); } catch (e) {}
await sleep(1000);
for (let g = 0; g < 3; g++) { const c = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent || '').trim()) && x.offsetParent); if (b) { b.click(); return true; } return false; }); if (!c) break; await sleep(350); }
await page.evaluate(() => { try { window.Students && Students.skipAsk && Students.skipAsk() } catch (e) {} });

/* قائمة المسارات: التابات + كل الدروس المتاحة في المرحلة الحالية */
const routes = await page.evaluate(() => {
  const rs = ['#/home', '#/num', '#/games', '#/letters', '#/en', '#/shapes', '#/colors'];
  try {
    const cur = window.App && App.state ? App.state.curLevel : 'pre';
    const lv = window.CURRICULUM && CURRICULUM[cur];
    (lv && lv.units || []).forEach(u => (u.lessons || []).forEach(l => rs.push('#/dars/' + l.id)));
  } catch (e) {}
  return [...new Set(rs)];
});
const hits = [];
for (const r of routes) {
  await page.evaluate(x => { try { App.go(x) } catch (e) { location.hash = x } }, r);
  await sleep(1100);
  const found = await page.evaluate(() => {
    const bad = [];
    const walk = n => {
      if (n.nodeType === 3) { if (/undefined|NaN|null/.test(n.nodeValue)) { const p = n.parentElement; bad.push({ txt: n.nodeValue.trim().slice(0, 60), el: p ? (p.tagName + '.' + String(p.className).slice(0, 40)) : '?', sec: (() => { let e = p, t = ''; while (e && !t) { const h = e.previousElementSibling; if (h && /^H[12]$/.test(h.tagName)) t = h.textContent.trim().slice(0, 24); e = e.parentElement; } return t; })() }); } }
      else for (const c of n.childNodes) walk(c);
    };
    walk(document.body);
    return bad;
  });
  if (found.length) hits.push({ route: r, found });
  /* سكرول لتحت عشان المحتوى الكسول يترسم */
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(500);
  const found2 = await page.evaluate(() => {
    const bad = [];
    const walk = n => { if (n.nodeType === 3) { if (/undefined|NaN/.test(n.nodeValue)) bad.push(n.nodeValue.trim().slice(0, 60)); } else for (const c of n.childNodes) walk(c); };
    walk(document.body); return bad;
  });
  if (found2.length && !found.length) hits.push({ route: r, found: found2.map(t => ({ txt: t, el: 'after-scroll' })) });
}
await br.close(); srv.kill();
const sum = hits.map(h => h.route + ' → ' + h.found.length + ' (' + [...new Set(h.found.map(x => (x.sec || '') + '/' + x.el))].join(', ') + ')');
console.log('viewport', W + 'x' + H, '| routes scanned', routes.length, '| routes with hits', hits.length);
console.log(sum.length ? sum.join('\n') : 'NO HITS');

