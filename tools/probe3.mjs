import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9411'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9411',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const st=async()=>await p.evaluate(()=>{
  const b=document.querySelector('.steps-next')||[...document.querySelectorAll('button')].find(x=>/التالي|خلّص الدرس|كمّل|العب|جاوب/.test(x.textContent||''));
  const wrap=document.querySelector('.steps');
  const title=(document.querySelector('.steps-title,.card-title,h2,.q-title')||{}).textContent||'';
  return {hash:location.hash, title:title.trim().slice(0,40),
    btn:b?{t:b.textContent.trim(),dis:b.disabled,dp:b.dataset.progress,ds:b.dataset.stroke,cls:b.className}:null,
    wrap:wrap?{...wrap.dataset}:null, txt:document.body.innerText.replace(/\s+/g,' ').slice(0,150)};
});
await p.goto('http://127.0.0.1:9411/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1500);
await p.goto('http://127.0.0.1:9411/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
for(let i=1;i<=4;i++){
  console.log('STEP'+i, JSON.stringify(await st()));
  await p.screenshot({path:'/tmp/step'+i+'.png'});
  await p.evaluate(()=>{const b=document.querySelector('.steps-next')||[...document.querySelectorAll('button')].find(x=>/التالي|خلّص الدرس|كمّل|العب/.test(x.textContent||''));if(b&&!b.disabled)b.click();});
  await sleep(2200);
}
await p.goto('http://127.0.0.1:9411/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(2600);
console.log('BEFORE-BACK', await p.evaluate(()=>location.hash));
const back=await p.evaluate(()=>{const a=[...document.querySelectorAll('a,button')].map(x=>({c:x.className||'',t:(x.textContent||'').trim().slice(0,12)})).filter(o=>/back|رجوع/i.test(o.c)||o.t==='←');return a;});
console.log('BACKBTNS', JSON.stringify(back));
await p.evaluate(()=>{const a=[...document.querySelectorAll('a,button')].find(x=>/back/i.test(x.className||'')||(x.textContent||'').trim()==='←');if(a)a.click();});
await sleep(1800);
console.log('AFTER-BACK', await p.evaluate(()=>location.hash));
await br.close(); srv.kill();
