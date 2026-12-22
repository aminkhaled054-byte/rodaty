import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9591'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9591/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2600);
const clicked=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة/.test(x.innerText||''));if(b){b.click();return b.textContent.trim()}return 'none'});
console.log('CLICK',clicked); await sleep(3000);
const dump=async(tag)=>{const d=await p.evaluate(()=>({prompt:(document.querySelector('.prompt')||{}).textContent||'', tiles:[...document.querySelectorAll('.tile, .opt, .lg-opt, button')].filter(b=>b.querySelector('img')).map(b=>({src:(b.querySelector('img').getAttribute('src')||'').split('/').pop(),t:b.textContent.trim().slice(0,10)})).slice(0,6), body:document.body.innerText.replace(/\n+/g,' | ').slice(0,180)}));console.log(tag,JSON.stringify(d));};
await dump('R1');
await p.screenshot({path:'/tmp/game-r1.png'});
// click first answer to advance
for(let k=0;k<4;k++){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='أ'||x.textContent.trim()==='ا');if(b[0])b[0].click();else{const c=[...document.querySelectorAll('button')].filter(x=>x.querySelector('img'));if(c[0])c[0].click();}});
  await sleep(1800);
  const d=await p.evaluate(()=>({prompt:(document.querySelector('.prompt')||{}).textContent||'', imgs:[...document.querySelectorAll('img')].map(i=>(i.getAttribute('src')||'').split('/').pop()).slice(0,6)}));
  console.log('ROUND'+(k+2),JSON.stringify(d));
  if(/صور|اختار/.test(d.prompt)) { await p.screenshot({path:'/tmp/game-pic.png'}); console.log('PICSHOT'); }
}
await br.close(); srv.kill();
