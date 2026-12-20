import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9163, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const [w,h] of [[768,1024],[1024,768]]){
  const page=await br.newPage(); await page.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true});
  try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
  await sleep(2200);
  const r=await page.evaluate(()=>{
    const pick=(sel)=>{const e=document.querySelector(sel); if(!e) return null; const c=getComputedStyle(e); const b=e.getBoundingClientRect();
      return {sel, x:Math.round(b.x), w:Math.round(b.width), pos:c.position, maxW:c.maxWidth, width:c.width, left:c.left, right:c.right, padX:c.paddingLeft+'/'+c.paddingRight, margin:c.marginLeft+'/'+c.marginRight, disp:c.display};};
    return [pick('#app'),pick('#tabs'),pick('#topbar'),pick('#tabs .tab'),pick('body')];
  });
  console.log('==',w+'x'+h); for(const x of r) console.log(JSON.stringify(x));
  await page.close();
}
await br.close(); srv.kill();
