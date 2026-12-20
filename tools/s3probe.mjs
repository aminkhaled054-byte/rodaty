import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9057, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:665,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2400);
const probe=()=>page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
  const star=document.querySelector('.play-star');
  const ov=document.querySelector('.cel-overlay');
  const prog=card?card.querySelector('.play-seq'):null;
  return {
    t:Date.now()%100000,
    cardCls: card?card.className:'no-card',
    prog: prog?prog.textContent.trim():'',
    starVis: !!star && vis(star), starTxt: star?(star.textContent||'').replace(/\s+/g,' ').trim().slice(0,50):'',
    ov: !!ov, ovTxt: ov?(ov.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):'',
    starredCls: (function(){const w=document.querySelector('.steps'); return w?w.className:'';})()
  };
});
let last=null;
for(let i=0;i<40;i++){
  await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const ov=document.querySelector('.cel-overlay');
    if(ov){ const g=ov.querySelector('.celeb-go')||[...ov.querySelectorAll('button')].find(b=>vis(b)); if(g){g.click();return;} }
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    if(!card) return;
    const cont=[...card.querySelectorAll('button')].filter(vis).find(b=>/كمّل/.test(b.textContent));
    if(cont){cont.click();return;}
    const opt=[...card.querySelectorAll('.opt,.balloon,.pool-btn')].filter(vis)[0];
    if(opt) opt.click();
  });
  await sleep(900);
  const s=await probe();
  if(JSON.stringify(s)!==JSON.stringify(last)){ console.log(i, JSON.stringify(s)); last=s; }
  if(s.starVis || s.ov){
    console.log('== reached end state, polling 5s ==');
    for(let k=0;k<20;k++){ await sleep(250); const p=await probe(); console.log('  +'+(k+1)*250+'ms', JSON.stringify(p)); if(p.ovTxt && !p.starVis) break; }
    break;
  }
}
await page.screenshot({path:'/tmp/s3end.png'});
await br.close(); srv.kill();
