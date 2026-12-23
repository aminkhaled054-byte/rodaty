/* مسار ١→٦ لدرس حرف على ٣ مقاسات + سكرين لكل خطوة.
   الاستخدام: node tools/verify-letters-bsm.mjs */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=9335, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ALL=[['ب','1'],['س','11'],['م','23']];   // indices in kg1-ar-letters
const only=process.argv.includes('--lesson')?process.argv[process.argv.indexOf('--lesson')+1]:null;
const LESSONS=only?ALL.filter(x=>x[0]===only):ALL;
const SIZES=[[360,791],[390,844],[412,915]];
const OUT='/downloads/bsm'; fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const report=[];
for(const [name,idx] of LESSONS){
  for(const [w,h] of SIZES){
    const page=await br.newPage(); await page.setViewport({width:w,height:h});
    const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,100)));
    await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
    for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
    await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(2600);
    const state=async()=>{ try { return await page.evaluate(()=>{
      const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
      const nx=document.querySelector('.steps-next');
      let overV=0,overH=0;
      [...document.querySelectorAll('#app *')].filter(e=>e.offsetParent).forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; if(b.bottom>window.innerHeight+1)overV=Math.max(overV,Math.round(b.bottom-window.innerHeight)); if(b.right>window.innerWidth+1)overH=Math.max(overH,Math.round(b.right-window.innerWidth));});
      const img=card?card.querySelector('img'):null; const ir=img?img.getBoundingClientRect():null;
      return {head:card?(card.querySelector('.step-h')||{}).textContent:null, cardH:card?Math.round(card.getBoundingClientRect().height):0,
        next:nx?!nx.disabled:null, overV, overH, docOverX:document.documentElement.scrollWidth-window.innerWidth,
        img:ir?{w:Math.round(ir.width),h:Math.round(ir.height),nat:img.naturalWidth}:null};
    }); } catch(e){ return {head:'(خرج من الدرس)', cardH:0, next:null, overV:0, overH:0, docOverX:0, img:null, gone:true}; } };
    async function shot(tag){ const s=await state(); try{ await page.screenshot({path:`${OUT}/${name}-${w}x${h}-${tag}.png`}); }catch(e){} report.push({lesson:name,w,h,tag,...s,err:errs.slice(0,1)}); return s; }
    await shot('1');
    for(let guard=0;guard<14;guard++){
      const s=await state();
      if(s.gone){ report.push({lesson:name,w,h,tag:'end',head:'(خرج من الدرس بعد الإتمام)',overV:0,overH:0,docOverX:0,err:[]}); break; }
      if(/شوف الحرف في الكلمات/.test(s.head||'') && s.next) break;
      if(/شوف الحرف في الكلمات/.test(s.head||'')){
        await page.evaluate(()=>{const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); const o=card.querySelector('.fl-cards > *, [data-tap], .fl-card'); if(o)o.click();});
        await sleep(1500); await shot('6'); break;
      }
      if(/صفحة الكتاب/.test(s.head||'')){ await page.evaluate(()=>{const b=document.querySelector('.book-page'); if(b)b.click();}); await sleep(900); }
      if(/انطق الحرف/.test(s.head||'')){ await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/(قلتها|مش مسموح)/.test(x.textContent||'')); if(b)b.click();}); await sleep(900); }
      if(/اكتب/.test(s.head||'')){
        const seg=await page.evaluate(()=>{ if(!window.__guidePath) return null; const gp=window.__guidePath(), flat=window.__gtPath(); const counts=Object.keys(gp).map(k=>gp[k].length); const out=[]; let i=0; for(const c of counts){ out.push(flat.slice(i,i+c)); i+=c;} return out;});
        if(seg){
          for(const st of seg){
            const pts=(st||[]).filter(q=>Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1]));
            if(pts.length<2) continue;
            try{
              await page.mouse.move(pts[0][0],pts[0][1]); await page.mouse.down();
              for(const [x,y] of pts){ await page.mouse.move(x,y,{steps:2}); await sleep(8); }
              await page.mouse.up(); await sleep(280);
            }catch(eMv){ console.log('trace move skip', String(eMv).slice(0,60)); }
          }
          await sleep(2400);
        }
        await shot('5'); continue;
      }
      const box=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(!b)return null; const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};});
      if(!box) break;
      await page.mouse.move(box.x,box.y); await page.mouse.down(); await page.mouse.up(); await sleep(850);
      const s2=await state();
      const tag=(/شوف الكلمة/.test(s2.head||'')?'2':/انطق/.test(s2.head||'')?'3':/صفحة الكتاب/.test(s2.head||'')?'4':/اكتب/.test(s2.head||'')?'5':'6');
      await shot(tag);
    }
    await page.close();
  }
}
fs.writeFileSync('/tmp/bsm-report-'+(only||'all')+'.json', JSON.stringify(report,null,1));
const bad=report.filter(r=>r.overV>0||r.overH>0||r.docOverX>0||(r.err&&r.err.length));
console.log('قياسات:',report.length,'· مشاكل:',bad.length);
report.forEach(r=>console.log(`${r.lesson} ${r.w}x${r.h} خطوة ${r.tag}: ${r.head} · cardH ${r.cardH} · next ${r.next} · overV ${r.overV} · overH ${r.overH} · docX ${r.docOverX}${r.img?(' · img '+r.img.w+'x'+r.img.h):''}`));
if(bad.length) console.log('BAD', JSON.stringify(bad.slice(0,4)));
await br.close(); srv.kill();
