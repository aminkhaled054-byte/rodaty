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
  const el = document.querySelector('.m-cls-m');
  const cs = getComputedStyle(el);
  const before = getComputedStyle(el,'::before'), after = getComputedStyle(el,'::after');
  const t = el.textContent;
  return {
    text: t, codes: [...t].map(c=>c.codePointAt(0).toString(16)),
    font: cs.fontFamily, fw: cs.fontWeight, fs: cs.fontSize, ff: cs.fontFeatureSettings, fvn: cs.fontVariantNumeric,
    before: before.content, after: after.content,
    html: el.innerHTML.slice(0,200)
  };
});
console.log('GLYPH '+JSON.stringify(out).slice(0,800));
await br.close();
