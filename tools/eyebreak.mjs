import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9154, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
async function test(elapsedMs, label){
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1500);
  await page.evaluate((el)=>{
    const d=new Date(); const day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    const span=900000;
    localStorage.setItem('rodaty_break', JSON.stringify({day:day, secs:0, until:Date.now()+span-el, span:span}));
  }, elapsedMs);
  try { await page.reload({waitUntil:'domcontentloaded', timeout:20000}); } catch(eR) {}
  await sleep(2400);
  const st=await page.evaluate(()=>{
    const b=document.querySelector('.eye-break');
    if(!b) return {shown:false};
    const go=b.querySelector('.eb-go');
    const r=go?go.getBoundingClientRect():null;
    return {shown:b.style.display!=='none', count:(b.querySelector('.eb-count')||{}).textContent||'',
      goDisplay:go?getComputedStyle(go).display:null, goText:go?go.textContent.trim():null,
      goBox:r?{y:Math.round(r.y),h:Math.round(r.height),w:Math.round(r.width)}:null};
  });
  console.log(label, JSON.stringify(st));
  if (st.shown && st.goDisplay!=='none'){
    const b=await page.evaluate(()=>{const g=document.querySelector('.eb-go'); const r=g.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
    await page.mouse.click(b.x,b.y); await sleep(700);
    console.log(label+' after-tap', JSON.stringify(await page.evaluate(()=>({eye:!!document.querySelector('.eye-break')&&document.querySelector('.eye-break').style.display!=='none'}))));
  }
  await page.screenshot({path:`/tmp/eb-${elapsedMs}.png`});
  await page.close();
}
await test(10000, 'elapsed 10s');
await test(100000, 'elapsed 100s');
await br.close(); srv.kill();
