import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B=process.env.BASE||'http://127.0.0.1:9731';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
const p=await br.newPage(); await p.setViewport({width:320,height:791,isMobile:true,hasTouch:true});
await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
await p.evaluate(()=>{location.hash='#/dars/pre-numbers/8';}); await sleep(3000);
const o=await p.evaluate(()=>{
  const b=document.querySelector('.steps-dots .steps-restart'); const row=document.querySelector('.steps-dots');
  const cs=getComputedStyle(b), rs=getComputedStyle(row);
  const rules=[]; try{ for(const ss of document.styleSheets){ try{ for(const r of ss.cssRules){ if(r.selectorText && /steps-restart/.test(r.selectorText) && r.style.width) rules.push(r.selectorText+' {width:'+r.style.width+'}'); } }catch(e){} } }catch(e){}
  return {btn:{flex:cs.flex, basis:cs.flexBasis, shrink:cs.flexShrink, w:cs.width, minW:cs.minWidth, maxW:cs.maxWidth, pad:cs.padding, ws:cs.whiteSpace, ov:cs.overflow, order:cs.order},
    row:{wrap:rs.flexWrap, h:rs.height, minH:rs.minHeight, jc:rs.justifyContent}, widthRules:rules.slice(0,5)};
});
console.log('BTN '+JSON.stringify(o));
await br.close();
