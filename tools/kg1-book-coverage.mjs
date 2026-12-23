/* عدّ صور دروس حروف KG1 بمُحلّل التطبيق نفسه (مش بأسماء الملفات) */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9311, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
const out=await page.evaluate(async ()=>{
  const lv=CURRICULUM.find(l=>l.id==='kg1'); const b=lv.subjects.find(s=>s.id==='ar-letters').books[0];
  const ok=u=>new Promise(r=>{ if(!u) return r(null); const i=new Image(); i.onload=()=>r({u,w:i.naturalWidth,h:i.naturalHeight}); i.onerror=()=>r({u,w:0}); i.src=u; });
  const rows=[];
  for(const L of b.lessons){
    const ch=String(L.letter||'').trim();
    let pic=null, scene=null, glyph=null;
    try{ pic = window.letterImg ? window.letterImg(ch) : null; }catch(e){}
    try{ scene = window.sceneImg ? window.sceneImg(ch) : null; }catch(e){}
    try{ glyph = (window.LETTER_GLYPH && window.LETTER_GLYPH[ch]) || null; }catch(e){}
    let word=null;
    try{ word=(L.blocks||[]).map(x=>x&&x.t==='p'?/كلمة الدرس: (.+)$/.exec(String(x.x||'')):null).filter(Boolean)[0]; }catch(e){}
    if(word) word=word[1]; if(!word && L.game && L.game.build) word=L.game.build.word;
    rows.push({id:L.id,title:L.title,ch,word, pic, scene, glyph});
  }
  const res=[];
  for(const r of rows){
    const a=await ok(r.pic), s=await ok(r.scene);
    res.push({...r, picOk:a, sceneOk:s});
  }
  return res;
});
const have=out.filter(x=>x.picOk&&x.picOk.w>0);
console.log('دروس:',out.length,'عندها صورة let-* شغالة:',have.length,'ملهاش:',out.length-have.length);
for(const x of out) console.log([x.id, x.ch, (x.picOk&&x.picOk.w?('IMG '+x.picOk.u+' '+x.picOk.w+'x'+x.picOk.h):'—'), x.sceneOk&&x.sceneOk.w?('scene '+x.sceneOk.u):'', x.glyph||''].join(' | '));
await br.close(); srv.kill();
