import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9284, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,90)));
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
// profile: continue as guest
for (let g=0; g<3; g++){
  const c = await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return (b.textContent||'').trim();} return null; });
  if(!c) break; await sleep(1200);
}
await sleep(1000);
const lessons = await page.evaluate(()=>{
  const out=[];
  (function walk(n){ if(!n||typeof n!=='object') return; if(Array.isArray(n)){n.forEach(walk);return;}
    if(n.books){ n.books.forEach(b=>{ if(/^pre-/.test(b.id||'')) (b.lessons||[]).forEach((l,i)=>out.push({book:b.id, idx:i, id:l.id, games:(l.games||[]).map(g=>g.key)})); }); }
    Object.keys(n).forEach(k=>{ if(k!=='books') walk(n[k]); }); })((typeof CURRICULUM!=='undefined')?CURRICULUM:null);
  return out;
});
console.log('LESSONS ' + lessons.length);
const from = +(process.argv[2]||0), to = +(process.argv[3]||lessons.length);
const results=[];
for (let k=from; k<Math.min(to,lessons.length); k++){
  const L = lessons[k];
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/${L.book}/${L.idx}`);
  let ok=false;
  for (let w=0; w<10; w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0){ok=true;break;} await sleep(400); }
  await sleep(900);
  const mounted = await page.evaluate(()=>{
    const cards=[...document.querySelectorAll('.step-card')].filter(c=>c.__mountKey);
    const out=[];
    cards.forEach(c=>{ try{ c.__mount(); }catch(e){} });
    return new Promise(res=>setTimeout(()=>{
      cards.forEach(c=>{
        const h=c.querySelector('.ge-host');
        out.push({ key:c.__mountKey, kids:h?h.children.length:-1, btns:h?h.querySelectorAll('button').length:0, canvas:h?h.querySelectorAll('canvas').length:0 });
      });
      res(out);
    }, 700));
  });
  const declared = L.games;
  const seen = mounted.map(m=>m.key);
  const missing = declared.filter(d=>seen.indexOf(d)<0);
  const dead = mounted.filter(m=>m.kids<1 || (m.btns===0 && m.canvas===0)).map(m=>m.key);
  results.push({ id:L.id, declared, seen, missing, dead, ok });
  console.log('R ' + JSON.stringify(results[results.length-1]));
}
const good = results.filter(r=>r.missing.length===0 && r.dead.length===0).length;
console.log('SUMMARY ' + JSON.stringify({checked: results.length, allGamesRender: good, missingKeys: results.filter(r=>r.missing.length).length, deadHosts: results.filter(r=>r.dead.length).length}));
console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await br.close(); srv.kill();
