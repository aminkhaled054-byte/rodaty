import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9302, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(3800);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(800); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-skills/0'); }catch(e){ location.hash='#/dars/pre-skills/0'; } });
for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(300); }
await sleep(700);
await page.evaluate(()=>{ const cards=[...document.querySelectorAll('.step-card')]; const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||'')); if(play) play.__mount(); });
await sleep(1800);
let rounds=[];
for (let i=0;i<95;i++){
  const st = await page.evaluate(()=> new Promise(res=>{
    const cards=[...document.querySelectorAll('.step-card')];
    const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
    if(!play) return res({err:'gone'});
    const txt=(play.innerText||'').replace(/\n/g,' | ');
    const rm=/جولة\s*([٠-٩0-9]+)\s*من/.exec(txt);
    const btns=[...play.querySelectorAll('.mem-card')];
    if(!btns.length){
      /* مش لعبة الذاكرة: نلعب اللعبة التانية بضغطة عامة */
      const g=[...play.querySelectorAll('.ge-host button')].filter(b=>!/اسمع|استمع|تاني|🔊/.test(b.textContent||''));
      if(g.length){ g[0].click(); return res({act:'other', txt:txt.slice(0,40)}); }
      const cont=[...document.querySelectorAll('button')].find(b=>/كمّل|التالي/.test(b.textContent||'')&&b.offsetParent&&!b.disabled);
      if(cont){ cont.click(); return res({act:'cont'}); }
      return res({txt:txt.slice(0,80), done:true});
    }
    const by={};
    btns.forEach(b=>{ if(!b.classList.contains('done')){ const k=b.dataset.id||''; (by[k]=by[k]||[]).push(b); } });
    const pair=Object.keys(by).find(k=>by[k].length>=2);
    if(pair){ by[pair][0].click(); by[pair][1].click(); return res({act:'pair', round:rm?rm[1]:null, left:btns.filter(b=>!b.classList.contains('done')).length}); }
    const free=btns.filter(b=>!b.classList.contains('flipped')&&!b.classList.contains('done'));
    if(free.length>=2){ free[0].click(); return res({act:'flip', round:rm?rm[1]:null}); }
    return res({act:'wait', round:rm?rm[1]:null});
  }));
  if (st.act) rounds.push(st.act+(st.round?('@'+st.round):''));
  if (st.done) { console.log('PLAYDONE '+JSON.stringify(st)); break; }
  await sleep(st.act==='pair'?700:500);
}
console.log('ROUNDS '+JSON.stringify(rounds.slice(-12)));
console.log('FINAL '+JSON.stringify(await page.evaluate(()=>{ const cards=[...document.querySelectorAll('.step-card')]; const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||'')); return play?(play.innerText||'').replace(/\n/g,' | ').slice(0,120):null; })));
await br.close(); srv.kill();
