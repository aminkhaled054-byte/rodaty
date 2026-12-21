import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(5000);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2500);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
await sleep(3000);
await page.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(3); });
await sleep(2000);
// اضغط «العب الأول» لو موجود
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب الأول|العب/.test((x.textContent||'').trim())); if(b)b.click(); });
await sleep(3000);
const dom = await page.evaluate(()=>({
  btns:[...document.querySelectorAll('button')].map(b=>(b.textContent||'').trim()).filter(Boolean).slice(0,10),
  canvas:document.querySelectorAll('canvas').length,
  hosts:[...document.querySelectorAll('[id*=game],[class*=game],[class*=ge-]')].map(e=>e.id||e.className).slice(0,8),
  iframes:document.querySelectorAll('iframe').length
}));
console.log('DOM '+JSON.stringify(dom).slice(0,400));
const api = await page.evaluate(()=>({ ge: window.GameEngine?Object.keys(window.GameEngine):null, mk: window.__mountKey||null, lg: window.__lessonGame?Object.keys(window.__lessonGame):null }));
console.log('API '+JSON.stringify(api).slice(0,400));
for (let r=0; r<6; r++){
  const st = await page.evaluate(()=>{
    const q=(document.querySelector('.ge-q,.gq,.q-text,.game-q')||{}).textContent||document.body.innerText.slice(0,120);
    const opts=[...document.querySelectorAll('.opt,.opt-pic,.ge-opt,button.opt')].map(b=>(b.textContent||'').trim()).filter(Boolean);
    return {q:(q||'').replace(/\n+/g,' ').slice(0,70), opts, hash:location.hash};
  });
  if (st.hash.indexOf('/bridge/')>=0) { console.log('BRIDGE '+st.hash); break; }
  if (!st.opts.length) { await sleep(900); continue; }
  // اختار الخيار اللي فيه الحرف المطلوب من السؤال
  const m=/[«"]([^»"]+)[»"]/.exec(st.q);
  const want=m?m[1]:'';
  const pick=st.opts.find(o=>o.indexOf(want)>=0) || st.opts[0];
  await page.evaluate(t=>{ const b=[...document.querySelectorAll('.opt,.opt-pic,.ge-opt,button.opt')].find(x=>(x.textContent||'').trim()===t); if(b)b.click(); }, pick);
  await sleep(1200);
}
const after = await page.evaluate(()=>({hash:location.hash, text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,220)}));
console.log('AFTER '+JSON.stringify(after).slice(0,400));
await page.screenshot({path:'/downloads/tour/after-games-server.png'});
await br.close();
