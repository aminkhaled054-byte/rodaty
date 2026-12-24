/* تفصيل خطوة-بخطوة: node tools/diag-steps.mjs pre-quran/0 [390x844] */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9373, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const route=process.argv[2]||'pre-quran/0';
const [vw,vh]=(process.argv[3]||'390x844').split('x').map(Number);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:vw,height:vh});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(450);}
await page.evaluate(r=>{location.hash='#/dars/'+r;},route); await sleep(2600);
const n=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__count?w.__count():document.querySelectorAll('.step-node').length;});
console.log('route',route,vw+'x'+vh,'steps',n);
for(let i=0;i<n;i++){
  await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(i);},i); await sleep(420);
  const r=await page.evaluate(()=>{
    const H=innerHeight,W=innerWidth;
    const nodes=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetParent!==null||e.offsetHeight>0);
    const node=nodes[0]||null;
    let worst={over:0,who:''}, worstR={over:0,who:''};
    [...document.querySelectorAll('#app *')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return;
      const o=Math.round(b.bottom-H); if(o>worst.over) worst={over:o,who:e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,34)+' h'+Math.round(b.height)};
      const or=Math.round(b.right-W); if(or>worstR.over) worstR={over:or,who:e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,34)+' w'+Math.round(b.width)};});
    const nb=node?node.getBoundingClientRect():null;
    return {txt:node?(node.textContent||'').trim().replace(/\s+/g,' ').slice(0,70):'—',
      nh:nb?Math.round(nb.height):0, ntop:nb?Math.round(nb.top):0, nbot:nb?Math.round(nb.bottom):0,
      over:worst.over, who:worst.who, overX:worstR.over, whoX:worstR.who,
      finish:(()=>{const b=document.querySelector('[data-finish]'); return !!(b&&b.offsetParent!==null);})(),
      book:(()=>{const im=document.querySelector('.book-page img'); return im?((im.currentSrc||im.src).split('/').pop()+' '+im.naturalWidth):'—';})()};
  });
  console.log(`#${i+1} H${r.nh} top${r.ntop} bot${r.nbot} overV ${r.over} ${r.over?r.who:''} overX ${r.overX}${r.overX?' '+r.whoX:''} | book ${r.book} | finish ${r.finish?'ظاهر':'مخفي'} | ${r.txt}`);
  await page.screenshot({path:`/downloads/diag-${route.replace(/\//g,'-')}-s${i+1}.png`});
}
await br.close(); srv.kill();
