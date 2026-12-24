/* مسح وظيفي كامل للتمهيدي: بيمشي كل خطوة بالواجهة الحقيقية (دوسات الطفل) ويشوف
   هل «التالي» اتفك، والدرس قفل، وصندوق «خلصت» ظهر.
   الاستخدام: node tools/verify-pre-walk.mjs [from] [to] [WxH] */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=+(process.env.PORT||9381), B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const from=+(process.argv[2]||0), to=+(process.argv[3]||38);
const [VW,VH]=(process.argv[4]||'390x844').split('x').map(Number);
/* القايمة من curriculum.js نفسه — مش مكتوبة بالإيد. أي كتاب/عدد دروس بيتقري
   من window.CURRICULUM وقت التشغيل، فمستحيل تختلف عن المصدر. */
let LIST=[];
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:VW,height:VH});
const boot=async()=>{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}};
await boot();
const BOOKS=await page.evaluate(()=>{
  const out=[]; const C=(typeof CURRICULUM!=='undefined')?CURRICULUM:(window.CURRICULUM||[]); const lv=C.find(l=>l.id==='pre');
  if(!lv) return out;
  (lv.subjects||[]).forEach(sb=>(sb.books||[]).forEach(b=>{ if(Array.isArray(b.lessons)&&b.lessons.length) out.push([b.id,b.lessons.length]); }));
  return out;});
