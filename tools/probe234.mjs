/* قياس: كل صورة درس جديدة — هل بتظهر فعلاً على شاشة الدرس الحقيقية؟ */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10444';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
const bad=[];
p.on('response',r=>{ if(r.status()>=400) bad.push(r.status()+' '+r.url().replace(BASE,'') ); });
await bootGuest(p,BASE); await sleep(900);
const routes=JSON.parse(fs.readFileSync('/tmp/routes.json','utf8'));
const want=fs.readFileSync('/tmp/install.txt','utf8').split('\n').filter(Boolean);
const rows=[];
for(const id of want){
  const r=routes[id]; if(!r){ rows.push({id,err:'no route'}); continue; }
  await p.evaluate(h=>{location.hash=h;}, '#/dars/'+r.book+'/'+r.idx);
  await sleep(1300);
  const info=await p.evaluate(()=>{
    const im=document.querySelector('.step-listen .step-pic') || document.querySelector('.step-card .step-pic');
    const lsId=window.__lessonId||null;
    if(!im) return {img:false, lsId};
    const b=im.getBoundingClientRect();
    return {img:true, lsId, src:im.getAttribute('src'), nat:[im.naturalWidth,im.naturalHeight], w:Math.round(b.width), h:Math.round(b.height), vis:!!im.offsetParent};
  });
  rows.push(Object.assign({id, route:r.book+'/'+r.idx}, info));
}
const shown=rows.filter(r=>r.img && r.nat && r.nat[0]>0 && r.vis && r.w>0);
const hidden=rows.filter(r=>!r.img || !r.nat || r.nat[0]===0 || !r.vis || !r.w);
console.log('MEASURED',rows.length,'SHOWN',shown.length,'NOT-SHOWN',hidden.length);
console.log('404s',bad.length); bad.slice(0,12).forEach(x=>console.log('  '+x));
hidden.forEach(h=>console.log('  MISS '+JSON.stringify(h)));
console.log('sample shown:', JSON.stringify(shown.slice(0,5).map(s=>({id:s.id,w:s.w,h:s.h,nat:s.nat,lsId:s.lsId}))));
fs.writeFileSync('/tmp/imgmeasure.json', JSON.stringify(rows,null,1));
await br.close(); srv.kill(); process.exit(0);
