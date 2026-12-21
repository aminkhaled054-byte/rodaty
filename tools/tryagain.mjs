import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9266, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
const played=[];
await page.evaluateOnNewDocument(()=>{
  window.__played=[];
  const NA=window.Audio;
  window.Audio=function(src){ const el=new NA(src); const p=el.play.bind(el); el.play=function(){ try{window.__played.push(String(src).split('/').pop());}catch(e){} return p(); }; return el; };
  window.Audio.prototype=NA.prototype;
  window.__haptics=[];
});
await page.goto(B+'/game-balloons.html',{waitUntil:'domcontentloaded'});
await sleep(2600);
// empty tap x2 in a corner (sky)
for (let i=0;i<2;i++){ await page.mouse.click(12, 12); await sleep(400); }
const hintAfterEmpty = await page.evaluate(()=>{ const h=document.querySelector('.wrong-line'); return h?{text:h.textContent,on:h.classList.contains('on')}:null; });
console.log('EMPTY ' + JSON.stringify(hintAfterEmpty));
// find a balloon on screen: tap grid points until a wrong one registers
const before = await page.evaluate(()=>window.__played.slice());
console.log('BEFORE ' + JSON.stringify(before.slice(-6)));
let wrongInfo=null;
for (const [x,y] of [[195,300],[120,380],[270,380],[195,450],[150,250],[240,250]]) {
  const prev = await page.evaluate(()=>window.__played.length);
  await page.mouse.click(x,y); await sleep(900);
  const st = await page.evaluate(()=>{
    const h=document.querySelector('.wrong-line');
    return {hint: h?{text:h.textContent,on:h.classList.contains('on')}:null, played: window.__played.slice()};
  });
  const newOnes = st.played.slice(prev);
  if (newOnes.length) { wrongInfo={x,y,newOnes,hint:st.hint, all:st.played.slice(-4)}; break; }
}
console.log('TAP ' + JSON.stringify(wrongInfo));
await br.close(); srv.kill();
