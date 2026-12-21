import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9324'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__errs=[]; window.addEventListener('unhandledrejection',function(e){ try{ window.__errs.push(String((e.reason&&e.reason.message)||e.reason).slice(0,120)); }catch(x){} }); });
await p.goto('http://127.0.0.1:9324/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
const LESSONS=[0,1,2,3,4];  // ألف باء تاء دال راء (pre-letters idx)
for(const idx of LESSONS){
  await p.evaluate((i)=>{ location.hash='#/dars/pre-letters/'+i; window.__errs=[]; }, idx);
  await sleep(3400);
  const id=await p.evaluate(()=>{ const m=/#\/dars\/[^/]+\/(\d+)/.exec(location.hash); return m?m[1]:null; });
  // خطوة ١: اسمع (بيشتغل لوحده) — اضغط «التالي» لو اتفتح
  for(let guard=0; guard<4; guard++){
    const st=await p.evaluate(()=>({cur:(document.querySelector('.steps')&&document.querySelector('.steps').__cur)?document.querySelector('.steps').__cur():-1,
      heads:[...document.querySelectorAll('.step-node')].map(n=>{const h=n.querySelector('.step-h');return h?(h.textContent||'').trim():'';})}));
    if(st.cur>=2) break;
    if(st.cur===1){
      // خطوة المايك: «قلتها ✓» فعل طفل حقيقي
      await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/قلتها/.test(x.textContent||'')&&x.offsetParent); if(b)b.click(); });
      await sleep(800);
    }
    if(st.cur===2){
      // خطوة الكتابة: خط إصبع حقيقي على .gt-canvas
      const drawn=await p.evaluate(()=>{
        const cv=document.querySelector('.gt-canvas'); if(!cv) return 'nocanvas';
        const ch=(document.querySelector('.gt-canvas')&&window.__lessonLetter)||null;
        const letterEl=document.querySelector('.step-node:nth-child(3)')||null;
        const strokes=window.LT_STROKES||{};
        // مفتاح الحرف من بيانات الدرس
        let key=null;
        try { const m=/حرف\s*(\S)/.exec(document.body.innerText||''); } catch(e){}
        const keys=Object.keys(strokes); if(!keys.length) return 'nostrokes';
        // جرّب كل مفتاح لحد ما نلاقي مسار يناسب حرف الدرس من العنوان
        const hm=/حرف\s*«?([^»\s]+)»?/.exec(document.body.innerText||'');
        const want=hm?hm[1]:null;
        key = want && strokes[want] ? want : null;
        if(!key){ for(const k of keys){ if(want && k===want){key=k;break;} } }
        if(!key) key = keys[0];
        const S=Math.round(cv.getBoundingClientRect().width);
        const box=S*0.96, ox=(S-box)/2, oy=(S-box)/2, r=cv.getBoundingClientRect();
        const pts=[];
        (strokes[key]||[]).forEach(st=>{ (st.pts||st||[]).forEach(pt=>pts.push(pt)); });
        if(!pts.length) return 'nopts:'+key;
        const toXY=pt=>[r.left+ox+(pt[0]/100)*box, r.top+oy+(pt[1]/100)*box];
        const first=toXY(pts[0]);
        cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:first[0],clientY:first[1],pointerId:1,isPrimary:true}));
        for(let i=1;i<pts.length;i++){ const q=toXY(pts[i]);
          cv.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:q[0],clientY:q[1],pointerId:1,isPrimary:true})); }
        const last=toXY(pts[pts.length-1]);
        cv.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:last[0],clientY:last[1],pointerId:1,isPrimary:true}));
        return 'drawn:'+key+':'+pts.length;
      });
      await sleep(1800);
      if(guard===0) console.log('  WRITE '+drawn);
    }
    await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); });
    await sleep(1200);
  }
  await sleep(1500);
  const atBridge=await p.evaluate(()=>({hash:location.hash, bridge:!!document.querySelector('.br-btn.play')}));
  // اللعبة
  let game={mounted:0, rounds:0, finished:false};
  if(atBridge.bridge){
    await p.evaluate(()=>{ const b=document.querySelector('.br-btn.play'); if(b)b.click(); });
    for(let r=0;r<12 && !game.finished;r++){
      await sleep(1300);
      const ovl=await p.evaluate(()=>document.querySelectorAll('.cel-overlay').length);
      if(ovl){ await p.evaluate(()=>{ const b=document.querySelector('.celeb-go'); if(b)b.click(); }); await sleep(700); }
      const st=await p.evaluate(()=>{
        const g=document.querySelector('.br-game'); const pb=document.querySelector('.br-btn.play');
        const txt=(g?g.innerText:'').replace(/\s+/g,' ');
        const bs=g?[...g.querySelectorAll('button')].filter(x=>x.offsetParent):[];
        return {n:bs.length, txt:txt.slice(0,80), done:!!(pb&&pb.offsetParent&&/لعبت/.test(pb.textContent||'')),
          round:(/جولة (\d+) من/.exec(txt)||[])[1]||null };
      });
      if(st.n>game.mounted) game.mounted=st.n;
      if(st.round) game.rounds=Math.max(game.rounds,+st.round);
      if(st.done){ game.finished=true; break; }
      // دوّس: جولة حروف → زرار النص؛ جولة صور → الصورة المطابقة لكلمة الدرس
      const clicked=await p.evaluate(()=>{
        const g=document.querySelector('.br-game'); if(!g) return 'nogame';
        const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
        const txt=(g.innerText||'').replace(/\s+/g,' ');
        const m=/فين حرف «(.+?)»/.exec(txt);
        if(m){ const t=bs.find(x=>(x.textContent||'').trim()===m[1]); if(t){t.click(); return 'letter';} }
        // جولة صور: الكلمة في العنوان، والاختيار صورة — نطابقها بـwordImg
        const pics=bs.filter(x=>x.querySelector('img'));
        if(pics.length && window.wordImg && window.__lessonGame){
          const ans=window.__lessonGame.data && window.__lessonGame.data.answer;
          const want=ans?String(window.wordImg(ans)||''):'';
          const t=pics.find(x=>{ const im=x.querySelector('img'); return im && (im.getAttribute('src')||'').indexOf(want.replace(/^assets\//,'')) >= 0; });
          if(t){ t.click(); return 'pic'; }
        }
        if(bs.length){ bs[0].click(); return 'fallback'; }
        return 'nobtns';
      });
      if(r<2) console.log('  GAME r'+r+' '+clicked);
    }
  }
  // الاختبار
  let test={started:false, questions:0, result:false};
  if(game.finished){
    await p.evaluate(()=>{ const b=[...document.querySelectorAll('.br-btn')].find(x=>/ابدأ الاختبار/.test(x.textContent||'')); if(b)b.click(); });
    await sleep(2200);
    test.started=true;
    for(let q=0;q<8;q++){
      const st=await p.evaluate(()=>({prog:(/سؤال (\d+) من (\d+)/.exec((document.body.innerText||''))||[])[1]||null,
        result:/جبت|تعال نجرّب|برافو يا/.test((document.body.innerText||'').slice(0,400))&&!document.querySelector('.ts-opt')}));
      if(st.prog) test.questions=Math.max(test.questions,+st.prog);
      if(st.result){ test.result=true; break; }
      await p.evaluate(()=>{ const o=[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent); if(o[0])o[0].click(); });
      await sleep(1400);
    }
  }
  const errs=await p.evaluate(()=>(window.__errs||[]).slice(0,2));
  console.log('L'+idx+' '+JSON.stringify({id, bridge:atBridge.bridge, game, test, errs}).slice(0,400));
}
await br.close(); srv.kill();
