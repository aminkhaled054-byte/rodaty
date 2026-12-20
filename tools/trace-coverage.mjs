import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8951, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
const glyphs=['أ','ب','م','ت','س','ن','د','ر','١','٢','٣','٤','٥','٦','٧','٨','٩','٠','١٠'];
const out=[];
for (const g of glyphs) {
  await page.evaluate(r=>{location.hash='#/__blank';}, 0); await sleep(150);
  await page.evaluate(r=>{location.hash=r;}, '#/trace/pre/'+encodeURIComponent(g));
  await sleep(1400);
  const m=await page.evaluate(()=>{
    const cv=document.querySelector('.gt-canvas'); const miss=document.querySelector('.gt-missing');
    if(!cv) return {missing: miss?miss.textContent.trim():'no-canvas', cv:null};
    const r=cv.getBoundingClientRect();
    const ctx=cv.getContext('2d'); let d=null;
    try{ d=ctx.getImageData(0,0,cv.width,cv.height).data; }catch(e){ return {err:String(e)}; }
    let x0=1e9,y0=1e9,x1=-1,y1=-1,n=0;
    for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const i=(y*cv.width+x)*4;const R=d[i],G=d[i+1],Bl=d[i+2],A=d[i+3];
      if(A>120 && R>170 && G>90 && G<175 && Bl>60 && Bl<150){n++; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y;}}
    return {missing:null, css:[Math.round(r.width),Math.round(r.height)], px:[cv.width,cv.height], inkPx:n,
      inkBox: n?[x1-x0+1, y1-y0+1]:null, inkRatio: n? +(((x1-x0+1)/cv.width*100).toFixed(1)) : null,
      barPct: (()=>{const f=document.querySelector('.gt-bar-fill'); return f?f.style.width||'0%':null;})()};
  });
  out.push([g,m]);
  console.log(g, JSON.stringify(m));
}
await browser.close(); srv.kill();
