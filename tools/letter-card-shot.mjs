import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8961, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const W=+(process.argv[2]||680), H=+(process.argv[3]||680), OUT=process.argv[4]||'test-artifacts/letter-card-680x680.png';
const page=await browser.newPage(); await page.setViewport({width:W,height:H,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
for(let w=0;w<12;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(600);}
await sleep(2000);
let found=null;
for(let step=0; step<6; step++){
  const m=await page.evaluate(()=>{
    const c=document.querySelector('.sa-letter-card');
    if(!c) return {none:true};
    const r=c.getBoundingClientRect(); const cs=getComputedStyle(c);
    return {none:false, box:[Math.round(r.width),Math.round(r.height)], bg:cs.backgroundImage.slice(0,80), shadow:cs.boxShadow, radius:cs.borderRadius,
      letter:(c.querySelector('.sa-ch')||{}).textContent||null, overFit:(c.querySelector('.sa-letter-over')||{}).getAttribute?c.querySelector('.sa-letter-over').getAttribute('data-fit'):null,
      overBox:(()=>{const o=c.querySelector('.sa-letter-over'); if(!o)return null; const r=o.getBoundingClientRect(); const cr=c.getBoundingClientRect(); return {w:Math.round(r.width),h:Math.round(r.height),inside:(r.top>=cr.top-1&&r.bottom<=cr.bottom+1&&r.left>=cr.left-1&&r.right<=cr.right+1)};})(),
      again:(()=>{const b=document.querySelector('.listen-step .say-again')||document.querySelector('.say-again'); if(!b)return null; const r=b.getBoundingClientRect(); return {txt:(b.textContent||'').trim(), box:[Math.round(r.width),Math.round(r.height)], bottom:Math.round(r.bottom), vis:getComputedStyle(b).display!=='none'&&r.height>0};})(),
      tabsTop:(()=>{const t=document.getElementById('tabs'); return t?Math.round(t.getBoundingClientRect().top):null;})(), dot:(document.querySelector('.step-dot.is-on')||{}).dataset?.step||null};
  });
  if(!m.none && m.box && m.box[0]>50){ found=m; break; }
  const adv=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي|كمّل|يلا/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return (b.textContent||'').trim();} return null;});
  if(!adv) break;
  await sleep(1600);
}
console.log('CARD '+JSON.stringify(found));
await page.screenshot({path:OUT});
await browser.close(); srv.kill();
