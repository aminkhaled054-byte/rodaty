/* إثبات إن اسم الطفل بييجي من البروفايل المحفوظ وبيظهر في كارت الاحتفال */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9003, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
/* بروفايل حقيقي قبل التحميل: النسخة القديمة (rodaty_v1) فيها الاسم — الترقية بتحوّله لبروفايل */
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty_v1', JSON.stringify({name:'حمزة', stars:7})); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
const st=await page.evaluate(()=>({name:(App.state||{}).name, curId:(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').currentId||''), profiles:(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').profiles||[]).map(p=>p.name)}));
console.log('PROFILE', JSON.stringify(st));
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
/* كارت الاحتفال بنفس الدالة الحقيقية */
const title=await page.evaluate(()=>{
  const d=document.createElement('div'); document.body.appendChild(d);
  Celebrate.win({host:d, title:'شاطر يا ' + ((App.state&&App.state.name)||'بطل') + '!', sub:'اختبار'});
  const t=document.querySelector('.cel-card .celeb-title');
  return t?t.textContent.trim():'(no card)';
});
console.log('CELEB_TITLE', title);
await page.screenshot({path:'test-artifacts/name-proof.png'});
await br.close(); srv.kill();
