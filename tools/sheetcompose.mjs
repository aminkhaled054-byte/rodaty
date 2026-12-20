import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const H=process.argv[2]||'x';
const b64=p=>'data:image/png;base64,'+fs.readFileSync(p).toString('base64');
const panels=[
  ['١ · البالونات','من الدرس مباشرة — «لعبة ١ من ٢»','/tmp/unify5/745-balloons.png'],
  ['٢ · اسمع واختار','من الدرس مباشرة — «لعبة ٢ من ٢»','/tmp/unify5/745-find.png'],
  ['٣ · ابني الكلمة','نفس الكارت — اللعبة مركّبة (مش من درس)','/tmp/unify5/745-build.png'],
  ['٤ · العدّ','نفس الكارت — اللعبة مركّبة (مش من درس)','/tmp/unify5/745-count.png'],
];
const cells=panels.map(([t,s,f])=>`<figure><figcaption><b>${t}</b><span>${s}</span></figcaption><img src="${b64(f)}"></figure>`).join('');
const html=`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">
<style>
@font-face{font-family:AR;src:local('Noto Naskh Arabic'),local('Amiri'),local('DejaVu Sans');}
body{margin:0;background:#FDF7EC;font-family:AR,'Noto Naskh Arabic',sans-serif;color:#2E3A2F;padding:22px 24px 16px}
h1{font-size:26px;margin:0 0 4px}
.sub{font-size:15px;color:#6B7A6C;margin-bottom:18px}
.row{display:flex;gap:18px;align-items:flex-start}
figure{margin:0;background:#fff;border:1px solid #E9D3AE;border-radius:14px;padding:10px;width:360px}
figcaption{font-size:15px;margin-bottom:8px;display:flex;flex-direction:column;gap:2px}
figcaption span{font-size:12.5px;color:#6B7A6C}
img{width:360px;display:block;border-radius:10px}
.note{margin-top:16px;font-size:13.5px;color:#8A5A33;background:#FBEFD9;border:1px solid #E9D3AE;border-radius:10px;padding:10px 12px}
</style></head><body>
<h1>عالم حمزة — الألعاب بهوية واحدة</h1>
<div class="sub">v490 · ${H} · عرض ٣٦٠ · ارتفاع ٧٤٥ · نفس الكارت ونفس بلوك السؤال ونفس التغذية الراجعة</div>
<div class="row">${cells}</div>
<div class="note">الأربعة: نفس الكارت (٣٧٨px) · نفس المسافة لـ«التالي» (٥٣px) · نفس زرار «اسمع تاني» · نفس عيلة الخيار A/B/C. «وصّل»: كود ميت (مفيش درس بينده عليه) — مش في الشيت.</div>
</body></html>`;
fs.writeFileSync('/tmp/sheet5/sheet.html',html);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1620,height:900,deviceScaleFactor:2});
await p.goto('file:///tmp/sheet5/sheet.html',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,900));
const box=await p.evaluate(()=>{const b=document.body.getBoundingClientRect();return {w:Math.ceil(b.width),h:Math.ceil(b.height)};});
await p.setViewport({width:box.w,height:box.h,deviceScaleFactor:2});
await p.screenshot({path:'/downloads/games-identity-'+H+'.png'});
console.log('sheet', box.w+'x'+box.h, '/downloads/games-identity-'+H+'.png');
await br.close();
