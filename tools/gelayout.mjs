import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9137, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const vp of [{width:1280,height:720},{width:360,height:745}]){
  const page=await br.newPage(); await page.setViewport({...vp,deviceScaleFactor:1,hasTouch:true,isMobile:vp.width<500});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(900);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
  await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1200);
  await page.evaluate(()=>{
    const w=document.querySelector('.steps');
    for(let i=0;i<5;i++){try{w.__complete(i)}catch(e){}}
    const cards=[...w.querySelectorAll('.step-card')];
    let gi=cards.findIndex(c=>c.__mountKey==='count');
    if(gi<0) gi=cards.findIndex(c=>c.querySelector('.ge-host'));
    try{ w.__show(gi); }catch(e){}
    try{ document.querySelector('.dars-num').classList.add('late-step'); }catch(e){}
    try{ cards[gi].__mount && cards[gi].__mount(); }catch(e){}
  });
  await sleep(1200);
  const m=await page.evaluate(()=>{
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.y),h:Math.round(r.height)}};
    const wrap=document.querySelector('.count-row')?document.querySelector('.count-row').parentNode:null;
    const shapes=wrap?[...wrap.children].map(c=>({cls:c.className,txt:(c.textContent||'').slice(0,12),r:R(c)})):null;
    return {vh:innerHeight, next:R(document.querySelector('.steps-next')), wrap:R(wrap), kids:shapes, row:R(document.querySelector('.count-row')), opts:R(document.querySelector('.opts')),
      btns:[...document.querySelectorAll('.ge-num')].map(b=>R(b)), late:!!document.querySelector('.dars-num.late-step')};
  });
  console.log(vp.width+'x'+vp.height, JSON.stringify(m));
  await page.screenshot({path:`/tmp/ge-${vp.width}.png`});
  await page.close();
}
await br.close(); srv.kill();
