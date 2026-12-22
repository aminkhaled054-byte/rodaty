import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9985';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluateOnNewDocument(()=>{window.__tts=0;try{const s=window.speechSynthesis;if(s){const o=s.speak.bind(s);s.speak=function(u){window.__tts++;return o(u)}}}catch(e){}});
await p.evaluate(()=>{window.__tts=0;try{const s=window.speechSynthesis;if(s){const o=s.speak.bind(s);s.speak=function(u){window.__tts++;return o(u)}}}catch(e){}
  try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2800);
for(let k=0;k<4;k++){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>!x.disabled);if(b)b.click();});
  await sleep(1800);
}
await p.evaluate(()=>{try{window.Praise&&Praise.show()}catch(e){}}); await sleep(800);
console.log('TTS_CALLS',await p.evaluate(()=>window.__tts));
console.log('SPEAK_RET',await p.evaluate(()=>{try{return String(window.Speak.arabic('اختبار'))}catch(e){return 'ERR'}}));
await br.close(); srv.kill();
