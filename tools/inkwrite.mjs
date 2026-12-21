import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9330'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9330/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3200);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(700);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1800);
const box=await p.evaluate(()=>{ const cv=document.querySelector('.gt-canvas'); const r=cv.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
// مسار إصبع على الحرف: نستخدم نقاط المسار الرسمي كتقريب لخط الطفل
const pts=await p.evaluate(()=>{ const s=(window.LT_STROKES||{})['أ']||[]; const out=[]; s.forEach(st=>{(st||[]).forEach(q=>out.push(q));}); return out; });
const S=box.w; console.log('VER',await p.evaluate(()=>window.__tgVer||null)); console.log('RECT',JSON.stringify(box));
const map=q=>[box.x + (q[0]/100)*S, box.y + (q[1]/100)*S];
async function stroke(seg){ const a=map(seg[0]);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(let i=1;i<seg.length;i++){ const q=map(seg[i]); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q[0],y:q[1],id:1}]}); await sleep(12); }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(300); }
const segs=await p.evaluate(()=> (window.LT_STROKES||{})['أ']||[]);
for(const seg of segs) await stroke(seg);
await sleep(2500);
const r1=await p.evaluate(()=>({hash:location.hash, verdict:window.__inkVerdict||null, dbg:window.__inkDbg||null, ti:!!window.TraceInk, build:typeof window.__inkBuild, err:window.__inkErr||null, cv:!!document.querySelector('.gt-canvas')}));
console.log('GOOD '+JSON.stringify(r1).slice(0,900));
await br.close(); srv.kill();
