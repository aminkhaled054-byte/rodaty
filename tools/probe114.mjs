import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9950';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
// simulate Amin's iPhone: no rodaty_v2, preset kid, 4 stars on the preset scope, sein learned on the scope key
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{
  localStorage.clear();
  localStorage.setItem('rodaty_kid', JSON.stringify({who:'hamza'}));
  localStorage.setItem('rodaty_stars_preset-hamza','4');
  localStorage.setItem('rodaty_learned_preset-hamza', JSON.stringify({'dars_kg1-ar-let-01':true,'dars_kg1-ar-let-12':true}));
});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
const r1=await p.evaluate(()=>{
  let v2=null; try{ v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null'); }catch(e){}
  return {sid:window.__sid||null, profiles:(v2&&v2.profiles||[]).map(x=>({id:x.id,name:x.name,scope:x.scope,stars:x.stars,learned:Object.keys(x.learned||{}).length})), currentId:(v2||{}).currentId,
    starsKeyLeft:localStorage.getItem('rodaty_stars_preset-hamza'), learnedKeyLeft:localStorage.getItem('rodaty_learned_preset-hamza'),
    flag:localStorage.getItem('rodaty_scope_migrated_v2__preset-hamza')};
});
console.log('AFTER_BOOT',JSON.stringify(r1));
const r2=await p.evaluate(()=>{let st=null;try{st=window.App.state.stars}catch(e){}
  const sc=document.getElementById('star-count');
  const keys=Object.keys(localStorage).filter(k=>/stars|learned|v2/.test(k));
  return {appStars:st, header:(sc&&sc.textContent)||'', scope:(window.childScope?window.childScope():null), keys:keys.map(k=>k+'='+localStorage.getItem(k)).slice(0,6)}});
console.log('STATE',JSON.stringify(r2));
// reload: must stay the same profile, no double-migration
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2200);
const r3=await p.evaluate(()=>{let v2=null;try{v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null')}catch(e){}
  return {sid:window.__sid||null,count:(v2&&v2.profiles||[]).length,stars:((v2&&v2.profiles||[])[0]||{}).stars,learned:Object.keys(((v2&&v2.profiles||[])[0]||{}).learned||{}).length,stateStars:(window.App&&App.state&&App.state.stars)||0}});
console.log('AFTER_RELOAD',JSON.stringify(r3));
await br.close(); srv.kill();
