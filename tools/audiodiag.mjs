import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,80)));
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(5000);
const before = await page.evaluate(()=>({
  soundEnabled: (window.Sound && Sound.isEnabled) ? Sound.isEnabled() : null,
  lsSound: (function(){ try{ return JSON.stringify(Object.keys(localStorage).filter(k=>/sound|mute|audio/i.test(k)).map(k=>[k,localStorage.getItem(k)])); }catch(e){ return null; } })(),
  voice: !!window.Voice, speak: !!window.Speak,
  acState: (function(){ try { var C=window.AudioContext||window.webkitAudioContext; if(!C) return 'no-AC'; var c=window.__ac||(window.__ac=new C()); return c.state; } catch(e){ return 'ERR '+e.message.slice(0,30); } })()
}));
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2500);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
await sleep(3200);
const playRes = await page.evaluate(async ()=>{
  const out={};
  try { out.acAfterTap = (window.__ac||{}).state || 'none'; } catch(e){}
  try { out.voicePlay = (window.Voice && Voice.play) ? (function(){ try { return Voice.play('letter-alef'); } catch(e){ return 'THROW '+e.message.slice(0,40); } })() : 'no-Voice'; } catch(e){ out.voiceErr=e.message.slice(0,40); }
  await new Promise(r=>setTimeout(r,1200));
  const a=[...document.querySelectorAll('audio')].map(x=>({src:(x.currentSrc||x.src||'').split('/').pop().slice(0,40), paused:x.paused, t:+x.currentTime.toFixed(2), vol:x.volume, muted:x.muted}));
  out.audios=a;
  return out;
});
// جرب كليب مسجّل عبر زر «اسمع تاني»
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/اسمع تاني/.test(x.textContent||'')); if(b)b.click(); });
await sleep(1500);
const after = await page.evaluate(()=>({ audios:[...document.querySelectorAll('audio')].map(x=>({src:(x.currentSrc||x.src||'').split('/').pop().slice(0,40), paused:x.paused, t:+x.currentTime.toFixed(2)})), ac:(window.__ac||{}).state||'none' }));
console.log('BEFORE '+JSON.stringify(before).slice(0,400));
console.log('PLAY '+JSON.stringify(playRes).slice(0,400));
console.log('AFTER '+JSON.stringify(after).slice(0,400));
console.log('ERRS '+JSON.stringify(errs.slice(0,3)));
await br.close();
