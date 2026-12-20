import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9248, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2300); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const out = await page.evaluate(()=>{
  const A=App.addProfile({name:'بَطَل١'}); const Bp=App.addProfile({name:'بَطَل٢'});
  const sid1=window.__sid, scope1=childScope();
  // محاولة تغيير currentId من برّه (زي ما save() كانت بتعمل)
  App.state.name='بَطَل١'; try{ App.save(); }catch(e){}
  const scope2=childScope(), sid2=window.__sid;
  const r={B:Bp.id, sid1, scope1, scope2, sid2, stable: scope1===scope2 && sid1===sid2};
  App.switchChild(A.id);
  r.afterSwitch=childScope();
  return r;
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
