import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9286, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(1000); }
const targets=[['pre-numbers',2],['pre-colors',0],['pre-skills',0],['pre-quran',0],['pre-letters',0]];
for (const [book,idx] of targets){
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/${book}/${idx}`);
  let ok=false;
  for (let w=0; w<10; w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0){ok=true;break;} await sleep(400); }
  await sleep(800);
  const res = await page.evaluate(()=> new Promise(resolve=>{
    const cards=[...document.querySelectorAll('.step-card')].filter(c=>c.__mountKey);
    if(!cards.length) return resolve({key:null, why:'no game cards'});
    const c=cards[0]; try{ c.__mount(); }catch(e){}
    setTimeout(()=>{
      const h=c.querySelector('.ge-host');
      const before=h?h.innerHTML:('');
      const btns=h?[...h.querySelectorAll('button')]:[];
      const skip=/اسمع|استمع|تاني|🔊|✏️|🎬/;
      const cand=btns.filter(b=>!skip.test((b.textContent||'').trim()));
      let i=0;
      (function step(){
        if(i>=cand.length) return resolve({key:c.__mountKey, before:before.length, after:(h?h.innerHTML.length:0), changed:(h?h.innerHTML:'').length!==before.length, tried:cand.length, labels:cand.map(b=>(b.textContent||'').trim().slice(0,8))});
        const b=cand[i++];
        try{ b.click(); }catch(e){}
        setTimeout(()=>{ const now=h?h.innerHTML:''; if(now!==before) return resolve({key:c.__mountKey, before:before.length, after:now.length, changed:true, tried:i, clicked:(b.textContent||'').trim().slice(0,8)}); step(); }, 700);
      })();
    }, 800);
  }));
  console.log('G ' + book + ' ' + JSON.stringify(res));
}
await br.close(); srv.kill();
