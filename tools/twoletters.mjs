import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10988';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const [IDX,TAG] of [[0,'let-alef'],[1,'let-baa'],[7,'let-seen']]) {
  const p=await br.newPage();
  await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1200);
    await p.evaluate((i)=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(5500);
    const s1=await p.evaluate(()=>{
      const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom)];};
      const gi=document.querySelector('img.sa-letter-img, img.sa-bigletter-img');
      const card=document.querySelector('.letter-page .step-card');
      return {title:(document.querySelector('.letter-page .step-h')||{}).textContent||'',
        nDots:document.querySelectorAll('.steps-dots .step-dot:not(.is-ghost)').length,
        glyph:gi?gi.currentSrc.split('/').pop():null, nat:gi?[gi.naturalWidth,gi.naturalHeight]:null,
        glyphInCard: gi&&card ? (gi.getBoundingClientRect().bottom<=card.getBoundingClientRect().bottom+1):null,
        card:R(card), say:[...document.querySelectorAll('.say-again')].filter(x=>x.offsetParent).length};
    });
    const dom=await p.evaluate(()=>{
      const sa=document.querySelector('.say-along');
      const dump=e=>[...e.children].map(c=>{const r=c.getBoundingClientRect();return (c.className||c.tagName)+'@'+Math.round(r.top)+'-'+Math.round(r.bottom);});
      const card=document.querySelector('.sa-letter-card');
      return {sa:sa?dump(sa):[], card:card?dump(card):[], cardCls:card?card.className:null};
    });
    console.log(TAG+' DOM '+JSON.stringify(dom));
    await p.screenshot({path:'/tmp/'+TAG+'-s1.png'});
    // لف على الخطوات
    const steps=[];
    for(let k=1;k<=s1.nDots;k++){
      await p.evaluate((kk)=>{const d=document.querySelector('.steps-dots .step-dot[data-step="'+kk+'"]'); if(d) d.click();},k);
      await sleep(2200);
      const t=await p.evaluate(()=>{const c=[...document.querySelectorAll('.letter-page .step-card')].filter(x=>x.offsetParent)[0];
        const gi=document.querySelector('img.sa-letter-img, img.sa-bigletter-img');
        return {h:c?((c.querySelector('.step-h')||{}).textContent||''):'', glyph:!!(gi&&gi.offsetParent&&gi.getBoundingClientRect().height>10)};});
      steps.push(k+':'+t.h+(t.glyph?'+glyph':''));
    }
    console.log(TAG+' '+JSON.stringify({s1, steps}));
  }catch(e){ console.log(TAG+' ERR '+String(e).slice(0,90)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
