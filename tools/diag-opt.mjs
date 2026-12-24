import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9387, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const route=process.argv[2], at=+(process.argv[3]||0);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
await page.evaluate(r=>{location.hash='#/dars/'+r;},route); await sleep(2400);
await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(i);},at); await sleep(600);
const head=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; return n?(n.textContent||'').trim().replace(/\s+/g,' ').slice(0,160):'—';});
console.log('HEAD:',head);
for(let t=0;t<4;t++){
  const r=await page.evaluate(()=>{
    const vis=x=>x.offsetParent!==null;
    const nx=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
    const opts=[...document.querySelectorAll('.opt')].filter(vis);
    const o=opts.find(x=>x.dataset.__c!=='1');
    let clicked='—';
    if(o){o.dataset.__c='1'; o.click(); clicked=(o.textContent||'').trim();}
    return {clicked, next:nx?((nx.textContent||'').trim()+' dis='+nx.disabled):'مفيش', opts:opts.map(x=>(x.textContent||'').trim()+':'+(x.className||'').replace('opt','').trim())};
  });
  await sleep(700);
  console.log('click',r.clicked,'→ next',r.next,'| opts',r.opts.join(' , '));
}
const after=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; return n?(n.textContent||'').trim().replace(/\s+/g,' ').slice(0,200):'—';});
console.log('AFTER:',after);
await page.screenshot({path:'/downloads/opt-'+route.replace(/\//g,'-')+'-'+at+'.png'});
await br.close(); srv.kill();
