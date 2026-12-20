import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9155, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(900);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
const routes=['#/home','#/games','#/report','#/book/pre-numbers','#/book/pre-letters','#/book/kg1-ar-letters','#/dars/pre-numbers/2'];
for(const r of routes){
  await page.evaluate((r)=>{try{App.go(r)}catch(e){location.hash=r}},r);
  await sleep(1600);
  /* ننزل لآخر المحتوى جوّه أي حاوية بتسكرول (الصفحة نفسها مبتسكرولش) */
  await page.evaluate(()=>{
    [document.scrollingElement, ...document.querySelectorAll('.screen, #app, main, .steps, .steps-body')].forEach(el=>{
      try { if (el && el.scrollHeight > el.clientHeight + 4) el.scrollTop = el.scrollHeight; } catch (e) {}
    });
    try { window.scrollTo(0, document.body.scrollHeight); } catch (e) {}
  });
  await sleep(700);
  const m=await page.evaluate(()=>{
    const tabs=document.getElementById('tabs');
    const tr=tabs?tabs.getBoundingClientRect():null;
    const scr=document.querySelector('.screen');
    if(!scr) return {err:'no screen'};
    /* آخر عنصر مرئي فيه نص/زرار جوّه الشاشة */
    let worst=null;
    scr.querySelectorAll('*').forEach(el=>{
      if(el.closest('#tabs')) return;
      const cs=getComputedStyle(el);
      if(cs.position==='fixed') return;
      const r2=el.getBoundingClientRect();
      if(r2.height<6||r2.width<6) return;
      const txt=(el.textContent||'').trim();
      const interactive=(el.tagName==='BUTTON'||el.tagName==='A'||el.tagName==='INPUT');
      if(!interactive && !(txt.length&&txt.length<40)) return;
      if(!worst||r2.bottom>worst.bottom) worst={bottom:Math.round(r2.bottom),tag:el.tagName+'.'+String(el.className).split(' ')[0],txt:txt.slice(0,18)};
    });
    return {tabsTop:tr?Math.round(tr.top):null, tabsShown:tabs?getComputedStyle(tabs).display:null,
      worst, overlap: (tr&&worst)?Math.round(worst.bottom-tr.top):null, vh:innerHeight,
      scrollBottom: Math.round(document.documentElement.scrollHeight)};
  });
  console.log(r, JSON.stringify(m));
}
await br.close(); srv.kill();
