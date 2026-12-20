import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9138, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const vp of [{width:1280,height:720},{width:360,height:745}]){
  const page=await br.newPage(); await page.setViewport({...vp,deviceScaleFactor:1,hasTouch:true,isMobile:vp.width<500});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(900);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1200);
  await page.evaluate(()=>{
    const w=document.querySelector('.steps');
    for(let i=0;i<5;i++){try{w.__complete(i)}catch(e){}}
    const cards=[...w.querySelectorAll('.step-card')];
    let gi=cards.findIndex(c=>c.__mountKey==='count');
    if(gi<0) gi=cards.findIndex(c=>c.querySelector('.ge-host'));
    try{ w.__show(gi); }catch(e){}
    try{ document.querySelector('.dars-num').classList.add('late-step'); }catch(e){}
    try{ cards[gi].__mount && cards[gi].__mount(); }catch(e){}
  });
  await page.evaluate(()=>{
    const row=document.querySelector('.count-row'); if(row){ row.innerHTML=''; row.setAttribute('data-n','9'); for(let i=0;i<9;i++){const s=document.createElement('span'); s.className='count-obj'; row.appendChild(s);} }
  });
  await sleep(600);
  const m=await page.evaluate(()=>{
    const kids=(sel)=>{const p=document.querySelector(sel);if(!p)return null;return [...p.children].map(c=>{const r=c.getBoundingClientRect();return {t:c.tagName+'.'+(String(c.className)||'').split(' ').filter(Boolean).slice(0,3).join('.'),y:Math.round(r.y),h:Math.round(r.height),b:Math.round(r.bottom),txt:(c.textContent||'').trim().slice(0,14)}})};
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
      return {y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height),pos:cs.position,padB:cs.paddingBottom,marT:cs.marginTop,marB:cs.marginBottom,ov:cs.overflowY,disp:cs.display};};
    const chain=[]; let e=document.querySelector('.opts');
    while(e && e!==document.body){ chain.push({tag:e.tagName+'.'+(e.className||'').toString().split(' ').filter(Boolean).slice(0,3).join('.'),...R(e)}); e=e.parentElement; }
    const sb=document.querySelector('.steps-body');
    return {vh:innerHeight, bodyCls:document.body.className, chain,
      next:R(document.querySelector('.steps-next')), foot:R(document.querySelector('.steps-foot')),
      dots:R(document.querySelector('.steps-dots')), row:R(document.querySelector('.count-row')),
      opts:R(document.querySelector('.opts')), q:R(document.querySelector('.q')), listen:R(document.querySelector('.game-listen')),
      sbScroll:{sh:sb?sb.scrollHeight:0, ch:sb?sb.clientHeight:0},
      rowCount:(document.querySelectorAll('.count-row .count-obj')||[]).length,
      rowLines:(()=>{const r=document.querySelector('.count-row');if(!r)return 0;const ys=new Set([...r.children].map(c=>Math.round(c.getBoundingClientRect().y)));return ys.size})(),
      objW:(()=>{const o=document.querySelector('.count-obj');return o?Math.round(o.getBoundingClientRect().width):0})(),
      rowW:(()=>{const r=document.querySelector('.count-row');return r?{w:Math.round(r.getBoundingClientRect().width),pad:getComputedStyle(r).padding,gap:getComputedStyle(r).gap}:null})(),
      perLine:(()=>{const r=document.querySelector('.count-row');if(!r)return null;const m={};[...r.children].forEach(c=>{const y=Math.round(c.getBoundingClientRect().y);m[y]=(m[y]||0)+1});return m})(),
      ov:(()=>{const o=document.querySelector('.stu-ov');return o?{y:Math.round(o.getBoundingClientRect().y),h:Math.round(o.getBoundingClientRect().height)}:null})(),
      hit:(()=>{const o=document.querySelector('.opt');if(!o)return null;const r=o.getBoundingClientRect();const e=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));return e?(e.tagName+'.'+String(e.className)):null})(),
      clipped:(()=>{const b=document.querySelector('.steps-body'),o=document.querySelector('.opts');if(!b||!o)return null;const rb=b.getBoundingClientRect(),ro=o.getBoundingClientRect();return {optsBottomVsBody:Math.round(ro.bottom-rb.bottom)}})(),
      docScroll:document.documentElement.scrollHeight, sec:kids('.screen.dars-num'), host:kids('.ge-host'), stepsKids:kids('.steps')};
  });
  console.log(vp.width+'x'+vp.height, JSON.stringify(m));
  await page.screenshot({path:`/tmp/ge2-${vp.width}.png`});
  await page.close();
}
await br.close(); srv.kill();
