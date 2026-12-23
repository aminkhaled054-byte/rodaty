import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9304, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2500);
const head=async()=>page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); return c?(c.querySelector('.step-h')||{}).textContent:'';});
for(let i=0;i<8;i++){ if(/اكتب/.test(await head())) break; await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();}); await sleep(1500); }
const seg=await page.evaluate(()=>{const gp=window.__guidePath(), flat=window.__gtPath(); const counts=Object.keys(gp).map(k=>gp[k].length); const out=[]; let i=0; for(const c of counts){ out.push(flat.slice(i,i+c)); i+=c; } return out;});
for(const s of seg){ await page.mouse.move(s[0][0],s[0][1]); await page.mouse.down(); for(const [x,y] of s){ await page.mouse.move(x,y,{steps:2}); await sleep(10);} await page.mouse.up(); await sleep(350);}
await sleep(700);
const live=await page.evaluate(()=>{const el=document.querySelector('.lk-praise'); if(!el)return {none:true}; const r=el.getBoundingClientRect(); return {op:getComputedStyle(el).opacity,w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y),txt:el.textContent.trim(),face:(()=>{const f=el.querySelector('.lk-face'); if(!f)return null; const fr=f.getBoundingClientRect(); return {w:Math.round(fr.width),h:Math.round(fr.height),nat:f.naturalWidth};})()};});
console.log('LIVE@700ms:',JSON.stringify(live));
await page.screenshot({path:'/downloads/v1014-praise-fixed.png'});
// عيّنات كل ١٠٠ms لمدة ٦ ثواني: المقاس الحقيقي للسطر + الخطوة الظاهرة
const rows=await page.evaluate(async ()=>{
  const out=[];
  for(let i=0;i<60;i++){
    const el=document.querySelector('.lk-praise');
    const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
    let rec=null;
    if(el){ const r=el.getBoundingClientRect(); rec={op:getComputedStyle(el).opacity,w:Math.round(r.width),h:Math.round(r.height),y:Math.round(r.y),x:Math.round(r.x),txt:el.textContent.trim().slice(0,20),inVisibleCard:!!(card&&card.contains(el))}; }
    out.push({t:i*100,row:rec,head:card?(card.querySelector('.step-h')||{}).textContent:null});
    if(i===8) window.__shotAt8=true;
    await new Promise(z=>setTimeout(z,100));
  }
  return out;
});
const vis=rows.filter(r=>r.row&&r.row.op!=='0'&&r.row.w>0);
console.log('samples',rows.length,'visible-with-size',vis.length);
console.log('first visible:',JSON.stringify(vis[0]));
console.log('visible span ms:',vis.length?vis[0].t+'→'+vis[vis.length-1].t:'none');
console.log('head timeline:',[...new Set(rows.map(r=>r.head))].join(' | '));
const step4at=rows.find(r=>/شوف الحرف/.test(r.head||''));
console.log('advanced to step4 at ms:',step4at?step4at.t:'never');
console.log('ghost after 6s:',JSON.stringify(rows[rows.length-1].row));
await br.close(); srv.kill();
