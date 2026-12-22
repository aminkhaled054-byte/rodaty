import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9418'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9418/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3200);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1500);
for(const [lesson,q1ans,name] of [['pre-let-0','أ','alf'],['pre-let-1','ب','baa'],['pre-let-4','س','seen']]){
  await p.evaluate(l=>{location.hash='#/test/'+l;},lesson); await sleep(2800);
  await p.evaluate(a=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()===a); if(b)b.click();},q1ans);
  await sleep(2600);
  const info=await p.evaluate(()=>{
    const g=document.querySelector('.ts-glyph'); const top=document.querySelector('.ts-top,.ts-head,b');
    const pr=document.querySelector('.ts-p');
    return {glyph:g?g.textContent:null, glyphFont:g?getComputedStyle(g).fontFamily:null, prompt:pr?pr.textContent:null, header:document.body.innerText.replace(/\s+/g,' ').slice(0,60)};
  });
  console.log(name, JSON.stringify(info));
  await p.screenshot({path:'/downloads/tour/v711-glyph-'+name+'.png'});
}
await br.close(); srv.kill();
