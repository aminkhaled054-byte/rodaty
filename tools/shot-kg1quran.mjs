import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9407, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
const boot=async(hash)=>{
  await page.goto(B+'/index.html?t='+Date.now()+(hash?('#'+hash):''),{waitUntil:'domcontentloaded'}); await sleep(2400);
  for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){await sleep(600); continue;} if(!c)break; await sleep(500);}
};
for (const i of [0,1]) {
  await boot('/dars/kg1-quran/'+i); await sleep(1200);
  const n=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__count?w.__count():document.querySelectorAll('.step-node').length;});
  for(let k=0;k<n;k++){
    if(k>0){await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(800);}
    const r=await page.evaluate(()=>{
      const node=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      const body=node?node.parentElement:null;
      const t=node?(node.textContent||'').trim().replace(/\s+/g,' ').slice(0,90):'—';
      const marks=node?(node.textContent||'').split('\u06DD').length-1:0;
      return {t, marks, cardH:node?Math.round(node.getBoundingClientRect().height):0, bodyH:body?body.clientHeight:0,
        scrollable: body?body.scrollHeight>body.clientHeight+2:false,
        overBottom: node&&body?Math.round(node.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom):0};});
    console.log(`درس ${i} خطوة ${k+1}/${n} · كارت ${r.cardH} · حاوية ${r.bodyH} · سكرول ${r.scrollable} · زيادة تحت ${r.overBottom} · ۝${r.marks} · ${r.t}`);
    await page.screenshot({path:`/downloads/kg1q-${i}-s${k+1}.png`});
  }
}
await br.close(); srv.kill();
