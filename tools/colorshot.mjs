import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9169, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
async function boot(w,h){
  const page=await br.newPage(); await page.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true});
  try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
  await sleep(2200);
  try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
  await sleep(1000);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
  return page;
}
const scan=async(page)=>page.evaluate(()=>{const bad=[];const walk=n=>{if(n.nodeType===3){if(/undefined|NaN/.test(n.nodeValue)){const p=n.parentElement;bad.push((p?p.tagName+'.'+String(p.className).slice(0,30):'?')+' :: '+n.nodeValue.trim().slice(0,40));}}else for(const c of n.childNodes) walk(c);};walk(document.body);return bad;});
for(const [w,h,tag] of [[360,745,'360'],[1024,768,'1024']]){
  const page=await boot(w,h);
  await page.evaluate(()=>{try{App.go('#/num')}catch(e){location.hash='#/num'}}); await sleep(1400);
  const hits=await scan(page);
  const colors=await page.evaluate(()=>[...document.querySelectorAll('.tile-grid .tile')].map(t=>t.textContent.trim()));
  console.log(tag,'| undefined/NaN nodes:',hits.length, hits.slice(0,6).join(' | '));
  console.log(tag,'| color tiles:', JSON.stringify(colors));
  await page.evaluate(()=>{const hs=[...document.querySelectorAll('h2.section-title')];const t=hs.find(x=>/الألوان/.test(x.textContent)); if(t)t.scrollIntoView({block:'start'});}); await sleep(800);
  await page.screenshot({path:'/tmp/colors-'+tag+'.png'});
  await page.close();
}
await br.close(); srv.kill();
