/* بند ٢٤: بيزحف على كل مسار قابل للوصول من الواجهة وبيدوّر على undefined/NaN. */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9171, B='http://127.0.0.1:'+PORT;
const MAX=+(process.argv[2]||45);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2200);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1000);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
const scan=async()=>page.evaluate(()=>{const bad=[];const walk=n=>{if(n.nodeType===3){if(/undefined|NaN/.test(n.nodeValue)){const p=n.parentElement;bad.push((p?p.tagName+'.'+String(p.className).slice(0,26):'?')+' :: '+n.nodeValue.trim().slice(0,36));}}else for(const c of n.childNodes) walk(c);};walk(document.body);return bad;});
const links=async()=>page.evaluate(()=>[...new Set([...document.querySelectorAll('a[href^="#/"], [data-go], [data-route]')].map(e=>e.getAttribute('href')||e.getAttribute('data-go')||e.getAttribute('data-route')).filter(x=>x&&x.startsWith('#/')))]); 
const seen=new Set(), queue=['#/home'], hits=[];
while(queue.length && seen.size<MAX){
  const r=queue.shift(); if(seen.has(r)) continue; seen.add(r);
  await page.evaluate(x=>{try{App.go(x)}catch(e){location.hash=x}}, r); await sleep(700);
  const h=await scan(); if(h.length) hits.push(r+' → '+h.length+' :: '+[...new Set(h)].slice(0,4).join(' | '));
  for(const l of await links()) if(!seen.has(l)) queue.push(l);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await sleep(250);
  const h2=await scan(); if(h2.length&&!h.length) hits.push(r+' (after scroll) → '+h2.length+' :: '+[...new Set(h2)].slice(0,3).join(' | '));
}
await br.close(); srv.kill();
console.log('routes visited', seen.size, '| hits', hits.length);
console.log(hits.length? hits.join('\n') : 'NO undefined/NaN ANYWHERE');
