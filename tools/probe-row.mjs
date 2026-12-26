import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B=process.env.BASE||'https://hamza.mofawadpro.tech';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
for(const W of [320,360,418]){
  const p=await br.newPage(); await p.setViewport({width:W,height:791,isMobile:true,hasTouch:true});
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(2800);
  for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
  await p.evaluate(()=>{location.hash='#/dars/pre-numbers/8';}); await sleep(3000);
  for(let s=0;s<4;s++){ const vis=await p.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent!==null)[0]; if(b&&!b.disabled){b.click();return 1;} return 0;}); await sleep(900); if(!vis) break; }
  const o=await p.evaluate(()=>{
    const row=document.querySelector('.steps-dots');
    if(!row) return {none:true};
    const g=e=>{ const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
      return {tag:e.tagName, cls:(e.className||'').toString().slice(0,26), txt:(e.textContent||'').trim().slice(0,26),
        x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height),
        pos:cs.position, disp:cs.display, flex:cs.flex, ws:cs.whiteSpace, z:cs.zIndex, ov:cs.overflow}; };
    return {row:g(row), rowCS:{disp:getComputedStyle(row).display, pos:getComputedStyle(row).position, h:Math.round(row.getBoundingClientRect().height), ov:getComputedStyle(row).overflow, wrap:getComputedStyle(row).flexWrap},
      kids:[...row.children].map(g), html:row.innerHTML.slice(0,300)};
  });
  console.log('W'+W+' '+JSON.stringify(o));
  await p.screenshot({path:'/tmp/row-'+W+'.png'});
  await p.close();
}
await br.close();
