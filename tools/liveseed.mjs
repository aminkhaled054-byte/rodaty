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
await sleep(3000);
const out = await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.m-cls, .m-cls-m')].map(e=>(e.innerText||'').replace(/\n/g,' · ').slice(0,50));
  let db=null;
  try{ const d=JSON.parse(localStorage.getItem('rodaty.mgr.v1')||'null');
    db = d? { classes:(d.classes||[]).map(c=>({n:c.name, cc:c.children_count, tc:c.teachers_count, lvl:c.level})), kids:(d.children||[]).length, perClass:(d.classes||[]).map(c=>({n:c.name, k:(d.children||[]).filter(k=>k.class_id===c.id).length})) } : null;
  }catch(e){}
  return {cards, db, detail:(document.querySelector('.m-cls-detail, .m-detail, #m-rooms-detail')||{}).innerText||null};
});
console.log('LIVESEED '+JSON.stringify(out).slice(0,900));
await br.close();
