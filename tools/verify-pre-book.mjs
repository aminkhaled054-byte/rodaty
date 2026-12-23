import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9337, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for(const [book,i] of [['pre-letters','0'],['pre-numbers','1'],['pre-colors','0'],['pre-skills','0'],['pre-surahs','0']]){
  const page=await br.newPage(); await page.setViewport({width:360,height:791});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2300);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
  await page.evaluate(([b,i])=>{location.hash='#/dars/'+b+'/'+i;},[book,i]); await sleep(2800);
  console.log(book+'/'+i, JSON.stringify(await page.evaluate(()=>{
    const cards=[...document.querySelectorAll('.step-card')];
    const bp=document.querySelector('[data-book-page]');
    const img=bp?bp.querySelector('img'):null;
    return {cards:cards.length, heads:cards.map(c=>(c.querySelector('.step-h')||{}).textContent),
      book:!!bp, img:img?{src:(img.currentSrc||img.src).split('/').pop(), nat:img.naturalWidth}:null};
  })));
  await page.close();
}
await br.close(); srv.kill();
