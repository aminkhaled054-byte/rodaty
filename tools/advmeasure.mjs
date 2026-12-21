import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9098, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.goto(B+'/game-balloons.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await page.waitForFunction('window.__ready===true',{timeout:20000}).catch(()=>{});
await sleep(2500);
const d0 = await page.evaluate(()=>window.__dbg());
const t = d0.balloons.find(b=>b.letter===d0.target && b.visible);
const t0=Date.now();
await page.mouse.click(Math.round(t.sx), Math.round(t.sy));
let switched=null, tries=0;
while(Date.now()-t0 < 6000 && !switched){
  const d = await page.evaluate(()=>window.__dbg());
  if (d.round !== d0.round) switched = Date.now()-t0;
  tries++;
  await sleep(40);
}
console.log('MEASURE round '+d0.round+'->'+(d0.round+1)+' switchAfterMs='+switched+' (bravo=1880ms, old fixed=1200ms) score='+d0.score);
await br.close(); srv.kill();
