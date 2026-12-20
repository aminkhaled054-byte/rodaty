import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9055, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
const st=()=>page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
  const q=card?card.querySelector('.prompt .q, .balloon-head'):null;
  const prog=card?card.querySelector('.play-seq'):null;
  const res=card?card.querySelector('.result'):null;
  const go=card?[...card.querySelectorAll('button')].filter(vis).map(b=>b.textContent.trim()).filter(t=>/كمّل|التالي/.test(t)):null;
  const star=document.querySelector('.play-star');
  const ov=document.querySelector('.cel-overlay');
  return {prog:prog?prog.textContent.trim():'', q:q?q.textContent.trim():'', result:!!res, btns:go, star: star?{vis:vis(star),txt:(star.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)}:null, overlay: !!ov, overlayTxt: ov?(ov.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):''};
});
console.log('t0', JSON.stringify(await st()));
for(let i=0;i<14;i++){
  // العب: دوس أول خيار متاح (أو «كمّل» لو ظاهر)
  const acted=await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    if(!card) return 'no-card';
    const cont=[...card.querySelectorAll('button')].filter(vis).find(b=>/كمّل/.test(b.textContent));
    if(cont){ cont.click(); return 'clicked-cont'; }
    const opt=[...card.querySelectorAll('.opt,.balloon,.pool-btn')].filter(vis)[0];
    if(opt){ opt.click(); return 'clicked-opt'; }
    return 'nothing';
  });
  await sleep(1400);
  const s=await st();
  console.log(i, acted, JSON.stringify(s));
  if(s.overlay){ const g=await page.evaluate(()=>{const b=document.querySelector('.celeb-go')||[...document.querySelectorAll('button')].find(x=>/كمّل/.test(x.textContent)&&x.offsetParent); if(b){b.click();return b.textContent.trim();} return null;}); await sleep(1600); console.log('after-go', g, JSON.stringify(await st())); await page.screenshot({path:'/tmp/endcard2.png'}); break; }
  if(s.star&&s.star.vis) break;
}
await page.screenshot({path:'/tmp/endcard.png'});
await br.close(); srv.kill();
