import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9097, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.goto(B+'/game-balloons.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await page.waitForFunction('window.__ready===true',{timeout:20000}).catch(()=>{});
await sleep(2500);
for (let i=0;i<5;i++){
  const d0 = await page.evaluate(()=>window.__dbg());
  const t = d0.balloons.find(b=>b.letter===d0.target && b.visible);
  if(!t){ console.log('ROUND'+i+' no-visible-target '+JSON.stringify(d0)); break; }
  const before = {m:d0.mistakes, s:d0.score};
  await page.mouse.click(Math.round(t.sx), Math.round(t.sy));
  await sleep(600);
  const d1 = await page.evaluate(()=>window.__dbg());
  console.log('ROUND'+i+' tappedTargetAt('+t.sx+','+t.sy+') mistakes '+before.m+'->'+d1.mistakes+' score '+before.s+'->'+d1.score+' target='+d0.target+' hidden='+d0.balloons.filter(b=>!b.visible&&!b.dead).map(b=>b.letter).join(''));
  await sleep(2200);
}
await br.close(); srv.kill();
