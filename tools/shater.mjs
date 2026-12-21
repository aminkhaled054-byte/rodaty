import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:420,height:900,deviceScaleFactor:2});
await p.goto('https://shater-app.pages.dev/',{waitUntil:'networkidle2',timeout:60000}); await sleep(3000);
await p.evaluate(()=>document.fonts.ready);
const info=await p.evaluate(()=>{
  try{
    if(typeof startTrace!=='function') return {err:'no startTrace'};
    startTrace('letter');
    var arr=traceLetters();
    var idx=-1; for(var i=0;i<arr.length;i++){ if(arr[i].l==='ب'){idx=i;break;} }
    state.trace.index = idx<0?0:idx;
    setupTraceCanvas();
    if(!state.trace.points.length){ try{ setupTraceCanvas(); }catch(e){} }
    var t=state.trace;
    return {idx:idx, letter:arr[t.index].l, n:t.points.length, first20:t.points.slice(0,20),
            cv:[document.getElementById('trace-canvas').width, document.getElementById('trace-canvas').height],
            glyphDraw:t.glyphDraw, font:TRACE_FONT};
  }catch(e){ return {err:String(e)} }
});
console.log(JSON.stringify(info));
await sleep(1500);
await p.screenshot({path:'/downloads/tour/shater-trace.png'});
await br.close();
