import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9316, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4000);
const r = await page.evaluate(()=>{
  const ids=['pre-let-0','pre-let-7','pre-num-1','pre-num-10','pre-col-0','pre-skl-0','pre-sur-0','kg1-ar-let-01','kg1-ar-let-02'];
  const out={};
  ids.forEach(id=>{ try{ out[id]=window.Tests.byLesson(id).length; }catch(e){ out[id]='ERR'; } });
  let tot=0, withQ=0; try{ window.Tests.lessons().forEach(L=>{ tot++; if((L.qs||[]).length) withQ++; }); }catch(e){}
  return {out, totalLessons:tot, lessonsWithQuestions:withQ, counts: (window.Tests.counts?window.Tests.counts():null)};
});
console.log('TESTLINK '+JSON.stringify(r).slice(0,700));
await br.close(); srv.kill();
