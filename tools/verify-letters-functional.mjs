/* مسار وظيفي كامل لكل حرف: صوت · «قلتها» · صفحة الكتاب · الكتابة+المدح · الاختيار.
   الاستخدام: node tools/verify-letters-functional.mjs [from] [to]   (٣٩٠×٨٤٤) */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=9343, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const from=+(process.argv[2]||0), to=+(process.argv[3]||4);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const rows=[];
for(let i=from;i<Math.min(to,33);i++){
  const page=await br.newPage(); await page.setViewport({width:390,height:844});
  const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,90)));
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(450);}
  await page.evaluate(()=>{window.__au=[]; const op=Voice.play.bind(Voice), os=Voice.seq.bind(Voice);
    Voice.play=function(k,o){window.__au.push('play:'+k); return op(k,o);};
    Voice.seq=function(l,o){window.__au.push('seq:'+JSON.stringify(l)); return os(l,o);};});
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},i); await sleep(3000);
  const R={i, id:null, letter:null, word:null, page:i+1, step1Audio:null, step2Next:null, step3Next:null, book:null, writeNext:null, praise:null, choice:null, step6Next:null, errs};
  let info=null;
  for(let t=0;t<8;t++){
    try { info=await page.evaluate(()=>{const C=(typeof CURRICULUM!=='undefined')?CURRICULUM:(window.CURRICULUM||[]); const lv=C.find(l=>l.id==='kg1'); const bk=lv&&lv.subjects&&lv.subjects[0]&&lv.subjects[0].books&&lv.subjects[0].books[0]; const L=bk&&bk.lessons&&bk.lessons[+location.hash.split('/').pop()]; return L?{id:L.id,title:L.title,letter:L.letter,word:(L.game&&L.game.build&&L.game.build.word)||null}:null;}); } catch(e){ info=null; }
    if(info) break;
    await sleep(800);
  }
  if(!info){ console.log('SKIP', i, 'curriculum not ready'); await page.close(); continue; }
  R.id=info.id; R.letter=info.letter; R.word=info.word;
  const head=async()=>{ try{ return await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); return c?(c.querySelector('.step-h')||{}).textContent:null;}); }catch(e){ return '(gone)'; } };
  const nx=async()=>{ try{ return await page.evaluate(()=>{const n=document.querySelector('.steps-next'); return n?!n.disabled:null;}); }catch(e){ return null; } };
  await sleep(700);
  R.step1Audio=await page.evaluate(()=>window.__au.slice());
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(b)b.click();}); await sleep(900);
  R.step2Next=await nx();
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(b)b.click();}); await sleep(1000);
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/قلتها/.test(x.textContent||'')); if(b)b.click();}); await sleep(1100);
  R.step3Next=await nx();
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(b)b.click();}); await sleep(1100);
  R.book=await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); const im=c?c.querySelector('.book-page img'):null; return im?{src:(im.currentSrc||im.src).split('/').pop(), nat:im.naturalWidth}:null;});
  await page.evaluate(()=>{const b=document.querySelector('.book-page'); if(b)b.click();}); await sleep(700);
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent&&!x.disabled); if(b)b.click();}); await sleep(1000);
  const seg=await page.evaluate(()=>{ if(!window.__guidePath) return null; const gp=window.__guidePath(), flat=window.__gtPath(); const counts=Object.keys(gp).map(k=>gp[k].length); const out=[]; let i=0; for(const c of counts){ out.push(flat.slice(i,i+c)); i+=c;} return out;});
  if(seg){ for(const st of seg){ const pts=(st||[]).filter(q=>Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1])); if(pts.length<2) continue; try{ await page.mouse.move(pts[0][0],pts[0][1]); await page.mouse.down(); for(const [x,y] of pts){ await page.mouse.move(x,y,{steps:2}); await sleep(7);} await page.mouse.up(); await sleep(250);}catch(e){} } }
  /* شبكة أمان: بعض الحروف (ج · ح · س) مبتخلصش بالسحب المجزّأ — سحبة واحدة
     متصلة على المسار كله بتخلصها (مقيس: won=true بعد سحبة واحدة). */
  const done1=await page.evaluate(()=>{ try{ return !!(window.__gtDebug&&window.__gtDebug().won); }catch(e){ return false; } });
  if(!done1){
    const flat=await page.evaluate(()=>{ try{ return window.__gtPath(); }catch(e){ return null; } });
    const pts=(flat||[]).filter(q=>Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1]));
    if(pts.length>2){ try{ await page.mouse.move(pts[0][0],pts[0][1]); await page.mouse.down(); for(const [x,y] of pts){ await page.mouse.move(x,y,{steps:2}); await sleep(6);} await page.mouse.up(); }catch(e){} await sleep(400); }
  }
  // استنى لحد ما الخطوة تتغيّر فعلًا (الانتقال بعد المدح)
  for(let t=0;t<10;t++){ const h=await head(); if(/شوف الحرف في الكلمات/.test(h||'')) break; await sleep(500); }
  R.praise=await page.evaluate(()=>{const p=(window.__au||[]).filter(x=>/praise/.test(x)); return p.length?p[p.length-1]:null;});
  R.writeNext=await nx();
  const h6=await head();
  R.choice=await page.evaluate((word)=>{
    const strip=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/\s+/g,'');
    const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
    if(!card) return {picked:null, correct:false};
    const opts=[...card.querySelectorAll('.fl-cards > *, [data-tap], .fl-card')];
    const want=strip(word);
    let hit=opts.find(o=>strip(o.textContent).indexOf(want)>=0)||null;
    if(!hit){
      const L=window.__curLetter||null;
      if(L) hit=opts.find(o=>strip(o.textContent)===strip(L))||null;
    }
    const target=hit||opts[0];
    if(target){ target.click(); return {picked:(target.textContent||'').trim().slice(0,14), correct:!!hit}; }
    return {picked:null, correct:false};
  }, info.word);
  await sleep(1200);
  R.step6Next=await nx();
  R.head6=h6;
  rows.push(R);
  console.log(JSON.stringify(R));
  await page.close();
}
fs.writeFileSync('/tmp/func-'+(process.argv[2]||0)+'.json', JSON.stringify(rows,null,1));
await br.close(); srv.kill();
