import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9391, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const route=process.argv[2]||'pre-numbers/5', at=+(process.argv[3]||5);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
await page.evaluate(r=>{location.hash='#/dars/'+r;},route); await sleep(2400);
await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(i);},at); await sleep(700);
for(let t=0;t<8;t++){
  const r=await page.evaluate(()=>{
    const vis=x=>x.offsetParent!==null;
    const cr=document.querySelector('.count-row[data-n]');
    const want=cr?+cr.getAttribute('data-n'):null;
    const ar='٠١٢٣٤٥٦٧٨٩';
    const opts=[...document.querySelectorAll('.opt')].filter(vis);
    const right=want!=null?opts.find(e=>+((e.textContent||'').trim().replace(/[٠-٩]/g,d=>ar.indexOf(d)))===want):null;
    const round=(document.querySelector('.gd-lbl')||{}).textContent||'—';
    const dots=[...document.querySelectorAll('.dots i')].map(i=>i.className).join('|');
    const nx=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
    let clicked='—';
    if(right){right.click(); clicked=(right.textContent||'').trim();}
    return {want, clicked, round:round.trim(), dots, next:nx?nx.disabled:'—', opts:opts.map(e=>(e.textContent||'').trim()+(/(^|\s)wrong(\s|$)/.test(e.className)?'✗':'')).join(',')};
  });
  await sleep(600);
  const after=await page.evaluate(()=>{const nx=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent!==null)[0];
    const round=((document.querySelector('.gd-lbl')||{}).textContent||'').trim();
    const dots=[...document.querySelectorAll('.dots i')].map(i=>i.className).join('|');
    const btns=[...document.querySelectorAll('#app button')].filter(b=>b.offsetParent!==null).map(b=>(b.textContent||'').trim().slice(0,14)); return {round,dots,next:nx?nx.disabled:'—',btns};});
  console.log(`#${t+1} data-n=${r.want} دوس ${r.clicked} | قبل: ${r.round} dots[${r.dots}] next=${r.next} opts ${r.opts} | بعد: ${after.round} dots[${after.dots}] next=${after.next} | ${after.btns.join(' · ')}`);
}
await page.screenshot({path:'/downloads/count-'+route.replace(/\//g,'-')+'.png'});
await br.close(); srv.kill();
