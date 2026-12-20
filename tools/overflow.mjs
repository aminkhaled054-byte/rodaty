/* فحص تجاوز/قصّ النص — بيتشغّل قبل وبعد أي تغيير في الخطوط. */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9177, B='http://127.0.0.1:'+PORT;
const tag=process.argv[2]||'x';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const out={};
for(const [w,h] of [[390,844],[820,1180]]){
  const page=await br.newPage(); await page.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true});
  try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
  await sleep(2400);
  try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
  await sleep(1100);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
  out[w]={};
  for(const [name,route] of [['home','#/home'],['dars','#/dars/pre-numbers/2'],['games','#/games'],['num','#/num'],['en','#/en']]){
    await page.evaluate(r=>{try{App.go(r)}catch(e){location.hash=r}}, route); await sleep(1500);
    out[w][name]=await page.evaluate(()=>{
      const clipped=[], hov=[]; let nodes=0;
      document.querySelectorAll('#app *').forEach(e=>{
        if(!e.offsetParent && e.tagName!=='BODY') return;
        if(e.children.length===0 && (e.textContent||'').trim()) nodes++;
        const cs=getComputedStyle(e);
        if(e.scrollWidth>e.clientWidth+2 && cs.overflowX!=='auto' && cs.overflowX!=='scroll') hov.push((e.className||e.tagName).toString().slice(0,26)+':'+(e.scrollWidth-e.clientWidth));
        if(e.scrollHeight>e.clientHeight+2 && /hidden|clip/.test(cs.overflowY) && (e.textContent||'').trim()) clipped.push((e.className||e.tagName).toString().slice(0,26)+':'+(e.scrollHeight-e.clientHeight));
      });
      return {nodes, hov:hov.length, hovSample:hov.slice(0,4), clipped:clipped.length, clipSample:clipped.slice(0,4), bodyLen:(document.body.innerText||'').length};
    });
  }
  await page.close();
}
await br.close(); srv.kill();
console.log(tag, JSON.stringify(out));
