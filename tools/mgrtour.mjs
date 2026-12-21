#!/usr/bin/env node
/* جولة الأدوار: مديرة → معلمة → طفل. بتشتغل على السيرفر المحلي (نفس ملفات اللايف). */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const PORT = 9241, B = 'http://127.0.0.1:' + PORT;
const FAST = process.env.FAST === '1';
const sleep = ms => new Promise(r => setTimeout(r, FAST ? Math.round(ms * 0.55) : ms));
const OUT = '/downloads/tour'; fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(900);
const br = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await br.newPage();
const shots = [];
const shot = async (name) => { const p = `${OUT}/${name}.png`; await page.screenshot({ path: p }); shots.push(p); console.log('SHOT ' + p); };
const dump = async (tag) => {
  const d = await page.evaluate(() => {
    const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().height > 0;
    return {
      hash: location.hash, title: document.title,
      inputs: [...document.querySelectorAll('input')].filter(vis).map(i => ({ ph: i.placeholder, type: i.type })),
      buttons: [...document.querySelectorAll('button,a.btn,[role=button]')].filter(vis).map(b => (b.textContent || '').trim().slice(0, 24)).filter(Boolean).slice(0, 24),
      text: (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 300)
    };
  });
  console.log('DUMP ' + tag + ' ' + JSON.stringify(d));
  return d;
};
const type = async (sel, val) => { await page.click(sel); await page.type(sel, val, { delay: 12 }); };
const clickText = async (re) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const b = [...document.querySelectorAll('button,a.btn,[role=button]')].filter(e => e.offsetParent !== null && rx.test((e.textContent || '').trim()))[0];
  if (!b) return null; b.click(); return (b.textContent || '').trim().slice(0, 30);
}, re);

