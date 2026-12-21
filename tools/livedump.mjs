import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B='https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/manager.html',{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();}); await sleep(300);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();});
await sleep(3200);
const out = await page.evaluate(()=>{
  const hits=[];
  document.querySelectorAll('*').forEach(e=>{
    const t=(e.textContent||'').trim();
    if(!/طفل/.test(t)) return;
    if(t.length>60) return;
    const r=e.getBoundingClientRect();
    if(r.width<5||r.height<5) return;
    const cs=getComputedStyle(e);
    hits.push({tag:e.tagName, cls:String(e.className).slice(0,24), t:t.replace(/\s+/g,' ').slice(0,30), y:Math.round(r.y), x:Math.round(r.x), w:Math.round(r.width), vis:cs.visibility, disp:cs.display, op:cs.opacity, kids:e.children.length});
  });
  return { hits: hits.slice(0,16), count: hits.length };
});
console.log('DUMP '+JSON.stringify(out).slice(0,600));
await page.screenshot({path:'/downloads/tour/live-check-now.png'});
await br.close();
