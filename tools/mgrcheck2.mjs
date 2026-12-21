import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9262, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
async function run(w,h,tag){
  const page=await br.newPage(); await page.setViewport({width:w,height:h,deviceScaleFactor:1});
  await page.goto(B+'/manager.html?demo=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();});
  await sleep(250);
  await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();});
  await sleep(2200);
  // go to rooms tab
  await page.evaluate(()=>{const a=[...document.querySelectorAll('#m-nav a')].find(x=>/القاعات/.test(x.textContent||'')); if(a)a.click();});
  const probe=()=>page.evaluate(()=>{
    const c=document.querySelector('.m-count');
    const list=document.querySelector('.m-rooms-list, .m-list, [class*="list"]');
    const cards=[...document.querySelectorAll('.m-room, .m-card, button')].filter(e=>e.offsetParent && /^قاعة\s/.test((e.textContent||'').trim())).length;
    const banner=[...document.querySelectorAll('.m-mode')].map(e=>(e.textContent||'').trim());
    return {count: c?c.textContent.trim():null, cards, banner, listChildren: list?list.children.length:null};
  });
  const samples=[];
  for(let i=0;i<12;i++){ samples.push([i*150, await probe()]); await sleep(150); }
  console.log(tag+' '+JSON.stringify(samples.map(s=>[s[0],s[1].count,s[1].cards,s[1].listChildren])));
  console.log(tag+' banner='+JSON.stringify((await probe()).banner));
  await page.screenshot({path:'/downloads/tour/rooms-'+tag+'.png'});
  await page.close();
}
await run(360,695,'360'); await run(1280,800,'1280');
await br.close(); srv.kill();
