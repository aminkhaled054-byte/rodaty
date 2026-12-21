import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9322'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__errs=[]; window.addEventListener('unhandledrejection',function(e){ try{ window.__errs.push(String((e.reason&&e.reason.message)||e.reason).slice(0,120)); }catch(x){} }); });
await p.goto('http://127.0.0.1:9322/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
const A=+(process.env.A||0), B=+(process.env.B||5);
for(let idx=A; idx<B; idx++){
  await p.evaluate((i)=>{ location.hash='#/dars/pre-letters/'+i; window.__errs=[]; }, idx);
  await sleep(3200);
  const len=await p.evaluate(()=>{ const w=document.querySelector('.steps'); return w&&w.__len?w.__len():0; });
  const heads=await p.evaluate(()=>[...document.querySelectorAll('.step-node')].map(n=>{const h=n.querySelector('.step-h');return h?(h.textContent||'').trim():'';}));
  // امشي الخطوات: قلتها (المايك) → أكمل → التالي
  for(let s=0;s<len;s++){
    await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/قلتها/.test(x.textContent||'')&&x.offsetParent); if(b)b.click(); });
    await sleep(400);
    /* خطوة الكتابة: نحاول خط إصبع حقيقي على المسار قبل أي __complete */
    if(s===2){
      const segs=await p.evaluate((idx)=>{
        const cv=document.querySelector('.gt-canvas'); if(!cv) return null;
        const strokes=window.LT_STROKES||{}; if(!Object.keys(strokes).length) return null;
        let letter=null;
        try { (CURRICULUM||[]).forEach(lv=>{ (lv.subjects||[]).forEach(su=>{ (su.books||[]).forEach(bk=>{
          if(bk.id!=='pre-letters') return; (bk.lessons||[]).forEach((l,i)=>{ if(i===idx) letter=l.letter||null; }); }); }); }); } catch(e){}
        const key=(letter && (window.LetterTrace&&LetterTrace.keyOf?LetterTrace.keyOf(letter):letter))||letter;
        if(!key||!strokes[key]) return null;
        const r=cv.getBoundingClientRect(); const S=Math.round(r.width);
        const box=S*0.96, ox=(S-box)/2, oy=(S-box)/2;
        const arr=strokes[key]||[];
        let B={x:1e9,y:1e9,w:0,h:0}, x2=-1e9,y2=-1e9;
        arr.forEach(st=>{(st||[]).forEach(q=>{B.x=Math.min(B.x,q[0]);B.y=Math.min(B.y,q[1]);x2=Math.max(x2,q[0]);y2=Math.max(y2,q[1]);});});
        B.w=x2-B.x; B.h=y2-B.y;
        const kFit=Math.min((box*0.98-box*0.10)/B.w,(box*0.98-box*0.10)/B.h);
        const fx=ox+(box-B.w*kFit)/2-B.x*kFit, fy=oy+(box-B.h*kFit)/2-B.y*kFit;
        const out=[];
        arr.forEach(st=>{ const seg=[]; (st||[]).forEach(q=>{ seg.push([r.left+fx+q[0]*kFit, r.top+fy+q[1]*kFit]); }); if(seg.length) out.push(seg); });
        return out;
      }, idx);
      let drew='notry';
      if(segs && segs.length){
        for(const seg of segs){
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:seg[0][0],y:seg[0][1],id:1}]});
          for(let i=1;i<seg.length;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:seg[i][0],y:seg[i][1],id:1}]}); await sleep(14); }
          await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          await sleep(350);
        }
        drew='touch:'+segs.length+' strokes';
      }
      if(s===2) console.log('  WRITE '+drew);
      await sleep(2200);
      const nowHash=await p.evaluate(()=>location.hash);
      if(nowHash.indexOf('#/bridge')>=0){ console.log('  WRITE-ACCEPTED'); break; }
      if(s===2){ const acc=await p.evaluate(()=>{ const nb=document.querySelector('.steps-next');
        return { nextEnabled: !!(nb && !nb.disabled), cur: (document.querySelector('.steps')&&document.querySelector('.steps').__cur)?document.querySelector('.steps').__cur():null,
          stepDoneText: (document.body.innerText||'').indexOf('خلصت')>=0 }; });
        console.log('  TRACE-ACCEPT '+JSON.stringify(acc)); }
    }
    await p.evaluate((s)=>{ const w=document.querySelector('.steps'); if(w&&w.__complete) w.__complete(s); }, s);
    await sleep(400);
    await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); });
    await sleep(1100);
  }
  await sleep(1800);
  const afterLesson=await p.evaluate(()=>({hash:location.hash, bridge:!!document.querySelector('.br-btn.play')}));
  // العب اللعبة
  let play={clicked:false, mounted:0, finished:false, errs:[]};
  if(afterLesson.bridge){
    play.clicked=await p.evaluate(()=>{ const b=document.querySelector('.br-btn.play'); if(b){b.click(); return true;} return false; });
    let fin=false;
    for(let r=0;r<10 && !fin;r++){
      await sleep(1500);
      const ovl=await p.evaluate(()=>document.querySelectorAll('.cel-overlay').length);
      if(ovl){ await p.evaluate(()=>{ const b=document.querySelector('.celeb-go'); if(b)b.click(); }); await sleep(600); }
      const st=await p.evaluate(()=>{ const g=document.querySelector('.br-game'); const pb=document.querySelector('.br-btn.play');
        const txt=(g?g.innerText:'').replace(/\s+/g,' ');
        return {n:(g?[...g.querySelectorAll('button')].filter(x=>x.offsetParent):[]).length,
          done:!!(pb&&pb.offsetParent&&/لعبت/.test(pb.textContent||'')),
          want:(/فين حرف «(.+?)»/.exec(txt)||[])[1]||null, errs:(window.__errs||[]).slice(0,1)}; });
      if(r===0) play.mounted=st.n;
      if(st.done){ fin=true; break; }
      await p.evaluate((w)=>{ const g=document.querySelector('.br-game'); if(!g) return 'nogame';
        const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
        if(w){ const t=bs.find(x=>(x.textContent||'').trim()===w); if(t){t.click(); return 'letter';} }
        /* جولة صور: الكلمة في العنوان والاختيارات صور — نطابق src بالحرف من wordImg */
        const pics=bs.filter(x=>x.querySelector('img'));
        const ans=(window.__lessonGame&&window.__lessonGame.data&&window.__lessonGame.data.answer)||null;
        if(pics.length && ans && window.wordImg){
          const want=String(window.wordImg(ans)||'').replace(/^assets\//,'');
          const t=pics.find(x=>{ const im=x.querySelector('img'); return im && (im.getAttribute('src')||'').indexOf(want)>=0; });
          if(t){ t.click(); return 'pic'; }
        }
        if(bs.length){ bs[0].click(); return 'fallback'; }
        return 'nobtns'; }, st.want);
      if(st.errs.length) play.errs=st.errs;
    }
    play.finished=fin;
  }
  // الاختبار: من الفاصل → «ابدأ الاختبار» → نوصل لشاشة النتيجة
  let test={started:false, maxQ:0, result:false};
  if(play.finished){
    await p.evaluate(()=>{ const b=[...document.querySelectorAll('.br-btn')].find(x=>/ابدأ الاختبار/.test(x.textContent||'')); if(b)b.click(); });
    await sleep(2200);
    test.started=await p.evaluate(()=>!!document.querySelector('.ts-opt'));
    for(let q=0;q<9;q++){
      const st=await p.evaluate(()=>({q:(/سؤال (\d+) من/.exec(document.body.innerText||'')||[])[1]||null,
        res: !!document.querySelector('.ts-cel') || (/جبت|تعال نجرّب|كله صح|حلو يا|برافو يا/.test((document.body.innerText||'').slice(0,300))&&!document.querySelector('.ts-opt'))}));
      if(st.q) test.maxQ=Math.max(test.maxQ,+st.q);
      if(st.res){ test.result=true; break; }
      /* لف على الاختيارات: الإجابة الغلط بتسيب السؤال مفتوح، فندوس اختيار مختلف كل مرة */
      await p.evaluate((k)=>{ const o=[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent);
        if(o.length) o[k % o.length].click(); }, q);
      await sleep(1200);
    }
  }
  console.log('L'+idx+' '+JSON.stringify({len, heads, hash:afterLesson.hash, bridge:afterLesson.bridge, play, test}).slice(0,460));
}
await br.close(); srv.kill();
