import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9333'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.goto('http://127.0.0.1:9333/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4000);
const r=await p.evaluate(async ()=>{
  await document.fonts.load("400 80px AppArabic", "أ");
  await document.fonts.ready;
  function ink(fam){
    const c=document.createElement('canvas'); c.width=400;c.height=400;
    const x=c.getContext('2d'); x.fillStyle='#000'; x.textAlign='center'; x.textBaseline='middle';
    x.font="400 300px "+fam; x.fillText('أ',200,200);
    const d=x.getImageData(0,0,400,400).data; let n=0,x0=400,y0=400,x1=-1,y1=-1;
    for(let i=0,pi=0;i<400*400;i++,pi+=4){ if(d[pi+3]>110){n++; const px=i%400,py=(i/400)|0;
      if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py; } }
    return {n, w:x1-x0, h:y1-y0};
  }
  return { app: ink("'AppArabic'"), sys: ink("system-ui"), plex: ink("'IBMPlexSansArabic'"),
           loaded: document.fonts.check("400 80px AppArabic") };
});
console.log(JSON.stringify(r));
await br.close(); srv.kill();
