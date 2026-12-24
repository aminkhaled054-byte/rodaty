import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9441, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const reach=async(idx)=>{
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3800);
  for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(2600);
  for(let s=0;s<9;s++){
    const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
      return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
    if(st.canvas&&st.locked) return true;
    if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
        const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
        if(b){b.click(); return 1;} return 0;}); if(!sk) return false; await sleep(1000); continue; }
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(800);
  }
  return false;
};
for (const [idx,label] of [[1,'ب'],[7,'س']]) {
  if(!await reach(idx)){ console.log(label,'مش وصلت'); continue; }
  const r=await page.evaluate(()=>{
    const cv=document.querySelector('.step-node canvas');
    const w=cv.width, h=cv.height;
    const g=cv.getContext('2d');
    const d=g.getImageData(0,0,w,h).data;
    // الحبر = بكسلات مختلفة عن الخلفية الفاتحة
    let x0=1e9,x1=-1,y0=1e9,y1=-1,n=0;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const i=(y*w+x)*4; const rr=d[i],gg=d[i+1],bb=d[i+2],aa=d[i+3];
      if(aa<10) continue;
      const lum=(rr+gg+bb)/3;
      if(lum<205){ n++; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    }
    let inst=null,c2=cv;
    for(let k=0;k<6&&c2;k++){ if(typeof c2.__pts==='function'){inst=c2;break;} c2=c2.parentElement; }
    let pb=null;
    if(inst){ const pts=inst.__pts(0)||[]; const rect=cv.getBoundingClientRect();
      const xs=pts.map(p=>p[0]-rect.x), ys=pts.map(p=>p[1]-rect.y);
      if(xs.length) pb={x0:Math.round(Math.min(...xs)),x1:Math.round(Math.max(...xs)),y0:Math.round(Math.min(...ys)),y1:Math.round(Math.max(...ys))}; }
    return {canvas:[w,h], ink:n?{x0,x1,y0,y1,w:x1-x0,h:y1-y0}:null, inkPx:n, path0:pb};
  });
  console.log(label, JSON.stringify(r));
}
await br.close(); srv.kill();
