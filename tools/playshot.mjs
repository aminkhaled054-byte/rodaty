import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9297, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:2});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-letters/0'); }catch(e){ location.hash='#/dars/pre-letters/0'; } });
for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
await sleep(1000);
const ok = await page.evaluate(()=> new Promise(res=>{
  const cards=[...document.querySelectorAll('.step-card')];
  const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
  if(!play) return res(false);
  try{ play.__mount(); }catch(e){}
  setTimeout(()=>{
    /* نظهر كارت اللعب بس للتصوير — تعديل DOM في المتصفح، مش في التطبيق */
    const host=play.parentNode;
    [...host.children].forEach(c=>{ if(c!==play) c.style.display='none'; });
    play.style.display='block'; play.style.height='auto'; play.style.opacity='1';
    play.scrollIntoView({block:'center'});
    res(true);
  }, 2400);
}));
console.log('SHOT ' + ok);
await sleep(600);

const card = await page.evaluateHandle(()=>{ const cards=[...document.querySelectorAll('.step-card')]; return cards.find(c=>/العب/.test((c.querySelector('.step-h')||{}).textContent||'')); });
if (card) { try { await card.asElement().screenshot({path:'/downloads/tour/letters-play-card.png'}); console.log('ELSHOT ok'); } catch(e) { console.log('ELSHOT_ERR '+e.message); } }
await page.screenshot({path:'/downloads/tour/letters-play-full.png'});
console.log('TEXT ' + JSON.stringify(await page.evaluate(()=>{ const c=[...document.querySelectorAll('.step-card')].find(x=>/العب/.test((x.querySelector('.step-h')||{}).textContent||'')); return c?(c.innerText||'').replace(/\n/g,' | ').slice(0,140):null; })));
await br.close(); srv.kill();
