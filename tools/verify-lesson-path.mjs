/* مسار درس KG1 كامل ١→٦ بدوسات حقيقية (CDP mouse)، مع قياس كل خطوة.
   الاستخدام: node tools/verify-lesson-path.mjs [lessonIndex] */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9331, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const idx=process.argv[2]||'0';
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{window.__au=[]; const op=Voice.play.bind(Voice); Voice.play=function(k,o){window.__au.push('play:'+k); return op(k,o);};});
await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(3800);

const state=()=>page.evaluate(()=>{
  const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
  const nx=document.querySelector('.steps-next');
  let overV=0,overH=0;
  [...document.querySelectorAll('#app *')].filter(e=>e.offsetParent).forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; if(b.bottom>window.innerHeight+1)overV=Math.max(overV,Math.round(b.bottom-window.innerHeight)); if(b.right>window.innerWidth+1)overH=Math.max(overH,Math.round(b.right-window.innerWidth));});
  return {head:card?(card.querySelector('.step-h')||{}).textContent:null, cardH:card?Math.round(card.getBoundingClientRect().height):0,
    next:nx?(!nx.disabled):null, overV, overH, docOverX:document.documentElement.scrollWidth-window.innerWidth, au:window.__au.slice()};
});
async function realClick(sel){
  const box=await page.evaluate(sel=>{
    const el=[...document.querySelectorAll(sel)].find(x=>x.offsetParent&&!x.disabled); if(!el) return null;
    const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};
  },sel);
  if(!box) return false;
  await page.mouse.move(box.x,box.y); await sleep(30); await page.mouse.down(); await sleep(50); await page.mouse.up();
  return true;
}
const rows=[];
async function snap(tag){ const s=await state(); rows.push({tag,...s, au:s.au.join(',')}); return s; }

await snap('1 open');
for(let guard=0; guard<12; guard++){
  const s=await state();
  if(/شوف الحرف في الكلمات/.test(s.head||'')) break;
  if(/صفحة الكتاب/.test(s.head||'')){ await realClick('.book-page'); await sleep(900); }
  if(/انطق الحرف/.test(s.head||'')){
    const hit=await page.evaluate(()=>{
      const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&!/التالي/.test(x.textContent||'')&&/(قلتها|مش مسموح)/.test(x.textContent||''));
      if(!b) return null; b.click(); return b.textContent.trim();
    });
    console.log('mic action:', hit);
    await sleep(1400);
    await snap('mic done');
  }
  if(/اكتب/.test(s.head||'')){ // ارسم المسار
    const seg=await page.evaluate(()=>{ if(!window.__guidePath) return null; const gp=window.__guidePath(), flat=window.__gtPath(); const counts=Object.keys(gp).map(k=>gp[k].length); const out=[]; let i=0; for(const c of counts){ out.push(flat.slice(i,i+c)); i+=c;} return out;});
    if(seg){ for(const st of seg){ await page.mouse.move(st[0][0],st[0][1]); await page.mouse.down(); for(const [x,y] of st){ await page.mouse.move(x,y,{steps:2}); await sleep(8);} await page.mouse.up(); await sleep(300);} await sleep(2600); }
    await snap('after write'); continue;
  }
  const ok=await realClick('.steps-next button, .steps-next');
  await sleep(1200);
  await snap('next→'+(await state()).head);
  if(!ok) break;
}
console.log('PATH'); rows.forEach(r=>console.log(JSON.stringify(r)));
console.log('errors', errs.slice(0,3));
await page.screenshot({path:'/downloads/v1019-path-end.png'});
await br.close(); srv.kill();
