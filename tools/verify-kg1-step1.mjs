import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9307, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
// سجّل كل نداء صوت
await page.evaluate(()=>{window.__au=[]; const op=Voice.play.bind(Voice), os=Voice.seq.bind(Voice);
  Voice.play=function(k,o){window.__au.push('play:'+k); return op(k,o);};
  Voice.seq=function(l,o){window.__au.push('seq:'+JSON.stringify(l)); return os(l,o);};});
const stars=async()=>page.evaluate(()=>{const e=document.querySelector('.hdr-stars, .stars-pill, .star-count, [class*=star]'); return e?e.textContent.trim():null;});
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';});
await sleep(3200);
const step1=await page.evaluate(()=>{
  const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
  const g=document.querySelector('[data-goal]');
  const ls=(CURRICULUM.find(l=>l.id==='kg1').subjects[0].books[0].lessons||[])[0];
  const gr=g?g.getBoundingClientRect():null;
  return {head:card?(card.querySelector('.step-h')||{}).textContent:null,
    audio:window.__au.slice(), goalEl:g?g.textContent.trim():null,
    goalRect:gr?{w:Math.round(gr.width),h:Math.round(gr.height),y:Math.round(gr.y)}:null,
    lsGoal:ls.goal||null, lsSkill:ls.skill_id||null, attached:window.__kg1GoalsAttached||0,
    listenLabel:(document.querySelector('.say-again')||{}).textContent};
});
console.log('STEP1',JSON.stringify(step1,null,1));
console.log('stars@step1', await stars());
await page.screenshot({path:'/downloads/v1016-step1.png'});
// كمّل الدرس للآخر وشوف النجمة
for(let i=0;i<6;i++){ await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(b)b.click();}); await sleep(1500); }
const end=await page.evaluate(()=>({head:(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); return c?(c.querySelector('.step-h')||{}).textContent:null;})(), done:(document.body.innerText.match(/خلصت/g)||[]).length}));
console.log('END',JSON.stringify(end),'stars@end',await stars(),'errors',errs.slice(0,3));
await br.close(); srv.kill();
