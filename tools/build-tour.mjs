import fs from 'fs';
const r1=JSON.parse(fs.readFileSync('tools/tour-data.json','utf8')).data;
const r2=JSON.parse(fs.readFileSync('tools/tour-test.json','utf8')).data;
function deltas(list){ let prev=0; return list.map(s=>{ const d=(s.aud||[]).slice(prev); prev=(s.aud||[]).length; return {...s, delta:d}; }); }
const d1=deltas(r1), d2=deltas(r2);
const keep1=d1.filter(s=>s.idx<=6);
const keep2=d2.filter(s=>[7,8,9,10,12,13].includes(s.idx));
const notes={
 0:'شاشة الدخول: الطفل بيختار شخصيته. مفيش صوت درس — بس نقرات الواجهة.',
 1:'الرئيسية: اسم الطفل ومستواه (تمهيدي) وتقدّمه.',
 2:'الخطوة الأولى: بيسمع الحرف والكلمة (pre-let-0.mp3) ويقدر يدوس «اسمع تاني».',
 3:'الخطوة التانية: بينطق الحرف في المايك. فيه «قلتها ✓» ومسار «المايك مش مسموح — بنكمّل عادي».',
 4:'الخطوة التالتة: بيكتب الحرف بإيده على اللوح (تتبّع).',
 5:'الخطوة الرابعة: ألعاب (لعبة 1 من 2 · لعبة 2 من 2) — دلوقتي خرجت من الدرس في v629.',
 6:'البطاقة الفاصلة #/bridge: «درس حرف أ خلص — جاهز لاختباره؟ 3 أسئلة» + «ابدأ الاختبار».',
 7:'الاختبار — سؤال 1 من 3: «فين حرف «أ»؟» بيسمع السؤال (question-a23ec29c08.mp3) ويختار.',
 8:'إجابة مش صح: رسالة لطيفة «قربت، جرّب تاني» والسؤال بيفضل مفتوح.',
 9:'سؤال 2 من 3: «إيه اسم الحرف ده: «أ»؟» — اختيارات: أَلِف · بَاء · دَال.',
 10:'سؤال 3 من 3: «الكلمة اللي تبدأ بحرف «أ» إيه؟» — اختيارات بصور: دَجَاجَة · بَطَّة · أَسَد.',
 12:'النتيجة: «تعال نجرّب تاني يا حمزة — 1 من 3» + «العب مرة تانية» / «الدرس اللي بعده» / «ارجع».',
 13:'الشاشة اللي بعد الضغط على «الدرس اللي بعده».'
};
function audioVerdict(delta){
  const core=delta.filter(a=>!/^ui-/.test(a.src));
  const playing=core.filter(a=>a.state==='playing');
  const blocked=delta.filter(a=>a.state==='blocked');
  const aborts=blocked.filter(a=>/Abort/.test(a.err||''));
  let s='';
  if(playing.length) s='صوت شغال: '+[...new Set(playing.map(a=>a.src))].join(' · ');
  else s='مفيش صوت في الشاشة دي';
  if(aborts.length) s+=' — ومحاولة تشغيل اتلغت (AbortError) لـ '+[...new Set(aborts.map(a=>a.src))].join(' · ');
  const other=blocked.filter(a=>!/Abort/.test(a.err||''));
  if(other.length) s+=' — محاولة اتمنعت: '+other.map(a=>a.src+' ('+(a.err||'')+')').join(' · ');
  return s;
}
const esc=t=>String(t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
let cards='', on=0, off=0, rows=[];
for(const s of [...keep1,...keep2]){
  const av=audioVerdict(s.delta);
  const has=/صوت شغال/.test(av); has?on++:off++;
  rows.push({idx:s.idx,title:s.title,audio:av,has});
  cards += `<section class="card"><div class="num">شاشة ${s.idx}</div>
  <h2>${esc(s.title)}</h2>
  <img loading="lazy" src="tour/pre-alef/${String(s.idx).padStart(2,'0')}.png" alt="شاشة ${s.idx}">
  <div class="row"><b>العدّاد</b><span>${esc(s.counter||'—')}</span></div>
  <div class="row"><b>العنوان جوّه الشاشة</b><span>${esc(s.stepH||'—')}</span></div>
  <div class="row"><b>مكتوب إيه</b><span>${esc(s.text||'—')}</span></div>
  <div class="row"><b>الطفل بيعمل إيه</b><span>${esc(notes[s.idx]||'—')}</span></div>
  <div class="row"><b>الأزرار</b><span>${esc((s.btns||[]).join(' · ')||'—')}</span></div>
  <div class="row"><b>الصوت</b><span>${esc(av)}</span></div></section>`;
}
const html=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>جولة حرف «أ» — التمهيدي · hamza-v627</title>
<style>
body{margin:0;background:#FFF8EC;color:#3B2B18;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;line-height:1.6}
header{padding:16px 14px;background:#0F8B8D;color:#fff}
header h1{margin:0;font-size:20px}header p{margin:6px 0 0;font-size:13px;opacity:.95}
.wrap{padding:12px;max-width:560px;margin:0 auto}
.card{background:#fff;border:1px solid #EADFCB;border-radius:14px;padding:12px;margin:0 0 14px;box-shadow:0 1px 3px rgba(0,0,0,.05)}
.num{display:inline-block;background:#FFC53D;color:#3B2B18;font-weight:700;font-size:12px;border-radius:999px;padding:2px 10px}
.card h2{font-size:16px;margin:8px 0}
.card img{width:100%;border-radius:10px;border:1px solid #EFE6D6;display:block}
.row{display:flex;gap:8px;font-size:13px;padding:5px 0;border-top:1px dashed #F0E7D8;margin-top:6px}
.row b{flex:0 0 118px;color:#0F8B8D;font-weight:700}
.row span{flex:1}
.sum{background:#0F8B8D;color:#fff;border-radius:14px;padding:12px;font-size:14px}
.sum b{color:#FFE39B}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}
td,th{border-bottom:1px solid #EFE6D6;padding:6px;text-align:right}
</style>
<header><h1>جولة حرف «أ» — التمهيدي</h1>
<p>مقيس على نسخة hamza-v627 على السيرفر · متصفح بمقاس 390×844 · من غير أي تعديل في المحتوى</p></header>
<div class="wrap">
<div class="sum">إجمالي الشاشات: <b>${rows.length}</b> · فيها صوت شغال فعلًا: <b>${on}</b> · من غير صوت: <b>${off}</b></div>
${cards}
<div class="sum" style="margin-top:10px">الملخص
<table><tr><th>#</th><th>الشاشة</th><th>صوت</th></tr>
${rows.map(r=>`<tr><td>${r.idx}</td><td>${esc(r.title)}</td><td>${r.has?'شغال':'لأ'}</td></tr>`).join('')}
</table></div>
</div></html>`;
fs.writeFileSync('tour-pre-alef.html',html);
console.log('CARDS '+rows.length+' ON '+on+' OFF '+off);
