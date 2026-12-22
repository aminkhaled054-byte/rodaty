import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9601'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9601/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; window.__quickTest=3; location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
for(let k=0;k<3;k++){
  const q=await p.evaluate(()=>{
    const glyph=[...document.querySelectorAll('.ts-glyph, .ts-big, .ts-q svg, .ts-q .glyph')].map(e=>e.textContent.trim()).join('');
    const prompt=(document.querySelector('.ts-p')||{}).textContent||'';
    const opts=[...document.querySelectorAll('.ts-opt')].map(o=>o.textContent.trim());
    const cardHtml=(document.querySelector('.ts-q')||{}).innerHTML||'';
    return {prompt, glyph, opts, hasGlyphEl:!!document.querySelector('.ts-glyph'), head:cardHtml.slice(0,160)};
  });
  console.log('Q'+k,JSON.stringify(q));
  // دوس أول اختيار عشان نكمّل
  await p.evaluate(()=>{const o=document.querySelectorAll('.ts-opt');if(o[0])o[0].click();}); await sleep(1600);
}
await br.close(); srv.kill();
