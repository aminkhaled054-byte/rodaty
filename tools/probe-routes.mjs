/* probe-routes.mjs — يعيّن الراوت للحرف من الشاشة نفسها (مش من المصفوفة) */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9457, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
const page=await br.newPage(); await page.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3400);
for(let g=0;g<4;g++){try{const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break;}catch(e){} await sleep(800);}
for(const i of (process.argv[2]||'7,8,10,11').split(',').map(Number)){
  await page.evaluate(k=>{location.hash='#/dars/kg1-ar-letters/'+k;},i); await sleep(2300);
  const r=await page.evaluate(()=>{
    const txt=e=>((e&&e.textContent)||'').trim().replace(/\s+/g,' ');
    const chip=[...document.querySelectorAll('*')].filter(e=>/^حرف /.test(txt(e))&&txt(e).length<20&&e.children.length===0)[0];
    return {chip: chip?txt(chip):'?', gch: window.__gch||null, hash: location.hash};
  });
  console.log('راوت',i,'⇒',r.chip,'| __gch=',r.gch,'|',r.hash);
}
await br.close(); srv.kill();
