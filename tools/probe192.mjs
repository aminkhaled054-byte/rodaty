import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10251';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await bootGuest(p,`http://127.0.0.1:${PORT}`); await sleep(1600);
const a=await p.evaluate(()=>({stateName:(App.state||{}).name, kidName:(window.KidName?KidName():null)}));
// بروفايل مسمّى «حمزة»
await p.evaluate(()=>{ const st=JSON.parse(localStorage.getItem('rodaty_v2')||'{}'); if(st.profiles&&st.profiles[0]) st.profiles[0].name='حمزة'; localStorage.setItem('rodaty_v2',JSON.stringify(st)); });
await p.reload({waitUntil:'domcontentloaded'}); await sleep(3000);
const b=await p.evaluate(()=>({stateName:(App.state||{}).name, kidName:(window.KidName?KidName():null)}));
console.log('ضيف:',JSON.stringify(a),' مسمّى:',JSON.stringify(b));
await br.close(); srv.kill();
