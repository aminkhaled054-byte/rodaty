/* الزرارين في خطوة «انطق الحرف»: «قلتها» و«المايك مش مسموح» — كل واحد على صفحة نضيفة */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9332, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
async function open(){
  const page=await br.newPage(); await page.setViewport({width:360,height:791});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
  await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3600);
  // روّح لخطوة ٣ بدوسات حقيقية
  for(let k=0;k<2;k++){
    const box=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(!b)return null; const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};});
    if(box){ await page.mouse.move(box.x,box.y); await page.mouse.down(); await page.mouse.up(); await sleep(1300); }
  }
  return page;
}
const probe=page=>page.evaluate(()=>{
  const nx=document.querySelector('.steps-next');
  const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
  return {head:card?(card.querySelector('.step-h')||{}).textContent:null, next: nx?(!nx.disabled):null, cls: nx?nx.className:null,
    dots:[...document.querySelectorAll('.step-dot')].map(d=>d.className.replace('step-dot','').trim())};
});
async function realClick(page, re){
  const box=await page.evaluate(re=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&new RegExp(re).test(x.textContent||'')); if(!b)return null; const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,txt:b.textContent.trim()};}, re.source);
  if(!box) return null;
  await page.mouse.move(box.x,box.y); await sleep(30); await page.mouse.down(); await sleep(60); await page.mouse.up();
  return box.txt;
}
{ const page=await open(); console.log('قلتها before', JSON.stringify(await probe(page)));
  const t=await realClick(page,/قلتها/); await sleep(2000);
  console.log('قلتها clicked:', t, '→', JSON.stringify(await probe(page))); await page.close(); }
{ const page=await open(); console.log('تخطي before', JSON.stringify(await probe(page)));
  await page.evaluate(()=>{ try{ window.__micSkipShow && window.__micSkipShow(); }catch(e){} });
  await sleep(400);
  const t=await realClick(page,/مش مسموح|كمّل/); await sleep(2000);
  console.log('تخطي clicked:', t, '→', JSON.stringify(await probe(page))); await page.close(); }
await br.close(); srv.kill();
