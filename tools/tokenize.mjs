/* بيبني طبقة ألوان واحدة (palette.css) من الألوان الأكتر تكرارًا، ويستبدل نفس
   القيم بـvar() — استبدال بالقيمة نفسها، فمفيش أي تغيير بصري.
   الاستخدام: node tools/tokenize.mjs [--top N] [--write] */
import fs from 'fs';
import path from 'path';
const root = process.cwd();
const topN = (() => { const i = process.argv.indexOf('--top'); return i > 0 ? +process.argv[i + 1] : 40; })();
const write = process.argv.includes('--write');
const files = fs.readdirSync(root).filter(f => f.endsWith('.css') && f !== 'palette.css' && f !== 'tokens.css');
const hexRe = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
const norm = m => { const h = m.slice(1).toLowerCase(); return '#' + (h.length === 3 ? h.split('').map(c => c + c).join('') : h); };
const count = {};
for (const f of files) {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  let m; while ((m = hexRe.exec(s))) { const k = norm(m[0]); count[k] = (count[k] || 0) + 1; }
}
const sorted = Object.entries(count).sort((a, b) => b[1] - a[1]);
const top = sorted.slice(0, topN);
const distinctBefore = sorted.length;
const occBefore = sorted.reduce((a, b) => a + b[1], 0);
if (!write) {
  console.log('distinct', distinctBefore, 'occurrences', occBefore);
  console.log('top', topN, 'cover', top.reduce((a, b) => a + b[1], 0), 'occurrences');
  console.log(top.map(([k, v]) => k + '×' + v).join(' '));
  process.exit(0);
}
/* ١) palette.css: متغيرات بقيمة اللون نفسها */
const lines = top.map(([k]) => `  --c-${k.slice(1)}: ${k};`);
const css = '/* عالم حمزة — طبقة الألوان (مولّدة بـtools/tokenize.mjs — القيمة هي الاسم) */\n:root{\n' + lines.join('\n') + '\n}\n';
fs.writeFileSync(path.join(root, 'palette.css'), css);
/* ٢) الاستبدال بالقيمة */
const map = new Map(top.map(([k]) => [k, `var(--c-${k.slice(1)})`]));
let changed = 0;
for (const f of files) {
  const p = path.join(root, f);
  const src = fs.readFileSync(p, 'utf8');
  const out = src.replace(hexRe, m => { const k = norm(m); const v = map.get(k); if (!v) return m; changed++; return v; });
  if (out !== src) fs.writeFileSync(p, out);
}
const after = {};
for (const f of files) {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  let m; while ((m = hexRe.exec(s))) { const k = norm(m[0]); after[k] = (after[k] || 0) + 1; }
}
const distinctAfter = Object.keys(after).length;
console.log('replaced', changed, 'occurrences');
console.log('distinct hex before', distinctBefore, '→ after', distinctAfter);
console.log('occurrences before', occBefore, '→ after', Object.values(after).reduce((a, b) => a + b, 0));
