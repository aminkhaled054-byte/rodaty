/* فحص آلي لصور الاختيارات.
   القاعدة: ممنوع أي صورة مكتوبة SVG جوّه البيانات — لازم تكون إيموجي أو <img src="..."> لملف حقيقي.
   الخمسة اللي تحت استثناء مؤقت (مفيش لهم صورة حقيقية لسه) — بيطبعوا WARN ومش بيفشلوا الفحص.
   التشغيل: node tools/check-option-images.mjs   (كود الخروج 1 لو فيه SVG جديد) */
import { readFileSync } from 'node:fs';

/* استثناءات مؤقتة: كلمات محتاجة صورة حقيقية (دخلت قائمة الصور المطلوبة) */
const KNOWN = [
  'jam',        // TODO: real image
  'xylophone',  // TODO: real image
  'yo-yo',      // TODO: real image
  'ظِلّ',        // TODO: real image
  'صمغ',        // TODO: real image
];

const raw = readFileSync(new URL('../test-banks.js', import.meta.url), 'utf8');
const pics = readFileSync(new URL('../word-pics.js', import.meta.url), 'utf8');
const banks = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));

const bad = [], warn = [];
let checked = 0;

for (const [bk, v] of Object.entries(banks)) {
  for (const L of v.lessons || []) {
    for (const q of L.questions || []) {
      (q.option_images || []).forEach((x, i) => {
        if (typeof x !== 'string') return;
        checked++;
        if (!x.includes('<svg')) return;
        const rec = { q: q.id, option: q.options?.[i] };
        (KNOWN.includes(rec.option) ? warn : bad).push(rec);
      });
    }
  }
}

/* القاعدة: لو الإجابة الصح بلا صورة، ممنوع أي اختيار تاني في نفس السؤال يكون مصوّر */
const blind = [];
for (const [bk, v] of Object.entries(banks)) {
  for (const L of v.lessons || []) {
    for (const q of L.questions || []) {
      if (q.type !== 'choice') continue;
      const imgs = q.option_images || [];
      if (!imgs.some((x) => String(x || '').trim())) continue;
      let ai = q.answer_index;
      if (ai == null) ai = (q.options || []).indexOf(q.answer);
      if (ai == null || ai < 0) continue;
      if (!String(imgs[ai] || '').trim()) blind.push({ q: q.id, answer: q.answer });
    }
  }
}
if (blind.length) {
  console.error('FAIL: ' + blind.length + ' سؤال الإجابة الصح فيه بلا صورة والباقي مصوّر (تلميح بالاستبعاد):');
  for (const b of blind.slice(0, 20)) console.error(' - ' + b.q + ' | ' + b.answer);
  process.exit(1);
}

/* قاموس الصور word-pics.js كمان */
const svgPics = [...pics.matchAll(/'([^']{1,40})':\s*'\s*<svg/g)].map((m) => m[1]);
for (const key of svgPics) (KNOWN.includes(key) ? warn : bad).push({ q: 'word-pics', option: key });

for (const w of warn) console.warn('WARN: SVG مؤقت (مستثنى) — ' + w.q + ' | ' + w.option);
if (bad.length) {
  console.error('FAIL: ' + bad.length + ' صورة SVG جديدة جوّه البيانات:');
  for (const b of bad.slice(0, 20)) console.error(' - ' + b.q + ' | ' + b.option);
  process.exit(1);
}
console.log('OK: ' + checked + ' صورة اختيار + قاموس word-pics — مفيش SVG جديد (استثناءات مؤقتة: ' + warn.length + ') ومفيش سؤال «صح بلا صورة»');
