/* يولّد صفحات كتاب حروف KG1 (750×1000) من قالب HTML واحد.
   الاستخدام: node tools/make-bookpages.mjs [--only kg1-ar-let-01] [--out assets/img/book]
   كل صفحة: قالب + صورة الدرس (let-*) أو شكل الحرف + كلمة الدرس + سطر تتبّع. */
import { spawn, execFileSync } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=9312, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const args=process.argv.slice(2);
const only=args.includes('--only')?args[args.indexOf('--only')+1]:null;
const outDir=args.includes('--out')?args[args.indexOf('--out')+1]:'assets/img/book';
const AR=['','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const arNum=n=>String(n).split('').map(d=>AR[+d]||d).join('');

const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:750,height:1000,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
const rows=await page.evaluate(()=>{
  const lv=CURRICULUM.find(l=>l.id==='kg1'); const b=lv.subjects.find(s=>s.id==='ar-letters').books[0];
  const ok=u=>new Promise(r=>{ if(!u) return r(null); const i=new Image(); i.onload=()=>r({u,w:i.naturalWidth}); i.onerror=()=>r(null); i.src=u; });
  return (async()=>{
    const out=[];
    for(const L of b.lessons){
      const ch=String(L.letter||'').trim();
      let pic=null; try{ pic=window.letterImg?window.letterImg(ch):null; }catch(e){}
      const p=await ok(pic);
      let word=null;
      try{ word=(L.blocks||[]).map(x=>x&&x.t==='p'?/كلمة الدرس: (.+)$/.exec(String(x.x||'')):null).filter(Boolean)[0]; }catch(e){}
      if(word) word=word[1]; if(!word&&L.game&&L.game.build) word=L.game.build.word;
      out.push({id:L.id,title:L.title,letter:ch,word:word||'',img:(p&&p.w)?p.u:null});
    }
    return out;
  })();
});
const glyphPath=ch=>'assets/letters/glyph/'+ch.codePointAt(0).toString(16)+'.png';
const wordImgFor=ch=>{
  const m={'أ':'alef','ا':'alef','ب':'baa','ت':'taa','ث':'thaa','ج':'jeem','ح':'haa','خ':'khaa','د':'dal','ذ':'dhal','ر':'raa','ز':'zay','س':'seen','ش':'sheen','ص':'saad','ض':'daad','ط':'taa2','ظ':'zaa','ع':'ain','غ':'ghain','ف':'faa','ق':'qaf','ك':'kaf','ل':'lam','م':'meem','ن':'noon','ه':'haa2','و':'waw','ي':'yaa'};
  const s=m[ch]; return s&&fs.existsSync('assets/img/word-'+s+'-600.webp')?'assets/img/word-'+s+'-600.webp':null;
};
if(!fs.existsSync(outDir)) fs.mkdirSync(outDir,{recursive:true});
let made=0, byImg=0, byGlyph=0;
for(let i=0;i<rows.length;i++){
  const r=rows[i];
  if(only && r.id!==only) continue;
  const glyph=fs.existsSync(glyphPath(r.letter))?glyphPath(r.letter):null;
  const mode=r.img?'img':'glyph';
  const q=new URLSearchParams({title:r.title,num:arNum(i+1),book:'حروفي الأولى',letter:r.letter,word:r.word,mode});
  if(mode==='img') q.set('img','/'+r.img);
  else { if(glyph) q.set('glyph','/'+glyph); const wi=wordImgFor(r.letter); if(wi) q.set('wordimg','/'+wi); }
  await page.goto(B+'/tools/bookpage/template.html?'+q.toString(),{waitUntil:'networkidle0'});
  await page.evaluate(async()=>{ try{ await document.fonts.ready; }catch(e){} await new Promise(z=>setTimeout(z,260)); });
  const png='/tmp/bp-'+r.id+'.png';
  await page.screenshot({path:png,fullPage:false});
  execFileSync('python3',['-c',`from PIL import Image;Image.open('${png}').convert('RGB').save('${outDir}/${r.id}.webp','WEBP',quality=88,method=6)`]);
  made++; mode==='img'?byImg++:byGlyph++;
  console.log((mode==='img'?'[صورة] ':'[حرف] ')+r.id+' '+r.title+' → '+(mode==='img'?r.img:(glyph||'خط')));
}
console.log(`اتعمل ${made} صفحة · صورة=${byImg} · شكل حرف=${byGlyph}`);
await br.close(); srv.kill();
