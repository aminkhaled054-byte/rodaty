import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10447';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const shots=[
  {tag:'adab-diyafa-390', w:390,h:844, hash:'#/dars/kg1-adab2/8'},
  {tag:'kg2-wudu-390',    w:390,h:844, hash:'#/dars/kg2-manners/5'},
  {tag:'kg1-adha-1024',   w:1024,h:768, hash:'#/dars/kg1-adab2/2'},
];
for(const s of shots){
  const p=await br.newPage(); await p.setViewport({width:s.w,height:s.h,isMobile:s.w<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(700);
  await p.evaluate(h=>{location.hash=h;}, s.hash); await sleep(2800);
  const info=await p.evaluate(()=>{
    const im=document.querySelector('.step-listen .step-pic');
    const b=im?im.getBoundingClientRect():null;
    return {title:(document.querySelector('.step-pic-title')||{}).textContent||'', src:im?im.getAttribute('src'):null,
      w:b?Math.round(b.width):0, h:b?Math.round(b.height):0, kid:im?/step-kid/.test(im.className):null,
      hash:location.hash};
  });
  console.log(s.tag, JSON.stringify(info));
  await p.screenshot({path:'/tmp/'+s.tag+'.png'});
  await p.close();
}
await br.close(); srv.kill(); process.exit(0);
