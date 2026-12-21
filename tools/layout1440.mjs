import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const MEASURE=()=>{
  const vw=document.documentElement.clientWidth;
  const out={vw, docW:document.documentElement.scrollWidth, hScroll:document.documentElement.scrollWidth>vw+1, wide:[], clipped:[], overlaps:[]};
  const vis=[...document.querySelectorAll('body *')].filter(e=>{ const r=e.getBoundingClientRect(); const s=getComputedStyle(e); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<window.innerHeight*3; });
  vis.forEach(e=>{ const r=e.getBoundingClientRect();
    if(r.right>vw+1.5||r.left<-1.5) out.wide.push({c:(e.className||e.tagName).toString().slice(0,40), l:Math.round(r.left), r:Math.round(r.right)});
    if((e.scrollWidth>e.clientWidth+2)&&e.children.length===0&&(e.textContent||'').trim()) out.clipped.push({c:(e.className||e.tagName).toString().slice(0,40), sw:e.scrollWidth, cw:e.clientWidth, t:(e.textContent||'').trim().slice(0,24)});
  });
  const blocks=[...document.querySelectorAll('.card,.b2-card,.hw-card,.home-card,section,header,nav,footer,.btn,.pill')].filter(e=>e.offsetParent).slice(0,60);
  for(let i=0;i<blocks.length;i++) for(let j=i+1;j<blocks.length;j++){
    const a=blocks[i].getBoundingClientRect(), b=blocks[j].getBoundingClientRect();
    if(a.width<4||b.width<4) continue;
    const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left), oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    if(ox>4&&oy>4){ if(blocks[i].contains(blocks[j])||blocks[j].contains(blocks[i])) continue;
      out.overlaps.push({a:(blocks[i].className||blocks[i].tagName).toString().slice(0,28), b:(blocks[j].className||blocks[j].tagName).toString().slice(0,28), ox:Math.round(ox), oy:Math.round(oy)}); }
  }
  out.wide=out.wide.slice(0,6); out.clipped=out.clipped.slice(0,6); out.overlaps=out.overlaps.slice(0,6);
  out.blocks=blocks.length;
  return out;
};
async function probe(w,h,hash,label,file){
  const page=await br.newPage(); await page.setViewport({width:w,height:h,deviceScaleFactor:1});
  await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4800);
  await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2200);
  if(hash) { await page.evaluate((r)=>{ try{App.go(r);}catch(e){location.hash=r;} }, hash); await sleep(3000); }
  const m=await page.evaluate(MEASURE);
  console.log(label+' '+JSON.stringify({vw:m.vw,docW:m.docW,hScroll:m.hScroll,wide:m.wide.length,clipped:m.clipped.length,overlaps:m.overlaps.length,wideS:m.wide,clipS:m.clipped,ovS:m.overlaps}).slice(0,700));
  if(file) await page.screenshot({path:file});
  await page.close();
}
await probe(1440,900,'#/home','HOME1440','/downloads/tour/home-1440.png');
await probe(390,844,'#/home','HOME390','/downloads/tour/home-390.png');
await probe(1440,900,'#/parents','PARENTS1440','/downloads/tour/parents-1440.png');
await probe(390,844,'#/parents','PARENTS390','/downloads/tour/parents-390.png');
await br.close();
