import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10004', W=+(process.argv[2]||390), H=+(process.argv[3]||844);
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(4000);
await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(2500);
console.log('LAYERS', JSON.stringify(await p.evaluate(()=>{const st=document.querySelector('.gt-stage'); if(!st) return {no:true}; return [...st.querySelectorAll('*')].map(x=>{const r=x.getBoundingClientRect();return {tag:x.tagName,cls:x.className&&x.className.toString().slice(0,28),w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y)}}).slice(0,8)})));
console.log('BEFORE', JSON.stringify(await p.evaluate(()=>window.__gtState?window.__gtState():{no:true})));
const box=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const ctx=c.getContext('2d'); const d=ctx.getImageData(0,0,c.width,c.height).data; let ink=[1e9,1e9,-1e9,-1e9],dot=[1e9,1e9,-1e9,-1e9];
 for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){const i=(y*c.width+x)*4,r=d[i],g=d[i+1],b=d[i+2],a=d[i+3]; if(a<40)continue;
   if(r>150&&r<210&&g>120&&g<190&&b>80&&b<150){if(x<dot[0])dot[0]=x;if(y<dot[1])dot[1]=y;if(x>dot[2])dot[2]=x;if(y>dot[3])dot[3]=y;}
   if(!(r>240&&g>240&&b>235)){if(x<ink[0])ink[0]=x;if(y<ink[1])ink[1]=y;if(x>ink[2])ink[2]=x;if(y>ink[3])ink[3]=y;}}
 return {ink,dot,cv:[c.width,c.height]};});
console.log('INKBOX', JSON.stringify(box));
const path=await p.evaluate(()=>window.__gtPath?window.__gtPath():null);
if(path&&path.length){
  const from=+(process.argv[4]||0);
  await p.touchscreen.touchStart(path[from][0],path[from][1]);
  for(const q of path.slice(from)){ await p.touchscreen.touchMove(q[0],q[1]); }
  await p.touchscreen.touchEnd();
  await sleep(600);
  console.log('AFTER', JSON.stringify(await p.evaluate(()=>window.__gtState())));
  console.log('NEXT', await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent));return b?{disabled:b.disabled,cls:b.className,txt:b.textContent.trim().slice(0,40)}:null}));
}
await p.screenshot({path:`/tmp/gt-${W}.png`});
await br.close(); srv.kill();
