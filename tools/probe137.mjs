import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9982';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
const r=await p.evaluate(async ()=>{
  // تأكد إن الفهرس اتحمّل
  try { await Voice.loadIndex(); } catch(e) {}
  const out={total:0, real:0, missing:0, samplesMissing:[], lessons:0};
  const Ls = (window.Tests && Tests.lessons) ? Tests.lessons() : [];
  out.lessons = Ls.length;
  Ls.forEach(L=>{
    (L.qs||[]).forEach(q=>{
      (q.options||[]).forEach(o=>{
        const t=String(o);
        out.total++;
        let k=null; try { k = Voice.wordKey(t); } catch(e) {}
        const ok = !!(k && Voice.has && Voice.has(k));
        if(ok) out.real++; else { out.missing++; if(out.samplesMissing.length<8) out.samplesMissing.push(t); }
      });
    });
  });
  return out;
});
console.log('AUDIO_COVERAGE',JSON.stringify(r));
await br.close(); srv.kill();
