/* إثبات مسار الاسم الحقيقي: كود طفل → /api/child/login → applyChild → App.state.name → كارت الاحتفال */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9009, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.setRequestInterception(true);
page.on('request', req=>{
  const u=req.url();
  if(u.indexOf('/api/child/login')>=0){
    return req.respond({status:200, contentType:'application/json', headers:{'access-control-allow-origin':'*'},
      body: JSON.stringify({token:'test-token', child:{name:'حمزة', level:'pre', grade:'pre'}})});
  }
  if(u.indexOf('/api/')>=0){
    return req.respond({status:200, contentType:'application/json', headers:{'access-control-allow-origin':'*'}, body: JSON.stringify({ok:true, items:[]})});
  }
  req.continue();
});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
const typed=await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(!i) return 'no-input'; i.value='CH-TEST1'; i.dispatchEvent(new Event('input',{bubbles:true})); const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b) b.click(); return 'clicked';});
await sleep(3200);
const st=await page.evaluate(()=>({name:(App.state||{}).name||'', lvl:(App.state||{}).curLevel||'', profiles:(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').profiles||[]).map(p=>p.name)}));
console.log('TYPED', typed, 'STATE', JSON.stringify(st));
const title=await page.evaluate(()=>{
  const d=document.createElement('div'); document.body.appendChild(d);
  Celebrate.win({host:d, title:'شاطر يا ' + ((App.state&&App.state.name)||'بطل') + '!', sub:'اختبار'});
  const t=document.querySelector('.cel-card .celeb-title'); return t?t.textContent.trim():'(no card)';
});
console.log('CELEB_TITLE', title);
await page.screenshot({path:'test-artifacts/name-kidcode.png'});
await br.close(); srv.kill();
