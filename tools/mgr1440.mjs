import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const MEASURE=()=>{
  const vw=document.documentElement.clientWidth;
  const out={vw,docW:document.documentElement.scrollWidth,hScroll:document.documentElement.scrollWidth>vw+1,wide:[],clipped:[],overlaps:[],blocks:0};
  const vis=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden';});
  vis.forEach(e=>{const r=e.getBoundingClientRect();
    if(r.right>vw+1.5||r.left<-1.5) out.wide.push({c:(e.className||e.tagName).toString().slice(0,40),r:Math.round(r.right)});
    if((e.scrollWidth>e.clientWidth+2)&&e.children.length===0&&(e.textContent||'').trim()) out.clipped.push({c:(e.className||e.tagName).toString().slice(0,36),sw:e.scrollWidth,cw:e.clientWidth,t:(e.textContent||'').trim().slice(0,22)});});
  const blocks=[...document.querySelectorAll('.card,section,.mgr-card,.stat,.kpi,header,nav,table,.row,button')].filter(e=>e.offsetParent).slice(0,80);
  out.blocks=blocks.length;
  for(let i=0;i<blocks.length;i++)for(let j=i+1;j<blocks.length;j++){const a=blocks[i].getBoundingClientRect(),b=blocks[j].getBoundingClientRect();
    if(a.width<4||b.width<4)continue; if(blocks[i].contains(blocks[j])||blocks[j].contains(blocks[i]))continue;
    const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    if(ox>4&&oy>4) out.overlaps.push({a:(blocks[i].className||'').toString().slice(0,26),b:(blocks[j].className||'').toString().slice(0,26),ox:Math.round(ox),oy:Math.round(oy)});}
  out.wide=out.wide.slice(0,8);out.clipped=out.clipped.slice(0,8);out.overlaps=out.overlaps.slice(0,8);
  return out;
};
for(const [w,h,tag] of [[1440,900,'MGR1440'],[390,844,'MGR390']]){
  const p=await br.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1});
  await p.goto(B+'/manager.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4200);
  const m=await p.evaluate(MEASURE);
  const txt=await p.evaluate(()=>(document.body.innerText||'').replace(/\s+/g,' ').slice(0,160));
  console.log(tag+' '+JSON.stringify({vw:m.vw,docW:m.docW,hScroll:m.hScroll,blocks:m.blocks,wide:m.wide.length,clipped:m.clipped.length,ov:m.overlaps.length,txt,wideS:m.wide,clipS:m.clipped,ovS:m.overlaps}).slice(0,800));
  await p.screenshot({path:'/downloads/tour/manager-'+w+'.png'});
  await p.close();
}
await br.close();
