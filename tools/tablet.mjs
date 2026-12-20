/* بند ١١: قياس التابلت — عرض المحتوى، الهيدر، التاب بار، والشبكات على مقاسين.
   الاستخدام: node tools/tablet.mjs [tag] */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME = '/opt/google/chrome/chrome', PORT = 9161, B = 'http://127.0.0.1:' + PORT;
const tag = process.argv[2] || 'x';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: process.cwd(), stdio: 'ignore' }); await sleep(900);
const br = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const out = {};
for (const [w, h] of [[768, 1024], [1024, 768]]) {
  const page = await br.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true });
  try { await page.goto(B + '/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' }); } catch (e) { console.log('nav retry', e.message.slice(0,40)); }
  await sleep(2200);
  try { await page.evaluate(() => { const i = document.querySelector('#kid-entry input'); if (i) { i.value = 'حمزة'; i.dispatchEvent(new Event('input', { bubbles: true })); } const b = [...document.querySelectorAll('#kid-entry button')].find(x => x.textContent.trim() === 'دخول'); if (b) b.click(); }); } catch (e) { console.log('entry retry', e.message.slice(0,40)); }
  await sleep(900);
  for (let g = 0; g < 3; g++) { const c = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent || '').trim()) && x.offsetParent); if (b) { b.click(); return true; } return false; }); if (!c) break; await sleep(350); }
  await page.evaluate(() => { try { window.Students && Students.skipAsk && Students.skipAsk() } catch (e) {} });
  const res = {};
  for (const [name, route] of [['home', '#/home'], ['num', '#/num'], ['games', '#/games']]) {
    await page.evaluate(r => { try { App.go(r) } catch (e) { location.hash = r } }, route);
    await sleep(1600);
    res[name] = await page.evaluate(() => {
      const R = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), y: Math.round(r.y), h: Math.round(r.height) }; };
      const g = document.querySelector('.grid.num') || document.querySelector('.grid');
      const cols = g ? getComputedStyle(g).gridTemplateColumns.split(' ').map(v => Math.round(parseFloat(v))) : null;
      const tabs = [...document.querySelectorAll('#tabs .tab, #tabs > *')].map(t => ({ t: (t.textContent || '').trim().slice(0, 10), w: Math.round(t.getBoundingClientRect().width) }));
      const cap = document.querySelector('.hero-cap, .hero .cap, .hero-caption');
      const card = document.querySelector('.hero-card, .hero');
      return {
        app: R(document.querySelector('#app')), topbar: R(document.querySelector('#topbar')),
        topbarInner: R(document.querySelector('#topbar > *')), tabs: R(document.querySelector('#tabs')),
        tabItems: tabs, grid: R(g), cols, cardCount: g ? g.children.length : 0,
        heroCard: R(card), heroCap: R(cap),
        capInCard: (card && cap) ? card.contains(cap) : null,
        scrollW: document.documentElement.scrollWidth,
        hero: (()=>{ const b=document.querySelector('.b2-bubble'); if(!b) return null; const st=document.querySelector('.hero-stage'); const cr=document.querySelector('.b2-caprow');
          const R2=el=>{if(!el)return null;const r=el.getBoundingClientRect();return {y:Math.round(r.y),h:Math.round(r.height),w:Math.round(r.width),x:Math.round(r.x)}};
          const par=b.parentElement&&b.parentElement.className;
          return {bubble:R2(b), caprow:R2(cr), stage:R2(st), parent:String(par), inStage: st? st.contains(b):null}; })()
      };
    });
    await page.screenshot({ path: `/tmp/tb-${tag}-${w}-${name}.png` });
  }
  out[w + 'x' + h] = res;
  await page.close();
}
await br.close(); srv.kill();
console.log(JSON.stringify(out, null, 1));
