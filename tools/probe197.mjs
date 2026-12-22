import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10301';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const ids=['adab-madrasa','adab-nazafa','adab-taam','adab-tilawa','adab-ziyara','kg1-salam'];
for (const [W,H] of [[390,844],[1024,768]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
  await bootGuest(p,BASE); await sleep(1500);
  for (const id of ids){
    const idx=await p.evaluate(x=>{ const C=eval('(typeof CURRICULUM!=="undefined")?CURRICULUM:null');
      let out=-1; C.forEach(function(lv){ (lv.subjects||[]).forEach(function(sj){ (sj.books||[]).forEach(function(bk){
        if(bk.id!=='kg1-adab2') return; (bk.lessons||[]).forEach(function(ls,i){ if(ls.id===x) out=i; }); }); }); }); return out; },id);
    if(idx<0){ console.log(W+'x'+H,id,'NO-IDX'); continue; }
    await p.evaluate(r=>{location.hash=r;},`#/dars/kg1-adab2/${idx}`); await sleep(2600);
    const r=await p.evaluate(()=>{
      const imgs=[...document.querySelectorAll('.step-card img, .letter-hero img, img')].filter(i=>/assets\/img\/kg1\//.test(i.getAttribute('src')||''));
      const im=imgs[0];
      if(!im) return {found:0};
      const q=im.getBoundingClientRect();
      return {found:imgs.length, src:im.getAttribute('src').split('/').pop(), loaded:im.complete&&im.naturalWidth>0,
        nat:[im.naturalWidth,im.naturalHeight], rect:[Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)],
        visible:q.width>40&&q.height>40};
    });
    console.log(`${W}x${H} ${id}`, JSON.stringify(r));
    if(W===390 && id==='adab-madrasa') await p.screenshot({path:'/tmp/lesson-img-390.png'});
    if(W===1024 && id==='adab-madrasa') await p.screenshot({path:'/tmp/lesson-img-1024.png'});
  }
  await p.close();
}
await br.close(); srv.kill();
