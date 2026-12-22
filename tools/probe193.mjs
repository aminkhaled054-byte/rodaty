import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10261';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const sizes=[[390,844],[768,1024],[1024,768],[1512,860]];
for (const [W,H] of sizes){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
  await bootGuest(p,BASE); await sleep(1500);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3200);
  for (const [i,label] of [[0,'step1'],[2,'step3']]){
    await p.evaluate(x=>{ try{__lessonSteps.__show(x);}catch(e){} },i); await sleep(800);
    const r=await p.evaluate(()=>{
      try{ window.LevelKid.show({text:'برافو يا حمزة!', n:1}); }catch(e){}
      return new Promise(res=>setTimeout(()=>{
        const rows=[...document.querySelectorAll('.lk-praise')];
        const row=rows[0];
        const out={rows:rows.length, floating:document.querySelectorAll('.lk-bubble,.level-kid').length, rect:null, overlaps:[], praiseTexts:0};
        document.querySelectorAll('.ts-fb,.br-praise').forEach(e=>{ if((e.textContent||'').trim().length>3) out.praiseTexts++; });
        if(row){
          const r=row.getBoundingClientRect();
          out.rect=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
          const cands=[...document.querySelectorAll('header,#topbar,.step-h,button,.ts-opt,#tabs,.steps-next,.ts-q')];
          cands.forEach(el=>{ if(el===row||row.contains(el)) return; const q=el.getBoundingClientRect();
            if(q.width<8||q.height<8) return;
            const ox=Math.min(r.right,q.right)-Math.max(r.left,q.left), oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);
            if(ox>2&&oy>2) out.overlaps.push((el.className||el.tagName).toString().slice(0,22)+':'+Math.round(ox*oy)); });
        }
        res(out);
      },450));
    });
    console.log(`${W}x${H} ${label}`, JSON.stringify(r));
    if(W===390) await p.screenshot({path:`/tmp/inflow-${label}-390.png`});
  }
  await p.close();
}
await br.close(); srv.kill();