BOOKS.forEach(([b,n])=>{for(let i=0;i<n;i++)LIST.push([b,i]);});
console.log('كتب التمهيدي من CURRICULUM:',BOOKS.map(([b,n])=>b+'('+n+')').join(' · '),'· إجمالي',LIST.length);
const rows=[];
for(let k=from;k<Math.min(to,LIST.length);k++){
  const [book,idx]=LIST[k];
  await page.evaluate(r=>{location.hash='#/dars/'+r;},book+'/'+idx); await sleep(2300);
  const n=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__count?w.__count():document.querySelectorAll('.step-node').length;});
  const acts=[]; let maxOver=0, overWho='', stuckAt=-1;
  for(let i=0;i<n;i++){
    await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(i);},i); await sleep(380);
    const ov=await page.evaluate(()=>{const H=innerHeight; let m=0,w='';
      [...document.querySelectorAll('#app *')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; const o=Math.round(b.bottom-H); if(o>m){m=o;w=e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,26);}});
      return {m,w};});
    if(ov.m>maxOver){maxOver=ov.m;overWho=ov.w;}
    const nextState=()=>page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
      const b=([...document.querySelectorAll('.steps-next')].filter(vis)[0])||([...document.querySelectorAll('#app button')].filter(vis).find(x=>/التالي|كمّل|الدرس الجاي/.test((x.textContent||'').trim())));
      return b?{t:(b.textContent||'').trim().slice(0,20),d:!!b.disabled}:null;});
    let st=await nextState(); let tries=0;
    while(st && st.d && tries<40){
      tries++;
      // (أ) تخطي المايك
      const did=await page.evaluate(()=>{
        const vis=x=>x.offsetParent!==null;
        const skip=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
        if(skip){skip.click(); return 'skip';}
        // (ب) كانفس: خطّط
        const cv=[...document.querySelectorAll('#app canvas')].filter(vis)[0];
        if(cv){let host=cv, inst=null;
          for(let d=0;d<6&&host;d++){ if(typeof host.__pts==='function'){inst=host;break;} host=host.parentElement; }
          if(inst){ const all=[]; const cnt=inst.__count?inst.__count():2;
            for(let k=0;k<cnt;k++){const pts=inst.__pts(k)||[]; if(pts.length) all.push(pts);}
            return 'trace:'+JSON.stringify(all); }
          return 'tap:خلصت';}
        // (ج) اختيارات (.opt): بنجرّب اللي مش متعلّم «غلط» في الجولة الحالية
        const node=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
        if(!node) return 'none';
        // لعبة «عُدّ واختار»: الإجابة مقروءة من data-n — بنلعبها صح زي الطفل الشاطر
        const cr=node.querySelector('.count-row[data-n]');
        if(cr){
          const want=+cr.getAttribute('data-n');
          const ar='٠١٢٣٤٥٦٧٨٩';
          const opts=[...node.querySelectorAll('.opt')].filter(vis);
          const right=opts.find(e=>{const t=(e.textContent||'').trim().replace(/[٠-٩]/g,d=>ar.indexOf(d)); return +t===want;});
          if(right){right.setAttribute('data-pick','1'); return 'domclick:count'+want;}
        }
        const opt=[...node.querySelectorAll('.opt')].filter(vis).find(e=>!/(^|\s)wrong(\s|$)/.test(e.className||''));
        if(opt){opt.setAttribute('data-pick','1'); return 'domclick:opt';}
        const cands=[...node.querySelectorAll('button,img,[role="button"],.opt,.choice,.fl-card,.word,[data-opt],li')]
          .filter(vis).filter(e=>!/التالي|كمّل|ابدأ من جديد|قلتها|امسح/.test((e.textContent||'').trim()))
          .filter(e=>e.dataset.__tried!=='1');
        if(!cands.length){[...node.querySelectorAll('[data-opt],.opt,.choice,.fl-card')].forEach(e=>delete e.dataset.__tried); return 'none';}
        const c=cands[0]; c.dataset.__tried='1'; c.setAttribute('data-pick','1');
        return 'domclick:'+((c.textContent||'').trim().slice(0,12)||c.tagName);
      });
      if(did==='none'||did==='') break;
      if(did.startsWith('domclick')){
        await page.evaluate(()=>{const e=document.querySelector('[data-pick="1"]'); if(e){e.click(); e.removeAttribute('data-pick');}});
      } else if(did.startsWith('trace:')){
        const strokes=JSON.parse(did.slice(6));
        for(const pts of strokes){
          const p0=pts[0]; await page.mouse.move(p0[0],p0[1]); await page.mouse.down(); await sleep(40);
          for(const p of pts.slice(1)){ await page.mouse.move(p[0],p[1]); await sleep(14); }
          await page.mouse.up(); await sleep(260);
        }
      } else if(did.startsWith('tap:')){
        const label=did.slice(4);
        const pos=await page.evaluate(l=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>(x.textContent||'').trim()===l); if(!b)return null; const r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2];},label);
        if(pos) await page.mouse.click(pos[0],pos[1]);
      } else if(did.startsWith('canvas:')){
        const [,coords]=did.split(':'); const [x,y,w,h]=coords.split(',').map(Number);
        await page.mouse.move(x+w*0.3,y+h*0.4); await page.mouse.down();
        for(let s=1;s<=8;s++){await page.mouse.move(x+w*(0.3+0.4*s/8), y+h*(0.4+0.15*Math.sin(s))); await sleep(30);} await page.mouse.up();
      }
      acts.push('s'+(i+1)+':'+did.slice(0,26));
      await sleep(/domclick:(count|opt)/.test(did)?1100:420);
      st=await nextState();
    }
    if(!st || st.d){stuckAt=i+1; break;}
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=([...document.querySelectorAll('.steps-next')].filter(vis)[0])||([...document.querySelectorAll('#app button')].filter(vis).find(x=>/التالي|كمّل|الدرس الجاي/.test((x.textContent||'').trim()))); if(b)b.click();});
    await sleep(520);
  }
  await sleep(1800);
  const end=await page.evaluate(()=>{const f=document.querySelector('[data-finish]');
    return {finish:!!(f&&f.offsetParent!==null), hash:location.hash.slice(0,34),
      stepsGone:!document.querySelector('.step-node')};});
  rows.push({book,idx,n,stuckAt,maxOver,overWho,finish:end.finish,hash:end.hash,acts});
  console.log(`${k} ${book}/${idx} · ${n} خطوة · وقف عند ${stuckAt===-1?'—':stuckAt} · overV ${maxOver}${overWho&&maxOver>0?' ('+overWho+')':''} · صندوق خلصت ${end.finish?'ظاهر':'مخفي'} · دوسات ${acts.length}`);
  if(stuckAt!==-1||maxOver>0){await page.screenshot({path:`/downloads/walk-${book}-${idx}.png`});}
  await boot();
}
fs.writeFileSync('/tmp/walk-'+(process.env.PORT||'')+'-'+(from)+'.json',JSON.stringify(rows,null,1));
await br.close(); srv.kill();
