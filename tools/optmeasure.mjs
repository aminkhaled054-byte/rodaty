import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9043, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2400);
for(const key of ['find','build','count','memory']){
  const r=await page.evaluate((k)=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    let host=card.querySelector('.sheet-host');
    if(!host){ host=document.createElement('div'); host.className='sheet-host ge-host'; card.appendChild(host); }
    host.innerHTML='';
    [...card.children].forEach(c=>{ if(c!==host && !/step-h/.test(c.className||'')) c.style.display='none'; });
    try{ window.startGame(k,host,function(){}); }catch(e){ return {key:k,err:e.message}; }
    const R=e=>{const b=e.getBoundingClientRect();return {t:Math.round(b.top),h:Math.round(b.height),w:Math.round(b.width),b:Math.round(b.bottom)};};
    const cs=e=>{const s=getComputedStyle(e);return {h:s.height,minH:s.minHeight,maxH:s.maxHeight,ov:s.overflow,flex:s.flex,pad:s.padding};};
    const cardR=R(card), hostR=R(host);
    const opts=host.querySelector('.opts'); const opt=host.querySelector('.opt');
    const out={key:k,card:cardR,host:hostR,cardCS:cs(card),hostCS:cs(host)};
    if(opts){ out.opts=R(opts); out.optsCS=cs(opts); out.optsScroll={sh:opts.scrollHeight,ch:opts.clientHeight}; out.opt=opt?R(opt):null; out.optCS=opt?cs(opt):null; out.optCount=opts.querySelectorAll('.opt').length; }
    out.overflowBottom = Math.round(host.scrollHeight - host.clientHeight);
    const foot=document.querySelector('.step-foot, .footer-nav, .lesson-foot');
    out.cardBottomVsViewport = cardR.b;
    return out;
  }, key);
  await sleep(1500);
  console.log(JSON.stringify(r));
}
await br.close(); srv.kill();
