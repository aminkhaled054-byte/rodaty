import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9091, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}}); await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();}); await sleep(2500);
const snap=()=>page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
  const ov=document.querySelector('.cel-overlay');
  const counter=document.querySelector('.b2-stars, .star-count, #stars');
  return {stars:(window.App&&App.state)?App.state.stars:null,
    counter: counter?counter.textContent.trim():null,
    ov:!!ov, ovTxt: ov?(ov.textContent||'').replace(/\s+/g,' ').trim().slice(0,50):'',
    cardTxt: card?(card.textContent||'').replace(/\s+/g,' ').trim().slice(0,70):''};
});
let prev=null, log=[];
for(let i=0;i<45;i++){
  const s=await snap();
  if(JSON.stringify({a:s.stars,b:s.ov,c:s.cardTxt})!==JSON.stringify(prev)){ log.push({i,stars:s.stars,ov:s.ov,card:s.cardTxt}); prev={a:s.stars,b:s.ov,c:s.cardTxt}; }
  if(s.ov){
    console.log('OVERLAY', JSON.stringify({stars:s.stars, txt:s.ovTxt}));
    await page.evaluate(()=>{const g=document.querySelector('.celeb-go'); if(g)g.click();}); await sleep(1200);
    const after=await snap();
    console.log('AFTER-GO', JSON.stringify({stars:after.stars, card:after.cardTxt, ov:after.ov}));
    if(after.ov){
      await page.evaluate(()=>{const g=document.querySelector('.celeb-go'); if(g)g.click();}); await sleep(1400);
      const fin=await snap();
      console.log('AFTER-END', JSON.stringify({stars:fin.stars, card:fin.cardTxt, ov:fin.ov}));
    }
    break;
  }
  await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    if(!card) return;
    const cont=[...card.querySelectorAll('button')].filter(vis).find(b=>/كمّل/.test(b.textContent));
    if(cont){cont.click();return;}
    /* الهدف من نص السؤال/التنبيه، وبعدها ندوس البالون الصح */
    const head=(card.querySelector('.balloon-head')||{}).textContent||'';
    const m=head.match(/«(.+?)»/);
    const target=m?m[1]:'';
    const balloons=[...card.querySelectorAll('.balloon')].filter(vis);
    if(balloons.length){
      const hit=balloons.find(b=>b.getAttribute('data-letter')===target)||balloons[0];
      hit.click(); return;
    }
    const opt=[...card.querySelectorAll('.opt,.pool-btn')].filter(vis)[0];
    if(opt) opt.click();
  });
  await sleep(800);
}
console.log('TRACE', JSON.stringify(log.slice(0,14)));
await page.screenshot({path:'/tmp/play4-end.png'});
await br.close(); srv.kill();
