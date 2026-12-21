import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9345'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9345/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4000);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1200);
const out=[];
for (const [idx,tag] of [[1,'ب'],[2,'ت'],[3,'ث'],[5,'ن'],[6,'ي']]) {
  await p.evaluate(i=>{ location.hash='#/dars/pre-letters/'+i; }, idx); await sleep(2500);
  const r=await p.evaluate(()=>{
    const cv=document.querySelector('.gt-canvas'); const rc=cv.getBoundingClientRect();
    const g=window.__guide||[]; if(!g.length) return {err:'no guide'};
    const last=g[g.length-1];
    // نقاط الحلقة = الجزء الأخير
    const comp=last.c, ring=g.filter(o=>o.c===comp).map(o=>o.p);
    const xs=ring.map(q=>q[0]), ys=ring.map(q=>q[1]);
    const cen=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
    const k=cv.width/rc.width; const K=k;
    const px=[Math.round(cen[0]*k), Math.round(cen[1]*k)];
    const ctx=cv.getContext('2d'); const d=ctx.getImageData(0,0,cv.width,cv.height).data;
    // ابحث عن الحلقة البنية (211,192,155) في نافذة حول مركز الحلقة
    let bx0=1e9,bx1=-1,by0=1e9,by1=-1,n=0;
    const R=Math.round(cv.width*0.18);
    for(let y=Math.max(0,px[1]-R); y<Math.min(cv.height,px[1]+R); y++){
      for(let x=Math.max(0,px[0]-R); x<Math.min(cv.width,px[0]+R); x++){
        const i=(y*cv.width+x)*4;
        if(Math.abs(d[i]-211)<16&&Math.abs(d[i+1]-192)<16&&Math.abs(d[i+2]-155)<16){n++; if(x<bx0)bx0=x; if(x>bx1)bx1=x; if(y<by0)by0=y; if(y>by1)by1=y;}
      }
    }
    const ink=[];
    for(let y=0;y<cv.height;y+=2)for(let x=0;x<cv.width;x+=2){const i=(y*cv.width+x)*4; if(d[i+3]>200&&Math.abs(d[i]-237)<6&&Math.abs(d[i+1]-226)<6&&Math.abs(d[i+2]-198)<6){ink.push([x,y]);}}
    return {ringCenterCss:cen, K, rcW:rc.width, cvW:cv.width, ringPts:ring.length, brownCount:n, brownBox:[bx0,by0,bx1,by1], brownCenter:[(bx0+bx1)/2,(by0+by1)/2], canvasW:cv.width, k};
  });
  out.push([tag,r]);
  console.log(tag, JSON.stringify(r));
}
await br.close(); srv.kill();
