#!/usr/bin/env node
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8919, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const check=(n,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+n+(d==null?'':' · '+JSON.stringify(d))); if(!ok)fails++;};
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,protocolTimeout:120000,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await page.waitForFunction('!!window.AudioBus',{timeout:20000}); await sleep(3000);
await page.waitForFunction('!!window.AudioBus',{timeout:20000}); await sleep(400);
const r = await page.evaluate(async () => {
  const src = 'assets/sounds/letter-alef.mp3';
  const a = new Audio(src), b = new Audio(src);
  a.volume = 0.01; b.volume = 0.01;
  const reg = window.AudioBus.count();
  try { await a.play(); } catch (e) {}
  await new Promise(r2 => setTimeout(r2, 120));
  const aPlayingBefore = !a.paused;
  try { await b.play(); } catch (e) {}
  await new Promise(r2 => setTimeout(r2, 120));
  const out = { reg, aPlayingBefore, aPausedAfter: a.paused, bPlaying: !b.paused };
  window.AudioBus.stopAll();
  await new Promise(r2 => setTimeout(r2, 80));
  out.allStopped = a.paused && b.paused;
  out.regAfter = window.AudioBus.count();
  return out;
});
check('new Audio بيتسجّل في الليستة', r.reg >= 2, { reg: r.reg });
check('الصوت الأول كان شغال', r.aPlayingBefore === true, r);
check('تشغيل صوت تاني بيسكّت الأول', r.aPausedAfter === true && r.bPlaying === true, r);
check('stopAll بيسكّت الكل', r.allStopped === true, r);
const hiddenStop = await page.evaluate(async () => {
  const el = new Audio('assets/sounds/letter-alef.mp3'); el.volume = 0.01;
  try { await el.play(); } catch (e) {}
  await new Promise(r => setTimeout(r, 150));
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
  await new Promise(r => setTimeout(r, 120));
  return { playing: [...document.querySelectorAll('audio')].filter(a => !a.paused).length, elPaused: el.paused };
});
check('visibilitychange بيسكّت كل حاجة', hiddenStop.playing === 0 && hiddenStop.elPaused === true, hiddenStop);
await browser.close(); srv.kill();
console.log((fails?'FAIL — ':'PASS — ')+fails+' فشل');
process.exit(fails?1:0);
