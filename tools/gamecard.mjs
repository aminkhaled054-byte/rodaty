import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9361'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120))); p.on('console',m=>{ if(m.type()==='error') errs.push('C:'+m.text().slice(0,120)); });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9361/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(800);
for (const route of ['#/dars/kg1-ar-letters/0','#/dars/pre-letters/1']) {
  await p.evaluate(r=>{ location.hash=r; }, route); await sleep(1800);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){ for(let i=0;i<4;i++) w.__complete(i); } });
  for(let k=0;k<4;k++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent&&!x.disabled); if(b)b.click(); }); await sleep(700); }
  await sleep(1200);
  const st=await p.evaluate(()=>{
    const cards=[...document.querySelectorAll('a,div,button')].filter(x=>/العب اللعبة/.test(x.textContent||''));
    const c=cards[cards.length-1];
    if(!c) return {found:false, body:document.body.textContent.replace(/\s+/g,' ').slice(0,140)};
    const box=c.closest('a')||c;
    return {found:true, cls:box.className, href:box.getAttribute('href')||'', html:box.innerHTML.replace(/\s+/g,' ').slice(0,200), kids:box.querySelectorAll('canvas,iframe,svg,img').length};
  });
  const cs=await p.evaluate(()=>{ const b=[...document.querySelectorAll('.br-btn.play')][0]; if(!b) return null; const c=getComputedStyle(b); const par=b.parentElement; const pc=getComputedStyle(par);
    return {h:c.height, flex:c.flex, bg:c.backgroundColor, disp:c.display, par:par.className, parDisp:pc.display, parFlex:pc.flexDirection, parH:pc.height}; });
  console.log(route, JSON.stringify(st), 'CSS', JSON.stringify(cs));
  await p.evaluate(()=>{ const b=document.querySelector('.br-btn.play'); if(b) b.click(); });
  await sleep(1800);
  const g=await p.evaluate(()=>{ const h=document.querySelector('.br-game'); return h? {kids:h.querySelectorAll('canvas,svg,img,button').length, h:h.getBoundingClientRect().height, txt:(h.textContent||'').replace(/\s+/g,' ').slice(0,80)} : null; });
  console.log('GAME', route, JSON.stringify(g));
  await p.screenshot({path:'/downloads/tour/v700'+(route.indexOf('pre')>0?'-pre':'-kg1')+'.png'});
}
console.log('ERRS', JSON.stringify(errs.slice(0,4)));
await br.close(); srv.kill();
