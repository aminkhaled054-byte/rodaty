import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.argv[2]||'https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto(`${BASE}/game-balloons.html?cb=${Date.now()}`,{waitUntil:'domcontentloaded'});
await sleep(4000);
// ابدأ اللعبة لو فيه كارت بداية
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/هيا نلعب|ابدأ|العب/.test(x.textContent)); if(b) b.click();});
await sleep(2500);
let taps=0, lastScore=-1;
for(let i=0;i<40;i++){
  const d=await p.evaluate(()=>window.__dbg?window.__dbg():null);
  if(!d) break;
  if(d.score>=5){ break; }
  const wrongs=(d.balloons||[]).filter(x=>!x.dead && x.visible && x.letter!==d.target);
  const b=(d.balloons||[]).find(x=>!x.dead && x.visible && x.letter===d.target);
  if(wrongs.length && d.mistakes<2 && d.score===0){ await p.touchscreen.tap(wrongs[0].sx,wrongs[0].sy); taps++; await sleep(1400); continue; }
  if(!b){ await sleep(400); continue; }
  await p.touchscreen.tap(b.sx,b.sy); taps++;
  await sleep(1200);
}
await sleep(1500);
const out=await p.evaluate(()=>({
  dbg: window.__dbg?window.__dbg():null,
  win: (document.getElementById('win')||{}).className||'',
  wp: (document.getElementById('wp')||{}).textContent||'',
  ws: (document.getElementById('ws')||{}).textContent||'',
  head: (document.getElementById('stars')||{}).textContent||''
}));
console.log('TAPS',taps);
console.log('CARD', JSON.stringify({win:out.win,wp:out.wp,ws:out.ws,head:out.head,score:out.dbg&&out.dbg.score,round:out.dbg&&out.dbg.round,mistakes:out.dbg&&out.dbg.mistakes}));
await p.screenshot({path:'/tmp/balloons-win-390.png'});
await br.close();
