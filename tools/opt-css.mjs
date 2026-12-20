import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9001, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1300);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2200);
for(let i=0;i<12;i++){const a=await page.evaluate(()=>{const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent&&!b.classList.contains('is-done')); if(bs.length){const hit=bs.find(b=>b.querySelector('svg'))||bs[0]; hit.click(); return 'b';} return 'x';}); if(a!=='b')break; await sleep(1400);}
const out=await page.evaluate(()=>{
  const card0=[...document.querySelectorAll('.step-card')].find(c=>c.offsetParent);
  const c0s=getComputedStyle(card0); const c0r=card0.getBoundingClientRect();
  const bodyEl=document.querySelector('.steps-body'); const bs=getComputedStyle(bodyEl);
  let found=[];
  try{ for(const sh of document.styleSheets){ let rs=[]; try{rs=sh.cssRules||[]}catch(e){continue}
    for(const r of rs){ if(r.selectorText && /steps-body\s*>\s*\.step-card/.test(r.selectorText)) found.push(r.selectorText+' => '+r.style.cssText.slice(0,80)); } } }catch(e){}
  const sel='body.in-lesson .letter-page .steps-body > .step-card';
  const info={foundRules:found, matches:card0.matches(sel), bodyClass:document.body.className, alignSelf:getComputedStyle(card0).alignSelf, flex:getComputedStyle(card0).flex, parentTag:card0.parentElement.tagName+'.'+card0.parentElement.className, inLessonAncestor:!!card0.closest('.letter-page'), cardW:Math.round(c0r.width), cardDisplay:c0s.display, cardWidth:c0s.width, cardMaxW:c0s.maxWidth, cardInline:card0.getAttribute('style'), bodyDisplay:bs.display, bodyAlign:bs.alignItems, bodyFlexDir:bs.flexDirection, bodyW:Math.round(bodyEl.getBoundingClientRect().width)};
  const o=document.querySelector('.opts'); if(!o) return Object.assign({err:'no .opts'},info);
  const cs=getComputedStyle(o); const b=o.getBoundingClientRect();
  const card=o.querySelector('.opt'); const ccs=card?getComputedStyle(card):null; const cr=card?card.getBoundingClientRect():null;
  return Object.assign(info,{opts:{display:cs.display,cols:cs.gridTemplateColumns,width:Math.round(b.width),cls:o.className},
          opt:{w:cr&&Math.round(cr.width),h:cr&&Math.round(cr.height),minH:ccs&&ccs.minHeight,ar:ccs&&ccs.aspectRatio,fs:ccs&&ccs.fontSize,cls:card&&card.className},
          parents:(()=>{let p=o.parentElement,arr=[];for(let i=0;i<4&&p;i++){arr.push(p.className+':'+Math.round(p.getBoundingClientRect().width));p=p.parentElement;}return arr;})()});
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
