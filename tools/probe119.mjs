import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9958';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();
  localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza'}));
  localStorage.setItem('rodaty_stars_preset-hamza','4');
  localStorage.setItem('rodaty_learned_preset-hamza',JSON.stringify({'dars_kg1-ar-let-01':true}));});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2800);
// علّم السين من داخل التطبيق
const mark=await p.evaluate(()=>{try{ App.state.learned['dars_kg1-ar-let-10']=true; App.save(); }catch(e){return 'ERR '+e.message}
  let v2=null;try{v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null')}catch(e){}
  return {sid:window.__sid||null,learned:Object.keys(((v2||{}).profiles||[{}])[0].learned||{})}});
console.log('MARK_SEIN',JSON.stringify(mark));
// اقفل وافتح
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2800);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2600);
const rows=await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('a,div').forEach(e=>{
    const t=(e.innerText||'').replace(/\s+/g,' ').trim();
    if(/حرف (سِين|مِيم|أَلِف)/.test(t) && t.length<40){ out.push({t,locked:/🔒/.test(t)}); }
  });
  let v2=null;try{v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null')}catch(e){}
  const pr=((v2||{}).profiles||[])[0]||{};
  return {rows:out.slice(0,6),sid:window.__sid||null,stars:pr.stars,learned:Object.keys(pr.learned||{})};
});
console.log('BOOKLIST',JSON.stringify(rows));
await p.screenshot({path:'/tmp/booklist-after-sein-390.png'});
await br.close(); srv.kill();
