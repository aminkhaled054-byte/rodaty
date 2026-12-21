import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9339'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const ids=['pre-let-0','pre-let-1','pre-let-3','pre-let-6','pre-let-7'];
for(const id of ids){
  const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
  const cdp=await p.target().createCDPSession();
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await p.goto('http://127.0.0.1:9339/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4200);
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1200);
  await p.evaluate((i)=>{ location.hash='#/dars/pre-letters/'+i; }, id.split('-')[2]); await sleep(2800);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1000); }
  const rect=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return null; const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width}; });
  const g=await p.evaluate(()=>window.__guide||null);
  let cov=0,tot=0;
  if(rect&&g){
    tot=g.length; const k=rect.w/300; const toC=q=>[rect.x+q[0]*k, rect.y+q[1]*k];
    const a=toC(g[0].p);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
    for(const it of g){ const c=toC(it.p); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0],y:c[1],id:1}]}); await sleep(18); }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(300);
    cov=await p.evaluate(()=>window.__coveredCount||0);
  }
  console.log('COV', id, cov+'/'+tot, rect? 'canvas-ok':'no-canvas');
  await p.close();
}
await br.close(); srv.kill();
