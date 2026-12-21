import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9298, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BOOK=process.argv[2], IDX=+(process.argv[3]||0);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(420);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
page.on('console', m=>{ const t=m.text()||''; if(/WIN#|CELEB/.test(t)) console.log('CONSOLE '+t); });
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/${BOOK}/${IDX}`);
for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
await sleep(1200);
const st = () => page.evaluate(()=>{
  const d=document.querySelector('.step-dot.is-on');
  const cards=[...document.querySelectorAll('.step-card')];
  const a=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
  const nxt=[...document.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent||'')&&b.offsetParent);
  return { dot:d?+d.getAttribute('data-step'):null, dots:document.querySelectorAll('.step-dot').length,
    next: nxt?{dis:nxt.disabled}:null,
    text:a?(a.innerText||'').replace(/\n/g,' | ').slice(0,90):null,
    btn:[...a?a.querySelectorAll('button'):[]].map(b=>(b.textContent||'').trim()).filter(Boolean).slice(0,8),
    done: !!(document.querySelector('.lesson-done, .win-card')) || /خلصت الدرس|خلّصت الدرس/.test(document.body.innerText||'') || /#\/done|#\/levels|#\/book/.test(location.hash||'') };
});
const log=[]; let noneCount=0;
for (let step=0; step<110; step++){
  const s=await st(); log.push(s.dot+' '+s.text);
  if (s.done) break;
  if (s.next && !s.next.dis){ await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b) b.click(); }); await sleep(1600); continue; }
  /* مش التالي: نعمل اللي الخطوة عايزاه */
  const did = await page.evaluate(()=>{
    const cards=[...document.querySelectorAll('.step-card')];
    const a=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
    if(!a) return 'none';
    const t=(a.innerText||'');
    /* لعبة: نشوف الحرف المطلوب ونضغطه */
    const q=/فين حرف «(.+?)»/.exec(t);
    if(q){ const want=q[1];
      const bal=a.querySelector('.balloon[data-letter="'+want+'"]');
      if(bal){ bal.click(); return 'balloon:'+want; }
      const b=[...a.querySelectorAll('button')].find(x=>(x.textContent||'').trim()===want); if(b){ b.click(); return 'game:'+want; } }
    /* سحب: مصدر فيه حرف → هدف فيه خانة */
    const src=a.querySelector('.drag-src, .build-letter, [draggable="true"], .match-word');
    const dst=a.querySelector('.drop, .slot, .build-slot, .match-slot');
    if(src && dst){ const r1=src.getBoundingClientRect(), r2=dst.getBoundingClientRect();
      window.__drag={x1:r1.x+r1.width/2,y1:r1.y+r1.height/2,x2:r2.x+r2.width/2,y2:r2.y+r2.height/2}; return 'drag'; }
    /* اختبار النجوم: إيه اسم الحرف ده: «أ»؟ */
    const qz=/إيه اسم الحرف ده: «(.+?)»/.exec(t);
    if(qz){ const MAP={'أ':'أَلِف','ا':'أَلِف','ب':'بَاء','ت':'تَاء','ث':'ثَاء','ج':'جِيم','ح':'حَاء','خ':'خَاء','د':'دَال','ذ':'ذَال','ر':'رَاء','ز':'زَاي','س':'سِين','ش':'شِين','ص':'صَاد','ض':'ضَاد','ط':'طَاء','ظ':'ظَاء','ع':'عَين','غ':'غَين','ف':'فَاء','ق':'قَاف','ك':'كَاف','ل':'لَام','م':'مِيم','ن':'نُون','ه':'هَاء','و':'وَاو','ي':'يَاء'};
      const want=MAP[qz[1]]; const b=[...a.querySelectorAll('button')].find(x=>(x.textContent||'').trim()===want); if(b){ b.click(); return 'quiz:'+want; } }
    /* الكلمة اللي فيها حرف «أ» إيه؟ */
    const qw=/الكلمة اللي فيها حرف «(.+?)»/.exec(t);
    if(qw){ const ch=qw[1]; const strip=z=>String(z||'').replace(/[\u064B-\u0652\u0670]/g,'');
      const b=[...a.querySelectorAll('button')].find(x=>strip(x.textContent||'').indexOf(strip(ch))>=0); if(b){ b.click(); return 'quizword:'+(b.textContent||'').trim().slice(0,8); } }
    /* رتّب الأرقام من الأصغر للأكبر */
    if(/رتّب الأرقام/.test(t)){
      const ARD={'٠':0,'١':1,'٢':2,'٣':3,'٤':4,'٥':5,'٦':6,'٧':7,'٨':8,'٩':9};
      const num=x=>{ const s2=String(x||'').replace(/[^٠-٩0-9]/g,''); if(!s2) return null; let v=0; for(const c of s2){ v=v*10+(ARD[c]!==undefined?ARD[c]:+c); } return v; };
      const btns=[...a.querySelectorAll('button')].filter(b=>num(b.textContent)!==null&&!b.disabled);
      if(btns.length>=1){ btns.sort((x,y)=>num(x.textContent)-num(y.textContent)); const t0=btns[0]; t0.scrollIntoView({block:'center'}); const r=t0.getBoundingClientRect(); window.__pt={x:r.x+r.width/2,y:r.y+r.height/2}; return 'sortfirst:'+btns.map(b=>num(b.textContent)).join(','); }
    }
    const fin=[...a.querySelectorAll('button')].find(b=>/خلّصت الدرس|خلّصت الحرف/.test((b.textContent||'').trim()));
    if(fin){ fin.click(); return 'finish:'+(fin.textContent||'').trim().slice(0,12); }
    /* إيه أداة «X»؟ — الإيموجي من بيانات التطبيق PRE_SKILLS */
    const qt=/إيه أداة «(.+?)»/.exec(t);
    if(qt){ const nm=qt[1].trim();
      let emo=null;
      try{ (typeof PRE_SKILLS!=='undefined'?PRE_SKILLS:[]).forEach(pp=>{ if(String(pp[0]).trim()===nm) emo=pp[1]; }); }catch(eQ){}
      if(emo){ const b=[...a.querySelectorAll('button')].find(x=>(x.textContent||'').trim()===emo); if(b){ b.click(); return 'tool:'+emo; } }
    }
    /* رتّب الآية: الترتيب معروف للبسملة — زي ما الطفل اللي حافظها بيعمل */
    if(/رتّب كلمات الآية/.test(t)){
      const rm=/جولة\s*([٠-٩0-9]+)/.exec(t); const rkey=rm?rm[1]:'1';
      if(window.__vRound!==rkey){ window.__vRound=rkey; window.__vDone={}; }
      const ORDER=['بِسْمِ','اللَّهِ','الرَّحْمَٰنِ','الرَّحِيمِ'];
      const btns=[...a.querySelectorAll('button')].filter(b=>!b.disabled && !b.style.visibility.includes('hidden'));
      const strip=z=>String(z||'').replace(/[\u064B-\u0652\u0670\u0671]/g,'').trim();
      const nextWord=ORDER.find(w=>!window.__vDone || !window.__vDone[strip(w)]);
      const pool=btns.map(b=>({b:b, t:strip(b.textContent||'')}));
      const pick=pool.find(x=>strip(nextWord||'') && x.t===strip(nextWord));
      if(pick){ (window.__vDone=window.__vDone||{})[strip(nextWord)]=1; pick.b.scrollIntoView({block:'center'}); const r=pick.b.getBoundingClientRect(); window.__pt={x:r.x+r.width/2,y:r.y+r.height/2}; return 'verse'; }
    }
    /* لاقي الزوج / الذاكرة: لو فيه زوج مكشوف اضغطه، وإلا اقلب كارت مقفول */
    if(/لاقي الزوج|الذاكرة/.test(t)){
      const btns=[...a.querySelectorAll('button, .pair-card')].filter(b=>!b.disabled);
      const items=btns.map(b=>({b:b, t:(b.textContent||'').replace(/\s+/g,' ').trim()}));
      /* الحرف والصورة بيتبقوا زوج: صورة → كلمة → حرف من PRE_LETTERS */
      const EMO2CH={};
      try{ (window.PRE_LETTERS||[]).forEach(pp=>{ if(pp && pp[2]) EMO2CH[String(pp[2]).trim()]=pp[0]; }); }catch(eE){}
      try{ (window.ALL_AR_WORDS||[]).forEach(w=>{ if(w&&w.e&&w.letter) EMO2CH[String(w.e).trim()]=w.letter; }); }catch(eE2){}
      const norm=z=>String(z||'').replace(/[\u064B-\u0652\u0670\u0671]/g,'').replace(/\s+/g,' ').trim();
      const resolve=z=>{ const t2=norm(z); if(!t2||t2.indexOf('❓')>=0) return null;
        if(EMO2CH[t2]) return EMO2CH[t2];
        const m=/[\u0621-\u064A]/.exec(t2); if(m && t2.length<=3) return m[0];
        return t2; };
      const byTxt={};
      items.forEach(it=>{ const k=it.b.dataset && it.b.dataset.id ? ('id:'+it.b.dataset.id) : resolve(it.t); if(k){ (byTxt[k]=byTxt[k]||[]).push(it.b); } });
      const pairKey=Object.keys(byTxt).find(k=>byTxt[k].length>=2);
      /* ذاكرة الهارنس: نحفظ اللي اتقلب في كل مكان، ونضغط الزوج اللي عرفناه */
      const rm=/جولة\s*([٠-٩0-9]+)/.exec(t); const rk=rm?rm[1]:'1';
      if(!window.__mem || window.__memRound!==rk){ window.__mem={}; window.__memRound=rk; }
      const strip2=z=>String(z||'').replace(/[\u064B-\u0652\u0670\u0671]/g,'').trim();
      const letterOf=z=>{ const t3=strip2(z); if(!t3||t3.indexOf('❓')>=0) return null;
        if(EMO2CH[t3]) return EMO2CH[t3];
        const m2=/^[\u0621-\u064A]$/.exec(t3); return m2?m2[0]:null; };
      const cards=[...a.querySelectorAll('.pair-card')];
      cards.forEach((c,ix)=>{ const L=letterOf(c.textContent); if(L) window.__mem[ix]=L; });
      const groups={};
      Object.keys(window.__mem).forEach(ix=>{ (groups[window.__mem[ix]]=groups[window.__mem[ix]]||[]).push(+ix); });
      const pair=Object.keys(groups).find(k=>groups[k].length>=2);
      const isOpen=c=>c.classList.contains('flipped')||c.classList.contains('done');
      if(pair){ const idxs=groups[pair]; const target=idxs.map(ix=>cards[ix]).find(c=>c&&!isOpen(c));
        if(target){ target.click(); return 'mem1'; } }
      const closed=cards.find(c=>!isOpen(c));
      if(closed){ closed.click(); return 'mem1'; }
      return 'memwait';
    }
    const said=[...a.querySelectorAll('button')].find(b=>/قلتها|المايك مش|كمّل ←/.test((b.textContent||'').trim()));
    if(said){ said.click(); return 'mic:'+(said.textContent||'').trim().slice(0,10); }
    const g=a.querySelector('.gt-card');
    if(g && g.__count){ const n=g.__count(); const pts=[]; for(let k=0;k<n;k++) pts.push(g.__pts(k)); window.__gt={n:n, pts:pts, marks:pts.map((_,k)=>!!(g.__mark&&g.__mark(k)))}; return 'guided'; }
    const cv=a.querySelector('.tp-canvas, canvas');
    if(cv){ const r=cv.getBoundingClientRect(); window.__db={x:r.x,y:r.y,w:r.width,h:r.height}; return 'draw'; }
    const any=[...a.querySelectorAll('button')].filter(b=>!/التالي|اسمع/.test(b.textContent||''));
    if(any.length){ any[0].click(); return 'any:'+(any[0].textContent||'').trim().slice(0,10); }
    /* شاشة نتيجة اللعبة أو أي زرار «كمّل» بره الكارت */
    const pc=document.querySelector('.play-cont');
    if(pc){ pc.click(); return 'playcont'; }
    const cont=[...document.querySelectorAll('button')].find(b=>/كمّل|التالي/.test(b.textContent||'')&&b.offsetParent&&!b.disabled);
    if(cont){ cont.click(); return 'cont:'+(cont.textContent||'').trim().slice(0,10); }
    return 'none';
  });
  if (did==='guided'){
    const g=await page.evaluate(()=>window.__gt);
    if(g){ for(let si=0; si<g.pts.length; si++){ const st2=g.pts[si];
      if(st2.length===1 || g.marks[si]){ const mid=st2[Math.floor(st2.length/2)]; await page.mouse.move(mid[0],mid[1]); await page.mouse.down(); await page.mouse.up(); await sleep(120); continue; }
      await page.mouse.move(st2[0][0],st2[0][1]); await page.mouse.down();
      for(const pt of st2) await page.mouse.move(pt[0],pt[1],{steps:1});
      await page.mouse.up(); await sleep(140); } }
    await sleep(600);
  }

  if (did==='flip' || did==='verse' || (typeof did==='string' && did.indexOf('sortfirst:')===0)){ const pt=await page.evaluate(()=>window.__pt);
    if(pt){ await page.mouse.move(pt.x,pt.y); await page.mouse.down(); await sleep(60); await page.mouse.up(); } }
  if (did==='drag'){ const d=await page.evaluate(()=>window.__drag);
    if(d){ await page.mouse.move(d.x1,d.y1); await page.mouse.down(); await sleep(80);
      for(let q2=1;q2<=8;q2++){ await page.mouse.move(d.x1+(d.x2-d.x1)*q2/8, d.y1+(d.y2-d.y1)*q2/8); await sleep(40); }
      await page.mouse.up(); } }
  if (did==='draw'){ const b=await page.evaluate(()=>window.__db); if(b){ const x0=b.x+b.w*0.25,x1=b.x+b.w*0.75,y0=b.y+b.h*0.2,y1=b.y+b.h*0.8;
    await page.mouse.move(x0,y0); await page.mouse.down(); for(let q=0;q<=14;q++){ const yy=y0+(y1-y0)*q/14; await page.mouse.move(x0,yy); await page.mouse.move(x1,yy); await sleep(10); } await page.mouse.up(); } }
  if (did==='none') {
    noneCount++;
    if (noneCount <= 5) { await sleep(1900); continue; }   /* اللعبة بتحضّر الاختيارات */
    log.push('STUCK@'+(await st()).dot); break;
  }
  noneCount = 0;
  await sleep(420);
}
const fin=await st();
const ord=await page.evaluate(()=>window.__ord||null);
console.log('MEMDBG '+JSON.stringify(await page.evaluate(()=>window.__memDbg||null)));
console.log('ORD '+JSON.stringify(ord));
console.log('LOG ' + JSON.stringify(log));
console.log('END ' + JSON.stringify(fin));
await page.screenshot({path:`/downloads/tour/byhand-${BOOK}-${IDX}.png`});
await br.close(); srv.kill();
