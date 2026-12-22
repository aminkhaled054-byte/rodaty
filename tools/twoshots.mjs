import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9408'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:9408/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3200);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1600);
for(const [idx,name] of [[0,'alf'],[1,'baa']]){
  await p.goto('http://127.0.0.1:9408/index.html#/dars/kg1-ar-letters/'+idx,{waitUntil:'domcontentloaded'}); await sleep(3000);
  const r=await p.evaluate(()=>{const o=document.querySelector('.sa-letter-over');const c=document.querySelector('.sa-letter-card');
    return {over:o?{t:o.textContent,vis:o.offsetParent!==null}:null, card:c?{vis:c.offsetParent!==null}:null};});
  console.log(name, JSON.stringify(r));
  await p.screenshot({path:'/downloads/tour/v708-listen-'+name+'.png'});
}
await br.close(); srv.kill();
