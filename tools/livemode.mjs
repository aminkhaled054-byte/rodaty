import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B='https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
const apiHits=[];
page.on('response', r=>{ const u=r.url(); if(/\/api\//.test(u)) apiHits.push(r.status()+' '+u.replace(B,'')); });
await page.goto(B+'/manager.html',{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();}); await sleep(300);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();});
await sleep(3200);
const out = await page.evaluate(()=>{
  const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().height > 0;
  const cards = [...document.querySelectorAll('*')].filter(e => vis(e) && e.children.length === 0 && /طفل|معلمة/.test(e.textContent||'') && (e.textContent||'').length < 40).map(e=>({cls:e.className, t:(e.textContent||'').trim().slice(0,40)}));
  let db=null; try{ const d=JSON.parse(localStorage.getItem('rodaty.mgr.v1')||'null'); db = d?{kids:(d.children||[]).length, perClass:(d.classes||[]).map(c=>({n:c.name,k:(d.children||[]).filter(x=>x.class_id===c.id).length}))}:null; }catch(e){}
  return { mode: (window.Mgr && Mgr.mode) || null, cards: cards.slice(0,10), db, ver: window.APP_VER||null, keys:Object.keys(localStorage).filter(k=>/mgr|srv/.test(k)) };
});
console.log('LIVEMODE '+JSON.stringify({...out, apiHits:apiHits.slice(0,6)}).slice(0,1200));
await br.close();
