import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10059';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1200,height:900});
await p.goto(`http://127.0.0.1:${PORT}/audit.html?book=kg1-ar-letters&limit=8`,{waitUntil:'domcontentloaded'});
for (let i=0;i<60;i++){ await sleep(1000); if (await p.evaluate(()=>document.getElementById('state').textContent)==='جاهز') break; }
await p.screenshot({path:'/tmp/audit-page.png'});
console.log('SUM', await p.evaluate(()=>document.getElementById('sum').textContent));
await br.close(); srv.kill();
