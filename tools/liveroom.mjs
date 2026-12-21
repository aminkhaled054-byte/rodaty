import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B='https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/manager.html',{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();});
await sleep(400);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();});
await sleep(3500);
const clickInfo = await page.evaluate(()=>{
  const t=[...document.querySelectorAll('*')].find(e=>e.children.length===0 && /تمهيدي/.test(e.textContent||''));
  if(!t) return {found:false};
  let el=t; for(let i=0;i<5 && el;i++){ el=el.parentElement; if(el && (el.tagName==='BUTTON'||el.tagName==='A'||el.onclick||el.getAttribute('role')==='button')) break; }
  const target = el || t.parentElement;
  (target||t).click();
  return {found:true, tag:(target||t).tagName, cls:(target||t).className, txt:(target||t).textContent.trim().slice(0,60)};
});
await sleep(3000);
const kids = await page.evaluate(()=>({
  text: (document.body.innerText||'').replace(/\n+/g,' | ').slice(300,1600),
  codes: (document.body.innerText||'').match(/CH-[A-Z0-9]{6}/g),
  cards: [...document.querySelectorAll('[class*=kid],[class*=child]')].map(e=>(e.textContent||'').replace(/\s+/g,' ').trim()).slice(0,6)
}));
await page.screenshot({path:'/downloads/tour/live-room-kids2-v623.png'});
console.log('CLICK '+JSON.stringify(clickInfo));
console.log('KIDS '+JSON.stringify(kids).slice(0,700));
await br.close();
