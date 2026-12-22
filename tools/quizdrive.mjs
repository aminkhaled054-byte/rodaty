import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mode=process.argv[2]||'low';
const LESSON=process.argv[3]||'kg1-ar-let-01';
const port=mode==='low'?9541:9543;
const srv=spawn('python3',['-m','http.server',String(port)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto(`http://127.0.0.1:${port}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
await p.evaluate((L)=>{try{App.state.learned['dars_'+L]=true}catch(e){}; window.__quickTest=3; location.hash='#/test/'+L;},LESSON); await sleep(2500);
let curQ='', attempts=0, steps=0;
for(let k=0;k<40;k++){
  const done=await p.evaluate(()=>!!document.querySelector('.ts-cel'));
  if(done) break;
  const st=await p.evaluate((L)=>{
    const pe=document.querySelector('.ts-p'); if(!pe) return {wait:true};
    const prompt=pe.textContent.trim();
    const bank=(window.Tests&&Tests.byLesson)?Tests.byLesson(L):[];
    /* نص السؤال في الصفحة ممكن يكون قبله الحرف الكبير (سؤال «إيه اسم الحرف ده») */
    const norm=t=>String(t||'').replace(/[^\u0621-\u064A\u0660-\u0669 ]/g,' ').replace(/\s+/g,' ').trim();
    const np=norm(prompt);
    const q=bank.find(x=>norm(x.prompt)===np) || bank.find(x=>{const bp=norm(x.prompt);return bp.length>12&&np.indexOf(bp.slice(0,12))===0;});
    const all=[...document.querySelectorAll('.ts-opt')];
    return {prompt, answer:q?q.answer:null, opts:all.map(o=>o.textContent.trim()), idx:all.map((o,i)=>o.textContent.trim()?i:-1)};
  },LESSON);
  if(st.wait){ await sleep(400); continue; }
  if(st.answer===null){ console.log('NOBANK',st.prompt.slice(0,25)); break; }
  if(st.prompt!==curQ){ curQ=st.prompt; attempts=0; }
  attempts++;
  const A=String(st.answer).trim();
  const isOrder=Array.isArray(st.answer);
  const wrong=(mode==='low' && attempts===1);
  let pick=[];
  if(isOrder){
    const seq = wrong ? [...st.answer].reverse() : st.answer;
    pick = seq.map(w=>st.idx.find(i=>i>=0 && st.opts[i].includes(String(w))));
  } else {
    const ai=st.idx.find(i=>i>=0 && st.opts[i].includes(A));
    pick=[ wrong ? st.idx.find(i=>i>=0 && i!==ai && !st.opts[i].includes(A)) : ai ];
  }
  if(pick.some(i=>i<0||i===undefined||i===null)){
    const dump=await p.evaluate(()=>{const q=document.querySelector('.ts-q');return q?q.innerHTML.replace(/\s+/g,' ').slice(0,500):'noq';});
    console.log('PICKMISS',JSON.stringify({A,pick,opts:st.opts})); console.log('DUMP',dump); break; }
  console.log('STEP',steps,JSON.stringify(pick),wrong?'W':'C',JSON.stringify(A),st.prompt.slice(0,18),JSON.stringify(st.opts));
  for(const i of pick){ await p.evaluate(i=>{const b=document.querySelectorAll('.ts-opt')[i];if(b)b.click();},i); await sleep(600); }
  steps++;
}
await sleep(1600);
const res=await p.evaluate(()=>{
  const c=document.querySelector('.ts-cel');
  if(!c) return {none:true, body:document.body.innerText.replace(/\n+/g,' | ').slice(0,150)};
  const h=c.querySelector('.h'), s=c.querySelector('.s'), my=c.querySelector('.ts-mystars');
  return {head:h?h.textContent.trim():'', sub:s?s.textContent.trim():'', stars:my?my.textContent.trim():'', btns:[...c.querySelectorAll('button')].map(b=>b.textContent.trim())};
});
console.log('RESULT',JSON.stringify(res),'steps',steps);
await p.screenshot({path:`/tmp/res-${mode}.png`});
await br.close(); srv.kill();
