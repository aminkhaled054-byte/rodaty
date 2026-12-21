import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9311, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/admin.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
// login with demo pin
const typed = await page.evaluate(()=>{const i=[...document.querySelectorAll('input')].find(x=>x.offsetParent); if(!i) return 'no-input';
  i.focus(); i.value='2468'; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); return i.value;});
const clicked = await page.evaluate(()=>{const b=document.querySelector('.m-auth-go') || [...document.querySelectorAll('button')].find(x=>/دخول/.test(x.textContent||'')&&x.offsetParent); if(b){b.click(); return (b.textContent||'').trim();} return 'no-btn';});
console.log('LOGIN '+JSON.stringify({typed, clicked}));
await sleep(2500);
const scan = () => page.evaluate(()=>{
  const bad=[];
  const risky=/[\u0660-\u0669]\s*\u00B7|\u00B7\s*[\u0660-\u0669]/;
  const anyDot=[];
  const walker=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while((n=walker.nextNode())){
    const t=n.nodeValue||''; if(!risky.test(t)) continue;
    const el=n.parentElement; if(!el) continue;
    const r=el.getBoundingClientRect(); if(r.width<2) continue;
    bad.push({t:t.trim().slice(0,60), cls:String(el.className).slice(0,20), tag:el.tagName});
  }
  return bad;
});
const tabs = await page.evaluate(()=>[...document.querySelectorAll('a,button')].filter(e=>e.offsetParent).map(e=>(e.textContent||'').trim()).filter(t=>t&&t.length<14).slice(0,20));
const all=[];
let first = await scan(); all.push(...first);
for (const t of tabs){
  const clicked = await page.evaluate((txt)=>{ const b=[...document.querySelectorAll('a,button')].find(x=>(x.textContent||'').trim()===txt&&x.offsetParent); if(b){b.click(); return true;} return false; }, t);
  if(!clicked) continue;
  await sleep(900);
  const s = await scan(); if(s.length) all.push(...s.map(x=>({...x, tab:t})));
}
const uniq = []; const seen=new Set();
all.forEach(x=>{ const k=x.t+'|'+x.cls; if(!seen.has(k)){ seen.add(k); uniq.push(x); } });
const body = await page.evaluate(()=>({len:(document.body.innerText||'').length, head:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,220)}));
console.log('BODY '+JSON.stringify(body));
console.log('TABS '+JSON.stringify(tabs.slice(0,12)));
console.log('RISKY '+JSON.stringify(uniq).slice(0,2000));
console.log('COUNT '+uniq.length);
await br.close(); srv.kill();
