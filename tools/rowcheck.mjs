import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B=process.env.BASE||'http://127.0.0.1:9731';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
for(const W of [320,360,418]){
  const p=await br.newPage(); await p.setViewport({width:W,height:791,isMobile:true,hasTouch:true});
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(2800);
  for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
  await p.evaluate(()=>{location.hash='#/dars/pre-numbers/8';}); await sleep(3000);
  for(let s=0;s<3;s++){ const vis=await p.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent!==null)[0]; if(b&&!b.disabled){b.click();return 1;} return 0;}); await sleep(900); if(!vis) break; }
  const o=await p.evaluate(()=>{
    const row=document.querySelector('.steps-dots');
    const items=[...row.children].map(e=>{const r=e.getBoundingClientRect(); return {c:(e.className||'').toString().split(' ')[0], t:(e.textContent||'').trim().slice(0,20), x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height), sw:e.scrollWidth, cw:e.clientWidth};});
    const inter=(a,b)=>{ const ox=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)); const oy=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)); return ox*oy; };
    const bad=[];
    for(let i=0;i<items.length;i++) for(let j=i+1;j<items.length;j++){ const a=items[i],b=items[j]; if(a.w===0||b.w===0) continue;
      const area=inter(a,b); if(area>4) bad.push(a.c+'×'+b.c+'='+area); }
    const spill=items.filter(it=>it.sw>it.cw+1).map(it=>it.c+' '+it.sw+'>'+it.cw);
    const rr=row.getBoundingClientRect();
    return {rowH:Math.round(rr.height), items:items.map(i=>i.c+'@'+i.x+','+i.y+' '+i.w+'x'+i.h), overlaps:bad, spill};
  });
  console.log('C'+W+' '+JSON.stringify(o));
  await p.screenshot({path:'/tmp/row2-'+W+'.png'});
  await p.close();
}
await br.close();
