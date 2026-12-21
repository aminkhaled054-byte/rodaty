import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:420,height:900,deviceScaleFactor:1});
await page.goto(B+'/manager.html',{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();});
await sleep(400);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();});
await sleep(4000);
const rooms = await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/تمهيدي|KG1|KG2/.test(b.textContent||'')).map(b=>({t:(b.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)})));
const dbg = await page.evaluate(()=>({auth:!!document.querySelector('.m-auth'), text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,260)}));
console.log('DBG '+JSON.stringify(dbg).slice(0,320));
console.log('ROOMS '+JSON.stringify(rooms).slice(0,300));
const all=[];
for (let i=0;i<rooms.length;i++){
  await page.evaluate(n=>{ const arr=[...document.querySelectorAll('button')].filter(b=>/تمهيدي|KG1|KG2/.test(b.textContent||'')); if(arr[n])arr[n].click(); }, i);
  await sleep(2200);
  const kids = await page.evaluate(()=>{
    const txt=(document.body.innerText||'');
    const re=/([^\n]{2,20})\n(CH-[A-Z0-9]{6})/g; const out=[]; let m;
    while((m=re.exec(txt))) out.push({name:m[1].trim(), code:m[2]});
    return out;
  });
  kids.forEach(k=>all.push({room:rooms[i].t, ...k}));
}
console.log('KIDS '+JSON.stringify(all).slice(0,900));
await br.close();
