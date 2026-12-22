import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9391'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-gl=swiftshader','--enable-webgl']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty.srv.guest','1');localStorage.setItem('hamza.student.name','حمزة');}catch(e){}});
// ١) صيد الصوت: الحرف مكتوب؟
await p.goto('http://127.0.0.1:9391/game-sound.html?l=kg1-ar-let-02&u=x',{waitUntil:'domcontentloaded'}); await sleep(3500);
const snd=await p.evaluate(()=>{const b=document.getElementById('askCh');const r=b?b.getBoundingClientRect():null;return {txt:b?b.textContent:'', w:r?Math.round(r.width):0, h:r?Math.round(r.height):0, fs:b?getComputedStyle(b).fontSize:''};});
console.log('SOUND', JSON.stringify(snd));
await p.screenshot({path:'/downloads/tour/v707-sound.png'});
// ٢) البالونات: الحرف مايل؟
await p.goto('http://127.0.0.1:9391/game-balloons.html?l=kg1-ar-let-02&u=x',{waitUntil:'domcontentloaded'}); await sleep(4000);
const rot=await p.evaluate(()=>{ const d=window.__dbg?window.__dbg():null; return d?{n:d.balloons.length, letters:d.balloons.map(b=>b.letter).slice(0,4)}:null; });
console.log('BALLOONS', JSON.stringify(rot));
await p.screenshot({path:'/downloads/tour/v707-balloons.png'});
await br.close(); srv.kill();