const login = async (code, pin, role, tname) => {
  await page.evaluate((r) => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === r && x.offsetParent !== null); if (b) b.click(); }, role);
  await sleep(400);
  await page.evaluate((c, p, tn) => {
    const ins = [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null);
    const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    ins.forEach(el => {
      const ph = el.placeholder || '';
      if (/كود/.test(ph)) set(el, c);
      else if (/الرمز/.test(ph)) set(el, p);
      else if (/اسم المعلمة/.test(ph)) set(el, tn || 'أ. منى');
    });
  }, code, pin, tname);
  const r = await clickText('^دخول$');
  await sleep(2600);
  return r;
};
for (const [w, h] of [[360, 695], [1280, 800]]) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.goto(B + '/manager.html?demo=1&t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await dump(`manager-login-${w}`);
  await shot(`01-manager-login-${w}x${h}`);
  const clicked = await login('HAMZA-2026', '1234', 'مديرة');
  console.log('LOGINCLICK ' + clicked);
  await dump(`manager-home-${w}`);
  await shot(`02-manager-home-${w}x${h}`);
  if (w === 360) {
    console.log('NEWROOM ' + await clickText('قاعة جديدة'));
    await sleep(1400);
    await dump('manager-newroom');
    await shot('03-manager-newroom-360x695');
    await page.evaluate(() => { const i = [...document.querySelectorAll('input')].find(x => /اسم القاعة/.test(x.placeholder || '')); if (i) { i.value = 'جولة'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    console.log('SAVEROOM ' + await clickText('^أضيفي$'));
    await sleep(1600);
    await dump('manager-after-room');
    await shot('04-manager-after-room-360x695');
    console.log('OPENROOM ' + await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.m-room, .m-card, [data-room], button, a')].filter(e => e.offsetParent !== null && /جولة/.test(e.textContent || ''));
      const c = cards[0];
      if (!c) return null;
      c.scrollIntoView({ block: 'center' });
      c.click();
      return (c.textContent || '').trim().slice(0, 30);
    }));
    await sleep(1600);
    await dump('manager-room-detail');
    await shot('05-manager-room-detail-360x695');
    const full = await page.evaluate(() => (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 700));
    console.log('FULLTEXT ' + full);
    /* أضيفي طفلة */
    await page.evaluate(() => { const i = [...document.querySelectorAll('input')].find(x => /اسم الطفل/.test(x.placeholder || '')); if (i) { i.scrollIntoView({ block: 'center' }); i.value = 'سلمى'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await sleep(300);
    const map = await page.evaluate(() => {
      const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().height > 0;
      const out = [];
      document.querySelectorAll('input,button,select').forEach(e => {
        if (!vis(e)) return;
        let p2 = e, head = '';
        for (let i = 0; i < 6 && p2; i++) { p2 = p2.parentElement; if (!p2) break; const h = p2.querySelector('h1,h2,h3,.m-h2,.m-h1'); if (h) { head = (h.textContent || '').trim().slice(0, 22); break; } }
        out.push((e.tagName === 'INPUT' ? 'IN[' + (e.placeholder || e.type) + ']' : 'BT[' + (e.textContent || '').trim().slice(0, 20) + ']') + '@' + head);
      });
      return out.slice(0, 40);
    });
    console.log('MAP ' + JSON.stringify(map));
    const fill = async (ph, val) => page.evaluate((a, b) => { const i = [...document.querySelectorAll('input')].find(x => (x.placeholder || '').indexOf(a) >= 0 && x.offsetParent !== null); if (!i) return false; i.scrollIntoView({ block: 'center' }); i.value = b; i.dispatchEvent(new Event('input', { bubbles: true })); return true; }, ph, val);
    const clickT = async (rx) => page.evaluate((src) => { const r = new RegExp(src); const b = [...document.querySelectorAll('button')].filter(e => e.offsetParent !== null && r.test((e.textContent || '').trim())); if (!b.length) return null; b[0].scrollIntoView({ block: 'center' }); b[0].click(); return (b[0].textContent || '').trim().slice(0, 24); }, rx);
    await fill('اسم الطفل', 'سلمى');
    console.log('ADDCHILD ' + await clickT('ضيفي طفل|أضيفي طفل|ضيف طفل'));
    await sleep(1400);
    await fill('اسم المعلمة', 'أ. جولة');
    await fill('رمز دخولها', '2222');
    await sleep(300);
    console.log('ADDTEACHER ' + await clickT('ضيفي معلمة|أضيفي معلمة|ضيف معلمة|إضافة معلمة'));
    await sleep(1500);
    await shot('06-manager-room-full-360x695');
    console.log('ROOMFULL ' + await page.evaluate(() => (document.body.innerText || '').replace(/\n+/g, ' | ').slice(400, 1200)));
    console.log('NEWPIN ' + await clickT('^رمز جديد$'));
    await sleep(1200);
    await shot('07-manager-teacher-pin-360x695');
    const pinMap = await page.evaluate(() => {
      const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().height > 0;
      return {
        inputs: [...document.querySelectorAll('input')].filter(vis).map(i => i.placeholder || i.type),
        buttons: [...document.querySelectorAll('button')].filter(vis).map(b => (b.textContent || '').trim().slice(0, 20)),
        text: (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 500)
      };
    });
    console.log('PINMAP ' + JSON.stringify(pinMap));
    const kidCode = await page.evaluate(() => { const b = document.querySelector('.m-code-btn'); return b ? (b.textContent || '').trim() : null; });
    console.log('KIDCODE ' + JSON.stringify(kidCode));
    /* المعلمة: خروج ثم دخول بالمعلمة اللي ضفناها */
    console.log('LOGOUT ' + await clickT('^خروج$'));
    await sleep(1500);
    console.log('TLOGIN ' + await login('HAMZA-2026', '2222', 'معلمة', 'أ. جولة'));
    await sleep(1200);
    await dump('teacher-home-360');
    await shot('08-teacher-home-360x695');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await sleep(900);
    await shot('09-teacher-home-1280x800');
    await page.setViewport({ width: 360, height: 695, deviceScaleFactor: 1 });
    await sleep(600);
    console.log('TTEXT ' + await page.evaluate(() => (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 700)));
    /* المعلمة: تبويب الدروس */
    console.log('TLESSONS ' + await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].filter(e => e.offsetParent !== null && /الدروس/.test((e.textContent || '').trim())); if (!b.length) return null; b[b.length - 1].click(); return (b[b.length - 1].textContent || '').trim().slice(0, 20); }));
    await sleep(1600);
    await shot('10-teacher-lessons-360x695');
    console.log('LESSONSTEXT ' + await page.evaluate(() => (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 600)));
    /* الطفل: التطبيق */
    const kid = await br.newPage();
    await kid.setViewport({ width: 360, height: 695, deviceScaleFactor: 1 });
    await kid.goto(B + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
    await sleep(3200);
    const kd = await kid.evaluate(() => ({ hash: location.hash, inputs: [...document.querySelectorAll('input')].filter(i => i.offsetParent !== null).map(i => i.placeholder || i.type), buttons: [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => (b.textContent || '').trim().slice(0, 22)).slice(0, 14), text: (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 300) }));
    console.log('KIDENTRY ' + JSON.stringify(kd));
    await kid.screenshot({ path: OUT + '/11-kid-entry-360x695.png' });
    /* الطفل يدخل بالكود اللي المديرة شافته */
    const codeVal = (kidCode || '').trim();
    await kid.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /عندك كود|كود من الحضانة/.test(x.textContent || '') && x.offsetParent !== null); if (b) b.click(); });
    await sleep(900);
    /* البانل ممكن ياخد وقت يظهر — نستنى الخانة بدل ما نقرا مرة واحدة */
    for (let w = 0; w < 10; w++) {
      const has = await kid.evaluate(() => !!document.querySelector('#kid-entry input') || [...document.querySelectorAll('input')].some(x => /CH-/.test(x.placeholder || '')));
      if (has) break;
      await kid.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /عندك كود|كود من الحضانة/.test(x.textContent || '') && x.offsetParent !== null); if (b) b.click(); });
      await sleep(700);
    }
    const codeRes = await kid.evaluate(async (cv) => {
      const i = document.querySelector('#kid-entry input') || [...document.querySelectorAll('input')].find(x => /CH-/.test(x.placeholder || ''));
      if (!i) return { err: 'no-code-input', inputs: [...document.querySelectorAll('input')].map(x => x.placeholder) };
      i.value = cv; i.dispatchEvent(new Event('input', { bubbles: true }));
      let scope = i.parentElement, b = null;
      for (let k = 0; k < 4 && scope && !b; k++) { b = [...scope.querySelectorAll('button')].find(x => /دخول/.test(x.textContent || '')); if (!b) scope = scope.parentElement; }
      if (!b) b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'دخول' && x.offsetParent !== null);
      if (b) b.click();
      return { typed: cv, clicked: !!b, btnTxt: b ? (b.textContent || '').trim() : null };
    }, codeVal);
    await sleep(2600);
    const codeAfter = await kid.evaluate(() => ({ hash: location.hash, text: (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 240) }));
    const dbg = await kid.evaluate((cv) => {
      const d = JSON.parse(localStorage.getItem('rodaty.mgr.v1') || 'null');
      const kids = d && d.children ? d.children.map(c => ({ n: c.name, code: c.code })) : null;
      const msgEl = document.querySelector('#kid-entry-msg, .kid-entry-msg, .ke-msg');
      const msgs = [...document.querySelectorAll('div')].map(e => (e.textContent || '').trim()).filter(t => /كود|مش موجود|سيرفر/.test(t) && t.length < 60).slice(0, 3);
      return { hasDb: !!d, kids, typed: cv, msgs };
    }, codeVal);
    console.log('KIDDBG ' + JSON.stringify(dbg));
    console.log('KIDCODE-LOGIN ' + JSON.stringify({ codeRes, codeAfter }));
    await kid.screenshot({ path: OUT + '/11b-kid-code-login-360x695.png' });
    /* الطفل: كمّل كضيف ثم درس ألوان كامل */
    await kid.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /كمّل كضيف/.test(x.textContent || '') && x.offsetParent !== null); if (b) b.click(); });
    await sleep(2000);
    console.log('KIDHOME ' + await kid.evaluate(() => (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 200)));
    await kid.screenshot({ path: OUT + '/12-kid-home-360x695.png' });
    await kid.evaluate(() => { try { App.go('#/dars/pre-colors/0'); } catch (e) { location.hash = '#/dars/pre-colors/0'; } });
    for (let k = 0; k < 12; k++) { const n = await kid.evaluate(() => document.querySelectorAll('.step-node').length); if (n > 0) break; await sleep(600); }
    await sleep(2000);
    const pi = await kid.evaluate(() => [...document.querySelectorAll('.step-node')].findIndex(n => n.querySelector('.colorpad')));
    await kid.evaluate((n) => { const w = document.querySelector('.steps'); if (w && w.__show) w.__show(n); }, pi);
    await sleep(1500);
    await kid.screenshot({ path: OUT + '/13-kid-lesson-360x695.png' });
    await kid.evaluate(() => { const b = [...document.querySelectorAll('.cp-tile')].find(x => /أَحْمَر/.test(x.getAttribute('aria-label') || '')); if (b) b.click(); });
    await sleep(800);
    await kid.evaluate(() => { const b = document.querySelector('.mic-said'); if (b) b.click(); });
    await sleep(1200);
    const nx = await kid.evaluate(() => { const b = [...document.querySelectorAll('.steps-foot .btn')].pop(); return b ? { txt: (b.textContent || '').trim(), dis: !!b.disabled } : null; });
    console.log('KIDNEXT ' + JSON.stringify(nx));
    await kid.evaluate(() => { const b = [...document.querySelectorAll('.steps-foot .btn')].pop(); if (b && !b.disabled) b.click(); });
    await sleep(2200);
    console.log('KIDDONE ' + await kid.evaluate(() => ({ hash: location.hash, text: (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 260), stars: (window.App && App.state) ? App.state.stars : null })).then(x => JSON.stringify(x)));
    await kid.screenshot({ path: OUT + '/14-kid-done-360x695.png' });
    await kid.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await sleep(900);
    await kid.screenshot({ path: OUT + '/15-kid-done-1280x800.png' });
    await sleep(1600);
    await shot('06-manager-child-added-360x695');
    console.log('AFTERCHILD ' + await page.evaluate(() => (document.body.innerText || '').replace(/\n+/g, ' | ').slice(0, 800)));
  }
}
await br.close(); srv.kill();
console.log('DONE shots=' + shots.length);
