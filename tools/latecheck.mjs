import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9145, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for(const vp of [{width:1280,height:720}]){
  const page=await br.newPage(); await page.setViewport({...vp,deviceScaleFactor:1,hasTouch:true,isMobile:vp.width<500});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(900);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1600);
  /* نمشي لخطوة اللعبة زي الطفل: إتمام الخطوة + دوسة حقيقية على «التالي» */
  for(let i=0;i<5;i++){
    await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){};},i);
    await sleep(250);
    const b=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const r=n.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,dis:n.disabled};});
    if(b.dis) { console.log('LOCKED at step',i); break; }
    await page.mouse.click(b.x,b.y); await sleep(900);
  }
  const st=await page.evaluate(()=>{
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height)}};
    const body=document.querySelector('.steps-body');
    const sec=document.querySelector('.screen.dars-num');
    const opts=[...document.querySelectorAll('.opt')].map(o=>{const r=o.getBoundingClientRect();const e=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));return {t:(o.textContent||'').trim(),y:Math.round(r.y),b:Math.round(r.bottom),hit:e?e.tagName+'.'+String(e.className).split(' ')[0]:null};});
    const row=document.querySelector('.count-row');
    const D=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.y),h:Math.round(r.height),disp:getComputedStyle(e).display,vis:e.offsetParent!==null};};
    return {preIll:D(document.querySelector('.screen.dars-num > .pre-ill')), goal:D(document.querySelector('[data-goal]')), head:D(document.querySelector('.dars-head')), dots:D(document.querySelector('.steps-dots')), late:!!(sec&&sec.classList.contains('late-step')), vh:innerHeight,
      body:R(body), scroll:{sh:body.scrollHeight,ch:body.clientHeight,ov:getComputedStyle(body).overflowY},
      row:R(row), n:row?row.getAttribute('data-n'):null, opts,
      next:R(document.querySelector('.steps-next')), lock:R(document.querySelector('.steps-lock')),
      round:(document.querySelector('.play-top .round')||{}).textContent||''};
  });
  console.log('=== '+vp.width+'x'+vp.height, JSON.stringify(st));
  await page.screenshot({path:`/tmp/cr-${vp.width}.png`});
  /* ٥ جولات: دوسة حقيقية على الإجابة الصح */
  const rounds=[];
  for(let k=0;k<5;k++){
    const t=await page.evaluate(()=>{
      const row=document.querySelector('.count-row'); const n=+row.getAttribute('data-n');
      const ar=String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
      const btn=[...document.querySelectorAll('.opt')].find(o=>String(o.textContent||'').trim()===ar);
      if(!btn) return {err:'no-btn', ar, opts:[...document.querySelectorAll('.opt')].map(o=>o.textContent.trim())};
      const r=btn.getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2,ar,n};
    });
    if(t.err){ rounds.push(t); break; }
    await page.mouse.click(t.x,t.y);
    await sleep(1400);
    const after=await page.evaluate(()=>({round:(document.querySelector('.play-top .round')||{}).textContent||'', n:(document.querySelector('.count-row')||{}).getAttribute?document.querySelector('.count-row').getAttribute('data-n'):null}));
    rounds.push({picked:t.ar, after:after.round, nextN:after.n});
  }
  console.log('ROUNDS '+vp.width, JSON.stringify(rounds));
  /* تدقيق الطبقات: كل position:fixed/absolute بـz-index>100 وبيغطي .steps-body */
  const audit=await page.evaluate(()=>{
    const body=document.querySelector('.steps-body'); const br=body.getBoundingClientRect();
    const out=[];
    document.querySelectorAll('body *').forEach(el=>{
      const cs=getComputedStyle(el); const z=parseInt(cs.zIndex||'0',10);
      if(!(cs.position==='fixed'||cs.position==='absolute')) return;
      if(!(z>100)) return;
      const r=el.getBoundingClientRect(); if(!r.width||!r.height) return;
      const ov=!(r.right<br.left||r.left>br.right||r.bottom<br.top||r.top>br.bottom);
      if(!ov) return;
      out.push({t:el.tagName+'.'+String(el.className).split(' ').slice(0,2).join('.'), z, pos:cs.position, pe:cs.pointerEvents, r:{y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height)}});
    });
    return out;
  });
  console.log('LAYERS '+vp.width, JSON.stringify(audit));
  await page.close();
}
await br.close(); srv.kill();
