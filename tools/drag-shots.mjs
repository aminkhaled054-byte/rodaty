#!/usr/bin/env node
/* لقطات التوصيل بالسحب: السهم الحي في نص السحب، وبعد التوصيل الصح */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME = process.env.CHROME_PATH || '/opt/google/chrome/chrome';
const PORT = 8917;
const B = process.env.BASE || ('http://127.0.0.1:' + PORT);
const LOCAL = !process.env.BASE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let srv = null;
if (LOCAL) { srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(1200); }
const browser = await puppeteer.launch({ executablePath: CHROME, protocolTimeout: 120000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 745, deviceScaleFactor: 2 });
await page.goto(B + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
await sleep(4200);
await page.evaluate(() => {
  const i = document.querySelector('#kid-entry input'); if (i) { i.value = 'حمزة'; i.dispatchEvent(new Event('input', { bubbles: true })); }
  const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click();
});
await sleep(1500);
for (let g = 0; g < 3; g++) {
  const c = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim()) && x.offsetParent); if (b) { b.click(); return true; } return false; });
  if (!c) break; await sleep(1200);
}
await sleep(1500);
await page.evaluate(() => { try { App.go('#/dars/pre-letters/0'); } catch (e) { location.hash = '#/dars/pre-letters/0'; } });
for (let w = 0; w < 14; w++) { const n = await page.evaluate(() => document.querySelectorAll('.step-node').length); if (n > 0) break; await sleep(600); }
await sleep(1600);
await page.evaluate(() => { const w = document.querySelector('.steps'); if (w && w.__show) w.__show(3); });
await sleep(1400);
const jumped = await page.evaluate(() => { const box = [...document.querySelectorAll('*')].find(e => e.__jump); if (box) { box.__jump(1); return true; } return false; });
await sleep(1600);
const info = await page.evaluate(() => {
  const L = [...document.querySelectorAll('.match-letter')];
  const W = [...document.querySelectorAll('.match-word')];
  const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  return { letters: L.map(e => ({ t: e.textContent.trim(), p: e.getAttribute('data-pair'), ...r(e) })),
    words: W.map(e => ({ p: e.getAttribute('data-pair'), ...r(e) })), letters_n: L.length, words_n: W.length };
});
console.log('JUMPED ' + jumped + ' MATCH ' + JSON.stringify(info));
if (!info.letters_n || !info.words_n) { await page.screenshot({ path: 'test-artifacts/match-missing.png' }); console.log('no match grid'); await browser.close(); if (srv) srv.kill(); process.exit(1); }
const a = info.letters[0];
const w = info.words.find(x => x.p === a.p) || info.words[0];
const ax = a.x + a.w / 2, ay = a.y + a.h / 2, wx = w.x + w.w / 2, wy = w.y + w.h / 2;
await page.mouse.move(ax, ay);
await page.mouse.down();
await sleep(120);
for (let i = 1; i <= 8; i++) { await page.mouse.move(ax + (wx - ax) * i / 10, ay + (wy - ay) * i / 10); await sleep(60); }
const mid = await page.evaluate(() => {
  const s = document.querySelector('.match-live');
  const p = s && s.querySelector('path');
  return { live: !!s, drag: s ? s.getAttribute('data-drag') : null, d: p ? p.getAttribute('d') : null,
    stroke: p ? getComputedStyle(p).stroke : null, width: p ? getComputedStyle(p).strokeWidth : null,
    over: document.querySelectorAll('.match-word.is-over').length };
});
console.log('MID ' + JSON.stringify(mid));
await page.screenshot({ path: 'test-artifacts/match-drag-360x745.png' });
await page.mouse.move(wx, wy); await sleep(80);
await page.mouse.up();
await sleep(900);
const after = await page.evaluate(() => ({ ok: document.querySelectorAll('.match-word.is-ok').length, lettersOk: document.querySelectorAll('.match-letter.is-ok').length,
  live: !!document.querySelector('.match-live'), arrows: document.querySelectorAll('.match-arrow-layer path.match-arrow').length }));
console.log('AFTER ' + JSON.stringify(after));
await page.screenshot({ path: 'test-artifacts/match-done-360x745.png' });
await browser.close();
if (srv) srv.kill();
