import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B=process.env.BASE||'http://127.0.0.1:9731';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(3000);
for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await p.evaluate(()=>{location.hash='#/dars/pre-numbers/8';}); await sleep(3200);
for(let s=0;s<10;s++){
  const o=await p.evaluate(()=>{
    const card=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetHeight>0)[0];
    const h=card?card.querySelector('.step-h'):null;
    const dots=document.querySelector('.steps-dots');
    const r=e=>{ if(!e) return null; const q=e.getBoundingClientRect(); return [Math.round(q.top),Math.round(q.height)]; };
    return {title:h?h.textContent.trim():null, head:r(h), dots:r(dots), over: (h&&dots)?Math.max(0, Math.round(Math.min(h.getBoundingClientRect().bottom, dots.getBoundingClientRect().bottom) - Math.max(h.getBoundingClientRect().top, dots.getBoundingClientRect().top))):null};
  });
  console.log('L'+s+' '+JSON.stringify(o));
  await p.screenshot({path:'/tmp/last-step'+s+'.png'});
  let nx=await p.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled){b.click();return 1;} return 0;});
  if(!nx){
    /* جرّب نلعب: دوس على أول خيار */
    for(let a=0;a<3 && !nx;a++){
      await p.evaluate(()=>{const vis=x=>x.offsetParent!==null;
        const opt=[...document.querySelectorAll('#app button')].filter(vis).find(b=>b.className&&/opt|choice|ans|tile|card-btn/.test(b.className)&&b.getBoundingClientRect().height>30);
        if(opt) opt.click();});
      await sleep(900);
      nx=await p.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled){b.click();return 1;} return 0;});
    }
  }
  await sleep(1000); if(!nx && s>5) break;
}
await br.close();
