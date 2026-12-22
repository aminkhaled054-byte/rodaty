import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9489'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const guest=async()=>{await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});};
await p.goto('http://127.0.0.1:9489/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await guest(); await sleep(1800);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2600);
if(!(await p.evaluate(()=>/حرف/.test(document.body.innerText)))){
  await guest(); await sleep(1800);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2800);
}
const info=await p.evaluate(()=>{
  const body=document.body.innerText.replace(/\s+/g,' ');
  const m=/حروفي الجميلة[^]*?(\d+)\s*درس/.exec(body);
  const rows=[...document.querySelectorAll('.cell,.lesson,.ls-card,.dars-card,li,button')]
    .map(e=>(e.innerText||'').replace(/\s+/g,' ').trim())
    .filter(t=>/^حرف /.test(t)).slice(0,8);
  const rowsAll=[...document.querySelectorAll('*')].filter(e=>e.children.length<=4 && /^حرف\s/.test((e.textContent||'').trim()) && (e.textContent||'').trim().length<45).map(e=>(e.textContent||'').replace(/\s+/g,' ').trim());
  const titles=Array.from(new Set(rowsAll)).slice(0,8);
  const lock=(/الدروس يفتح[^.]*\./.exec(body)||[])[0]||'';
  return {count:rows.length, titles, lock, head:body.slice(0,160)};
});
console.log('TITLES', JSON.stringify(info.titles));
const bk=await p.evaluate(()=>{try{const f=window.__findBook('kg1-ar-letters');const L=(f&&f.book&&f.book.lessons)||[];return {n:L.length, sample:L.slice(0,6).map(x=>x.id+'|'+x.title)};}catch(e){return {err:String(e)}}});
console.log('BOOK', JSON.stringify(bk));
const order=await p.evaluate(()=>[...document.querySelectorAll('.dars-list > *')].slice(0,6).map(x=>x.className+' | '+(x.innerText||'').replace(/\s+/g,' ').trim().slice(0,22)));
console.log('ORDER', JSON.stringify(order));
const sec=await p.evaluate(()=>{const h=[...document.querySelectorAll('.sec-h')].map(x=>x.textContent.trim());
  const rows=[...document.querySelectorAll('.dars-list > *')].slice(-8).map(x=>x.className+':'+(x.innerText||'').replace(/\s+/g,' ').trim().slice(0,26));
  return {h, rows};});
console.log('SEC', JSON.stringify(sec));
console.log('LOCK', info.lock);
console.log('HEAD', info.head);
await p.screenshot({path:'/tmp/dars-list.png'});
await br.close(); srv.kill();
