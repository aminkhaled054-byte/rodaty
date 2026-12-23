/* أي طريقة دوس شرعية بتقدّم «التالي»؟ click() · أحداث مؤشر مُصنّعة · دوسة CDP حقيقية */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9330, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});

const headOf=page=>page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); return c?(c.querySelector('.step-h')||{}).textContent:null;});

async function fresh(){
  const page=await br.newPage(); await page.setViewport({width:360,height:791});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
  await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3600);
  return page;
}

/* ١) el.click() */
{
  const page=await fresh();
  const before=await headOf(page);
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(b) b.click();});
  await sleep(1400);
  console.log('A click()      :', before, '→', await headOf(page));
  await page.close();
}
/* ٢) أحداث مؤشر مُصنّعة */
{
  const page=await fresh();
  const before=await headOf(page);
  await page.evaluate(()=>{
    const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled);
    if(!b) return;
    const r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
    const mk=(t,extra)=>new PointerEvent(t,Object.assign({bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,button:0,buttons:t==='pointerup'?0:1},extra||{}));
    b.dispatchEvent(mk('pointerdown'));
    b.dispatchEvent(mk('pointerup'));
    b.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:0}));
    b.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:0}));
    b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:0}));
  });
  await sleep(1400);
  console.log('B pointerEvents:', before, '→', await headOf(page));
  await page.close();
}
/* ٣) دوسة CDP حقيقية */
{
  const page=await fresh();
  const before=await headOf(page);
  const box=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};});
  if(box){ await page.mouse.move(box.x,box.y); await sleep(40); await page.mouse.down(); await sleep(60); await page.mouse.up(); }
  await sleep(1400);
  console.log('C CDP mouse    :', before, '→', await headOf(page));
  await page.close();
}
await br.close(); srv.kill();
