import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9129, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2,hasTouch:true,isMobile:true});
page.on('console',m=>{const t=m.text(); if(/tp_begin|pad_done/.test(t)) console.log('LOG',t);});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3000);
for(let i=0;i<6;i++){const moved=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click();return true;} return false;}); if(!moved)break; await sleep(700);
  const at=await page.evaluate(()=>!!document.querySelector('.tp-canvas')&&document.querySelector('.tp-canvas').getBoundingClientRect().height>40); if(at)break;}
await sleep(500);
const diag=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas'); const r=cv.getBoundingClientRect();
  const el=document.elementFromPoint(r.x+r.width/2, r.y+r.height/2);
  const cs=getComputedStyle(cv);
  // جرّب حدث لمس صناعي من داخل الصفحة
  const mk=(type,x,y)=>{const t=new Touch({identifier:1,target:cv,clientX:x,clientY:y,pageX:x,pageY:y});
    cv.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],targetTouches:type==='touchend'?[]:[t],changedTouches:[t]}));};
  const cx=r.x+r.width/2, cy=r.y+r.height/2;
  mk('touchstart',cx-40,cy); for(let i=0;i<30;i++) mk('touchmove',cx-40+i*3,cy); mk('touchend',cx+50,cy);
  const x=cv.getContext('2d'); const d=x.getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>10) n++;
  return {topEl: el? (el.tagName+'#'+(el.id||'')+'.'+(el.className||'')) : null, pe:cs.pointerEvents, ta:cs.touchAction, inkAfterSynth:n, listeners:!!cv.__tpSetup};
});
console.log('DIAG', JSON.stringify(diag));
await br.close(); srv.kill();
