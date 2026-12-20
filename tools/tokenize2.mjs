/* خطوة ٢ في بند ٩: بتلم كل ألوان الـCSS في ملف واحد (palette.css) وتدمج
   الألوان المتقاربة (أقصى فرق ٨ من ٢٥٥ في أي قناة) في توكن واحد.
   الاسم هو قيمة اللون الأصلي الأكتر استخدامًا. الاستخدام: node tools/tokenize2.mjs [--thr N] [--write] */
import fs from 'fs';
import path from 'path';
const root = process.cwd();
const ai = process.argv.indexOf('--thr');
const THR = ai > 0 ? +process.argv[ai + 1] : 8;
const write = process.argv.includes('--write');
const files = fs.readdirSync(root).filter(f => f.endsWith('.css') && f !== 'palette.css' && f !== 'tokens.css');
const hexRe = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
const varRe = /var\(--c-([0-9a-fA-F]{6})\)/g;
const norm = m => { const h = m.slice(1).toLowerCase(); return '#' + (h.length === 3 ? h.split('').map(c => c + c).join('') : h); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const src = new Map();
for (const f of files) {
  let s = fs.readFileSync(path.join(root, f), 'utf8');
  s = s.replace(varRe, (_, h) => '#' + h);   // نرجّع المتغيرات القديمة لقيمتها
  src.set(f, s);
}
const count = {};
for (const s of src.values()) { let m; while ((m = hexRe.exec(s))) { const k = norm(m[0]); count[k] = (count[k] || 0) + 1; } }
const items = Object.entries(count).sort((a, b) => b[1] - a[1]);
const distinctBefore = items.length, occBefore = items.reduce((a, b) => a + b[1], 0);
const reps = [], assign = new Map(), maxD = { d: 0 };
for (const [h] of items) {
  const r = rgb(h); let best = null, bd = 999;
  for (const rep of reps) { const q = rgb(rep); const d = Math.max(...[0, 1, 2].map(i => Math.abs(r[i] - q[i]))); if (d <= THR && d < bd) { bd = d; best = rep; } }
  if (best) { assign.set(h, best); if (bd > maxD.d) maxD.d = bd; } else { reps.push(h); assign.set(h, h); }
}
if (!write) {
  console.log('distinct', distinctBefore, 'occ', occBefore, '→ tokens', reps.length, 'maxDelta', maxD.d);
  process.exit(0);
}
const used = new Set(assign.values());
const body = [...used].sort().map(h => `  --c-${h.slice(1)}: ${h};`).join('\n');
fs.writeFileSync(path.join(root, 'palette.css'),
  `/* عالم حمزة — طبقة الألوان الوحيدة (مولّدة بـtools/tokenize2.mjs)\n   كل لون في التطبيق بيتعرّف هنا مرة واحدة، وباقي الملفات بتستخدم var().\n   الألوان المتقاربة (أقصى فرق ${THR}/255 في القناة) اتدمجت على الأكتر استخدامًا. */\n:root{\n${body}\n}\n`);
let changed = 0;
for (const [f, s] of src) {
  const out = s.replace(hexRe, m => { const h = norm(m); const rep = assign.get(h); changed++; return `var(--c-${rep.slice(1)})`; });
  if (out !== fs.readFileSync(path.join(root, f), 'utf8')) fs.writeFileSync(path.join(root, f), out);
}
let after = 0; const afterSet = new Set();
for (const f of files) { const s = fs.readFileSync(path.join(root, f), 'utf8'); let m; while ((m = hexRe.exec(s))) { after++; afterSet.add(norm(m[0])); } }
console.log('replaced', changed, 'occurrences · distinct', distinctBefore, '→', afterSet.size, '· tokens', used.size, '· maxDelta', maxD.d, '· hex remaining', after);
