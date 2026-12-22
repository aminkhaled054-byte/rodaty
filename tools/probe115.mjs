import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9951';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const base=`http://127.0.0.1:${PORT}/index.html?t=`;
const snap=p=>p.evaluate(()=>{let v2=null;try{v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null')}catch(e){}
  return {sid:window.__sid||null,count:(v2&&v2.profiles||[]).length,currentId:(v2||{}).currentId,
    p:((v2&&v2.profiles)||[]).map(x=>({id:x.id,name:x.name,scope:x.scope||null,stars:x.stars,learned:Object.keys(x.learned||{})})),
    header:(document.getElementById('star-count')||{}).textContent||'', stateStars:(window.App&&App.state&&App.state.stars)||0}});
// A) جهاز جديد تمامًا
let p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto(base+Date.now(),{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear());
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
console.log('A_FRESH',JSON.stringify(await snap(p)));
// B) جهاز عنده بروفايل قديم (زي الأندرويد)
await p.evaluate(()=>{localStorage.clear();
  const pr={id:'pmxx8zyst2acw',name:'حمزة KG1',avatar:'🦁',color:'coral',stars:3,learned:{'dars_kg1-ar-let-01':true},plays:2,games:{},level:2,curLevel:'kg1',created:'2026-12-01'};
  localStorage.setItem('rodaty_v2',JSON.stringify({profiles:[pr],currentId:pr.id,sound:true}));
  localStorage.setItem('rodaty_stars_pmxx8zyst2acw','3');});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
console.log('B_EXISTING',JSON.stringify(await snap(p)));
// C) آيفون: مفيش بروفايل + شخصية جاهزة + السين اتعلم على السكوب
await p.evaluate(()=>{localStorage.clear();
  localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza'}));
  localStorage.setItem('rodaty_stars_preset-hamza','4');
  localStorage.setItem('rodaty_learned_preset-hamza',JSON.stringify({'dars_kg1-ar-let-01':true}));});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
console.log('C_IPHONE',JSON.stringify(await snap(p)));
// C2: أقفل وافتح — السين لسه متعلّم والميم مفتوح؟
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
const c2=await p.evaluate(()=>{let v2=null;try{v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null')}catch(e){}
  const pr=(v2&&v2.profiles||[])[0]||{};
  let lock=null,learnedSein=null,learnedMim=null;
  try{
    const C=window.CURRICULUM||[];
    let bk=null; C.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{ if(b.id==='kg1-ar-letters') bk=b; })));
    const seinIdx=(bk.lessons||[]).findIndex(l=>l.letter==='س');
    const mimIdx=(bk.lessons||[]).findIndex(l=>l.letter==='م');
    learnedSein=!!(pr.learned||{})['dars_'+(bk.lessons[seinIdx]||{}).id];
    learnedMim=!!(pr.learned||{})['dars_'+(bk.lessons[mimIdx]||{}).id];
    if(window.Unlock&&Unlock.lessonLock){ bk.subjectId='ar-letters'; lock=Unlock.lessonLock(bk,mimIdx)?'LOCKED':'OPEN'; }
  }catch(e){ lock='ERR '+e.message; }
  return {sid:window.__sid||null,stars:pr.stars,learnedSein,learnedMim,seinToMim:lock,stateStars:(window.App&&App.state&&App.state.stars)||0}});
console.log('C2_REOPEN',JSON.stringify(c2));
await br.close(); srv.kill();
