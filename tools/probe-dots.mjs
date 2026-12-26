import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B=process.env.BASE||'https://hamza.mofawadpro.tech';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(3000);
for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await p.evaluate(()=>{location.hash='#/dars/pre-numbers/8';}); await sleep(3200);
for(let s=0;s<4;s++){
  const o=await p.evaluate(()=>{
    const g=e=>{ if(!e) return null; const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
      return {cls:(e.className||'').toString().slice(0,30), pos:cs.position, top:Math.round(r.top), h:Math.round(r.height), z:cs.zIndex, disp:cs.display, flex:cs.flex, ov:cs.overflow}; };
    const steps=document.querySelector('.steps'), body=document.querySelector('.steps-body');
    const card=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetHeight>0)[0];
    return {steps:g(steps), body:g(body), card:g(card), dots:g(document.querySelector('.steps-dots')),
      bodyCS:body?{pos:getComputedStyle(body).position, flex:getComputedStyle(body).flex, ov:getComputedStyle(body).overflow, h:Math.round(body.getBoundingClientRect().height), top:Math.round(body.getBoundingClientRect().top)}:null,
      chain:card?(()=>{let a=card,o2=[];for(let i=0;i<5&&a;i++){const cs=getComputedStyle(a);const r=a.getBoundingClientRect();o2.push((a.className||a.tagName).toString().slice(0,26)+' pos='+cs.position+' top='+Math.round(r.top)+' h='+Math.round(r.height));a=a.parentElement;}return o2;})():null};
  });
  console.log('P'+s+' '+JSON.stringify(o));
  const nx=await p.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled){b.click();return 1;} return 0;});
  await sleep(1100); if(!nx) break;
}
await br.close();
