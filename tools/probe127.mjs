import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9965';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{window.__toast=[];new MutationObserver(()=>{const t=document.querySelector('.voice-toast.is-on');if(t)window.__toast.push(t.textContent)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});});
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(3200);
for(let i=0;i<4;i++){
  const before=await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent,prompt:(document.querySelector('.ts-p')||{}).textContent||''}));
  // اختار الإجابة الصح
  const ok=await p.evaluate(()=>{
    const q=document.querySelector('.ts-q'); if(!q) return false;
    const opts=[...q.querySelectorAll('.ts-opt')];
    // الإجابة الصح = اللي فيه كلمة الدرس أَسَد أو اللي مش متعلم عليه؛ بنختار حسب النص
    const t=(document.querySelector('.ts-p')||{}).textContent||'';
    let pick=null;
    if(/في آخرها/.test(t)) pick=opts.find(o=>/قَرَأَ/.test(o.innerText));
    else if(/في وسطها/.test(t)) pick=opts.find(o=>/سَأَلَ/.test(o.innerText));
    else if(/فيها حرف/.test(t)) pick=opts.find(o=>/أَسَد/.test(o.innerText));
    else if(/في الأول/.test(t)||/فين حرف/.test(t)) pick=opts.find(o=>/في الأول/.test(o.innerText)||/أَسَد/.test(o.innerText));
    else if(/اسم الحرف/.test(t)) pick=opts.find(o=>/أَلِف/.test(o.innerText));
    else if(/أول صوت/.test(t)) pick=opts.find(o=>/أَ/.test(o.innerText));
    else if(/رتّب|ترتيب/.test(t)) pick=opts[0];
    if(!pick) pick=opts[0];
    pick.click(); return true;
  });
  await sleep(1800);
  const after=await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent,prompt:(document.querySelector('.ts-p')||{}).textContent||'',fb:(document.querySelector('.ts-fb')||{}).textContent||''}));
  console.log('Q'+(i+1),'before',JSON.stringify(before.counter),'after',JSON.stringify(after.counter),'|',after.prompt.slice(0,28),'|',after.fb.slice(0,30));
}
await sleep(2000);
const res=await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent,txt:(document.querySelector('.ts-cel')||document.body).innerText.replace(/\n+/g,' | ').slice(0,200),toasts:window.__toast.slice(0,4)}));
console.log('RESULT',JSON.stringify(res));
await p.screenshot({path:'/tmp/test-result-390.png'});
await br.close(); srv.kill();
