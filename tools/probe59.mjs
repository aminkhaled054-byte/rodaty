import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9523'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:768,height:1366,deviceScaleFactor:1,isMobile:false,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9523',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9523/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
console.log('BOOT', await p.evaluate(()=>location.href+' | '+document.body.innerText.slice(0,60).replace(/\n/g,' ')));
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true;App.state.learned['dars_kg1-ar-letters']=true}catch(e){}});await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3500);
console.log('AFTER', await p.evaluate(()=>location.hash+' | cards='+document.querySelectorAll('.step-card').length));
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(3);}); await sleep(1800);
await p.screenshot({path:'/tmp/step4-768.png'});
const info=await p.evaluate(()=>{
  const card=document.querySelector('.step-pos');const sb=document.querySelector('.steps-body');const sbcs=sb?getComputedStyle(sb):null;const sbr=sb?sb.getBoundingClientRect():null;
  const sel=window.getSelection?String(window.getSelection().toString()).slice(0,60):'';
  const kids=card?[...card.children].map(c=>({cls:c.className, h:Math.round(c.getBoundingClientRect().height), fs:getComputedStyle(c).fontSize})):[];
  const cs=card?getComputedStyle(card):null;
  return {sb:sb?{y:Math.round(sbr.y),h:Math.round(sbr.height),just:sbcs.justifyContent,align:sbcs.alignItems,disp:sbcs.display,pad:sbcs.padding,mt:sbcs.marginTop}:null,sel, card:card?{y:Math.round(card.getBoundingClientRect().y),h:Math.round(card.getBoundingClientRect().height),disp:cs.display,just:cs.justifyContent,align:cs.alignItems,pad:cs.padding}:null, kids};
});
console.log('INFO', JSON.stringify(info));
await br.close(); srv.kill();
