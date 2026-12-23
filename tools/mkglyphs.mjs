import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10977';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.goto('http://127.0.0.1:'+PORT+'/index.html',{waitUntil:'domcontentloaded'});
await p.addStyleTag({content:"@font-face{font-family:GL;src:url('/assets/fonts/Amiri-700.woff2') format('woff2');font-weight:700}"});
/* v975: لازم نتأكد إن الخط اتحمّل فعلاً قبل الرسم — قبل كده كان بيرسم بخط
   النظام (Plex) فالنقطة بتطلع مربّع والهمزة بتلتحم بالألف. */
const fontOk = await p.evaluate(async()=>{
  try {
    await document.fonts.load('700 400px GL', 'أبس');
    await document.fonts.ready;
    return document.fonts.check('700 400px GL');
  } catch(e){ return false; }
});
console.log('FONT_OK', fontOk);
if (!fontOk) { console.log('ABORT: الخط مامتحمّلش'); srv.kill(); await br.close(); process.exit(2); }
const letters = ['ا','أ','إ','آ','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي','ة','ى','ء'];
const out = await p.evaluate(async (letters)=>{
  const res={};
  for(const L of letters){
    const size=1200;   /* v962: ٣x عشان يبان حاد على DPR3 */
    const c=document.createElement('canvas'); c.width=size*2; c.height=size*2;
    const g=c.getContext('2d');
    g.clearRect(0,0,c.width,c.height);
    g.fillStyle='#0F4D34';
    g.font='700 '+size+'px GL';
    g.textAlign='center'; g.textBaseline='middle';
    g.direction='rtl';
    g.fillText(L, c.width/2, c.height/2);
    // اقصّ حول الحبر
    const d=g.getImageData(0,0,c.width,c.height).data;
    let x0=c.width,y0=c.height,x1=0,y1=0,found=false;
    for(let y=0;y<c.height;y++){ for(let x=0;x<c.width;x++){ const a=d[(y*c.width+x)*4+3]; if(a>12){ found=true; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } } }
    if(!found){ res[L]=null; continue; }
    const w=x1-x0+1, h=y1-y0+1;
    /* v966: مربّع + حشو ٤٪ متساوي ⇒ الحبر في نص الصورة بالظبط */
    const side=Math.round(Math.max(w,h)*1.18);
    const c2=document.createElement('canvas'); c2.width=side; c2.height=side;
    const g2=c2.getContext('2d');
    const dx=Math.round((side-w)/2), dy=Math.round((side-h)/2);
    g2.drawImage(c, x0,y0,w,h, dx,dy,w,h);
    res[L]={url:c2.toDataURL('image/png'), w:c2.width, h:c2.height};
  }
  return res;
}, letters);
fs.mkdirSync('assets/letters/glyph',{recursive:true});
let n=0;
for(const [L,v] of Object.entries(out)){
  if(!v) { console.log('MISS', L); continue; }
  const hex = [...L].map(c=>c.codePointAt(0).toString(16)).join('-');
  const b64 = v.url.split(',')[1];
  fs.writeFileSync('assets/letters/glyph/'+hex+'.png', Buffer.from(b64,'base64'));
  n++;
  console.log(L, hex, v.w+'x'+v.h);
}
console.log('WROTE', n);
srv.kill(); await br.close(); process.exit(0);
