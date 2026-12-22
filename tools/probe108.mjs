import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=Number(process.argv[2]||390), H=Number(process.argv[3]||844), PORT='9937';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1,isMobile:W<500,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{window.__log=[];window.__t0=0;
  const orig=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){const nm=((this.currentSrc||this.src||'').split('/').pop()||'').split('?')[0];
    if(window.__t0)window.__log.push({f:nm,t:Math.round(performance.now()-window.__t0)});return orig.apply(this,arguments)};
  window.__toast=[];new MutationObserver(()=>{const t=document.querySelector('.voice-toast.is-on');if(t)window.__toast.push(t.textContent)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});});
await p.evaluate(()=>{try{App.state.learned['dars_pre-let-0']=true}catch(e){}; location.hash='#/dars/pre-letters/0';}); await sleep(3000);
console.log('STEPS_LEN',await p.evaluate(()=>window.__lessonSteps?window.__lessonSteps.__count():-1));
for(const idx of [2,3,4]){
  await p.evaluate(i=>{try{window.__lessonSteps.__show(i)}catch(e){}},idx); await sleep(2200);
  const o=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    return {n:[...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v).length,opts:[...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v).map(x=>x.innerText.trim()).slice(0,4),
      canv:[...document.querySelectorAll('canvas')].filter(v).map(c=>[Math.round(c.getBoundingClientRect().width),Math.round(c.getBoundingClientRect().height)]),
      lbl:(document.querySelector('.steps-lbl')||{}).textContent||'',
      txt:(document.querySelector('.steps-body')||document.body).innerText.replace(/\n+/g,' | ').slice(0,400)}});
  console.log('STEP_idx'+idx,JSON.stringify(o));
  if(o.n>0){
    await p.evaluate(()=>{window.__t0=Math.round(performance.now());window.__log=[];});
    await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
      const opts=[...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v);
      const wrong=opts.find(o2=>!/^أ/.test(o2.innerText.trim()));if(wrong)wrong.click();});
    await sleep(2200);
    const s1=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
      const fb=document.querySelector('.ts-fb,.rv-wrong');
      return {strip:(fb&&fb.textContent)||'',log:window.__log,toasts:window.__toast,
        opts:[...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v).map(o2=>({t:o2.innerText.trim().slice(0,12),op:getComputedStyle(o2).opacity,bd:getComputedStyle(o2).borderColor,bw:getComputedStyle(o2).borderWidth}))}});
    console.log('WRONG_STRIP',JSON.stringify(s1.strip));
    console.log('WRONG_LOG',JSON.stringify(s1.log));
    console.log('WRONG_TOASTS',JSON.stringify(s1.toasts));
    console.log('WRONG_STYLE',JSON.stringify(s1.opts));
    await p.screenshot({path:`/tmp/lesson-step-${idx}-wrong-${W}.png`});
    await sleep(12000);
    const s2=await p.evaluate(()=>{const fb=document.querySelector('.ts-fb,.rv-wrong');return {strip:(fb&&fb.textContent)||'',log:window.__log}});
    console.log('AFTER12_STRIP',JSON.stringify(s2.strip),'AFTER12_LOG',JSON.stringify(s2.log));
    break;
  }
}
await br.close(); srv.kill();
