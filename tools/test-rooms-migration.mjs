/* test-rooms-migration.mjs — يثبت حالتين: تثبيت قديم بحروف بيتحوّل، وأسماء مخصصة مابتتلمسش */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9461, B='http://127.0.0.1:'+PORT;
const KEY='rodaty.mgr.v1', MIG='rodaty.mgr.roomsRenamed.v1';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});

async function login(page){
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/مديرة/.test(e.textContent||'')&&e.offsetParent!==null); if(b)b.click();});
  await sleep(400);
  await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')];
    if(ins[0]){ins[0].value='HAMZA-2026'; ins[0].dispatchEvent(new Event('input',{bubbles:true}));}
    if(ins[2]){ins[2].value='1234'; ins[2].dispatchEvent(new Event('input',{bubbles:true}));}});
  await sleep(200);
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/دخول/.test(e.textContent||'')&&e.offsetParent!==null); if(b)b.click();});
  await sleep(2200);
}
async function names(page){
  return await page.evaluate(()=>{ try { const d=JSON.parse(localStorage.getItem('rodaty.mgr.v1')||'null'); return d&&d.classes?d.classes.map(c=>c.name):null; } catch(e){ return null; } });
}
async function fresh(){
  const page=await br.newPage(); await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await page.goto(B+'/manager.html?t='+Date.now(),{waitUntil:'networkidle2'}); await sleep(2000);
  await page.evaluate(()=>{try{localStorage.clear();}catch(e){}});
  await page.reload({waitUntil:'networkidle2'}); await sleep(1800);
  await login(page);
  return page;
}

/* ===== ١) تثبيت قديم بأسماء حروف ===== */
let page=await fresh();
await page.evaluate((KEY,MIG)=>{
  const d=JSON.parse(localStorage.getItem(KEY));
  const L=['أ','ب','ج','د','هـ'];
  d.classes.forEach((c,i)=>{ c.name=L[i]; });
  localStorage.setItem(KEY,JSON.stringify(d));
  localStorage.removeItem(MIG);
},KEY,MIG);
await page.reload({waitUntil:'networkidle2'}); await sleep(1800);
await login(page);
await sleep(1200);
await page.screenshot({path:'/downloads/rooms-mig-after.png'});
const afterMig=await names(page);
const migFlag=await page.evaluate(k=>localStorage.getItem(k),MIG);
console.log('١) تثبيت قديم — الأسماء بعد الترحيل:', JSON.stringify(afterMig), '| العلم:', migFlag);
await page.close();

/* ===== ٢) أسماء مخصصة ===== */
page=await fresh();
const CUSTOM=['قاعة النور','قاعة الفجر','KG1 الكبار'];
await page.evaluate((KEY,MIG,CUSTOM)=>{
  const d=JSON.parse(localStorage.getItem(KEY));
  d.classes.slice(0,3).forEach((c,i)=>{ c.name=CUSTOM[i]; });
  localStorage.setItem(KEY,JSON.stringify(d));
  localStorage.removeItem(MIG);
},KEY,MIG,CUSTOM);
await page.reload({waitUntil:'networkidle2'}); await sleep(1800);
await login(page); await sleep(1000);
const afterCustom=await names(page);
const flag2=await page.evaluate(k=>localStorage.getItem(k),MIG);
console.log('٢) أسماء مخصصة — قبل:', JSON.stringify(CUSTOM), '| بعد:', JSON.stringify(afterCustom&&afterCustom.slice(0,3)), '| العلم:', flag2);
await page.close();

/* ===== ٣) الترحيل ما بيعملش حاجة تانية ===== */
page=await fresh();
const seedNames=await names(page);
console.log('٣) تثبيت جديد — الأسماء:', JSON.stringify(seedNames));
await page.close();

await br.close(); srv.kill();
