import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8953, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
const GLYPH=process.argv[2]||'أ'; const OUT=process.argv[3]||'test-artifacts/alef-trace-live-360x745.png';
await page.evaluate(g=>{location.hash='#/trace/pre/'+encodeURIComponent(g);}, GLYPH); await sleep(2500);
const m=await page.evaluate(()=>{
  const cv=document.querySelector('.gt-canvas'), card=document.querySelector('.gt-card'), stage=document.querySelector('.gt-stage');
  const r=cv.getBoundingClientRect(), cr=card?card.getBoundingClientRect():null, sr=stage?stage.getBoundingClientRect():null;
  const ctx=cv.getContext('2d'); const d=ctx.getImageData(0,0,cv.width,cv.height).data;
  let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const i=(y*cv.width+x)*4;const R=d[i],G=d[i+1],Bl=d[i+2],A=d[i+3];
    if(A>120 && R>170 && G>90 && G<175 && Bl>60 && Bl<150){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }}
  // ink stroke width: widest horizontal run in a row
  let widest=0;
  for(let y=0;y<cv.height;y++){let run=0;for(let x=0;x<cv.width;x++){const i=(y*cv.width+x)*4;const R=d[i],G=d[i+1],Bl=d[i+2],A=d[i+3];
    const ink=A>120&&R>170&&G>90&&G<175&&Bl>60&&Bl<150; if(ink){run++; if(run>widest)widest=run;} else run=0;}}
  return {cvCss:[Math.round(r.width),Math.round(r.height)], cvPx:[cv.width,cv.height],
    cardCss:cr?[Math.round(cr.width),Math.round(cr.height)]:null, stageCss:sr?[Math.round(sr.width),Math.round(sr.height)]:null,
    inkBox:[x1-x0+1,y1-y0+1], inkHpct:+(((y1-y0+1)/cv.height)*100).toFixed(1), widestRunPx:widest, dpr:window.devicePixelRatio};
});
console.log(JSON.stringify(m));
await page.screenshot({path:OUT});
const cr=await page.evaluate(()=>{const cv=document.querySelector('.gt-canvas'); const r=cv.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height*0.55};});
await page.screenshot({path:'test-artifacts/alef-trace-top.png', clip:{x:Math.max(0,cr.x),y:Math.max(0,cr.y),width:cr.w,height:cr.h}});
await browser.close(); srv.kill();
