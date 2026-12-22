import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10999';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:1});
await bootGuest(p,'http://127.0.0.1:'+PORT); await sleep(1500);
const out=await p.evaluate(()=>{
  const res={};
  (typeof CURRICULUM!=='undefined'?CURRICULUM:[]).forEach(lv=>{(lv.subjects||[]).forEach(su=>{(su.books||[]).forEach(b=>{
    if(!b.lessons||!/letters$/.test(b.id)) return;
    res[b.id]=b.lessons.map((L,i)=>({i, ch:L.letter||'', id:L.id, t:L.title||''}));
  });});});
  return res;
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
