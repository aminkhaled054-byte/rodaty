import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9224, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
const bad=[]; page.on('response',r=>{ if(r.status()>=400) bad.push(r.status()+' '+r.url().replace(B,'')); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2500); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/0');
const click = async (t)=> page.evaluate((x)=>{ const b=[...document.querySelectorAll('button')].filter(y=>y.offsetParent&&y.textContent.trim().includes(x))[0]; if(!b) return false; b.click(); return true; }, t);
await click('اسمع'); await sleep(7000);
await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); if(b&&!b.disabled) b.click(); }); await sleep(1200);
await click('قلتها'); await sleep(400);
await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); if(b&&!b.disabled) b.click(); }); await sleep(1500);
console.log(JSON.stringify(bad.slice(0,10), null, 1));
await br.close(); srv.kill();
