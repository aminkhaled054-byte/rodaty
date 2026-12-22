import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.argv[2]||'http://127.0.0.1:9831';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto(BASE+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
for(let i=0;i<5;i++){const t=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.textContent||''));if(b){b.click();return 'click'}return /الرئيسية/.test(document.body.innerText)?'home':'wait'});if(t==='home')break;await sleep(1500);}
await p.evaluate(()=>{for(let i=1;i<=11;i++){App.state.learned['dars_kg1-ar-let-'+String(i).padStart(2,'0')]=true;}});
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3000);
const st=await p.evaluate(()=>({hash:location.hash,modal:!!document.getElementById('name-modal'),stepH:(document.querySelector('.step-h')||{}).textContent||'',body:(document.body.innerText||'').replace(/\n+/g,' ').slice(0,70)}));
console.log('LIVE',JSON.stringify(st));
await br.close();
