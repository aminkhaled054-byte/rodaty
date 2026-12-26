import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B=process.env.BASE||'https://hamza.mofawadpro.tech';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(3000);
for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await p.evaluate(()=>{location.hash='#/dars/pre-numbers/8';}); await sleep(3200);
for(let s=0;s<8;s++){
  const info=await p.evaluate(()=>{
    const card=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetHeight>0)[0];
    const h=card?card.querySelector('.step-h'):null;
    const title=h?h.textContent.trim():null;
    const dots=document.querySelector('.steps-dots'); const cnt=document.querySelector('.steps-count');
    const again=[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null).find(b=>/ابدأ من جديد|من جديد/.test(b.textContent||''));
    const r=e=>{ if(!e) return null; const q=e.getBoundingClientRect(); return [Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]; };
    return {title, card:r(card), head:r(h), dots:r(dots), count:r(cnt), again:r(again),
      dotsCls:dots?dots.className:null, countTxt:cnt?cnt.textContent.trim():null,
      stepsWrapCls:(document.querySelector('.steps')||{}).className||''};
  });
  console.log('S'+s+' '+JSON.stringify(info));
  await p.screenshot({path:'/tmp/shot-step'+s+'.png'});
  const nx=await p.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled){b.click();return 1;} return 0;});
  await sleep(1100); if(!nx) break;
}
await br.close();
