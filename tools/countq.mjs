import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9287, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(1000); }
for (const idx of [0,1,2,3]){
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/pre-numbers/${idx}`);
  for (let w=0; w<10; w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(400); }
  await sleep(900);
  const out = await page.evaluate(()=> new Promise(res=>{
    const card=[...document.querySelectorAll('.step-card')].find(c=>c.__mountKey==='count');
    if(!card) return res({err:'no count card'});
    try{ card.__mount(); }catch(e){}
    setTimeout(()=>{
      const h=card.querySelector('.ge-host');
      const txt=(h?h.innerText:'').replace(/\n/g,' | ').slice(0,160);
      const btns=h?[...h.querySelectorAll('button')].map(b=>(b.textContent||'').trim()).filter(Boolean):[];
      res({host:txt, btns:btns.slice(0,8), n:btns.length});
    }, 900);
  }));
  console.log('Q idx' + idx + ' ' + JSON.stringify(out));
}
await br.close(); srv.kill();
