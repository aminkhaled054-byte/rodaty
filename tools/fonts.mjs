/* بند ٩ (خطوة ٣): مقاسات الخط كلها في typography.css — مفيش font-size: Npx في أي ملف تاني.
   القيمة بتتحوّل لمتغير بنفس القيمة (--fs-15 = 15px)، فمفيش أي تغيير بصري.
   الاستخدام: node tools/fonts.mjs [--write] */
import fs from 'fs';
import path from 'path';
const root = process.cwd();
const write = process.argv.includes('--write');
const files = fs.readdirSync(root).filter(f => f.endsWith('.css') && !['palette.css', 'typography.css', 'tokens.css'].includes(f));
const re = /font-size:\s*([0-9]+(?:\.[0-9]+)?)px/g;
const count = {};
for (const f of files) { const s = fs.readFileSync(path.join(root, f), 'utf8'); let m; while ((m = re.exec(s))) count[m[1]] = (count[m[1]] || 0) + 1; }
const vals = Object.keys(count).map(Number).sort((a, b) => a - b);
const occ = Object.values(count).reduce((a, b) => a + b, 0);
if (!write) { console.log('distinct px', vals.length, 'occurrences', occ); console.log(vals.map(v => v + '×' + count[v]).join(' ')); process.exit(0); }
const name = v => '--fs-' + String(v).replace('.', '_');
fs.writeFileSync(path.join(root, 'typography.css'),
  `/* عالم حمزة — مقاسات الخط في مكان واحد (مولّد بـtools/fonts.mjs)\n   ${vals.length} مقاس مستخدم في التطبيق. الاسم = القيمة بالـpx (النقطة بتتحول لـ_). */\n:root{\n` +
  vals.map(v => `  ${name(v)}: ${v}px;`).join('\n') + '\n}\n');
let changed = 0;
for (const f of files) {
  const p = path.join(root, f), s = fs.readFileSync(p, 'utf8');
  const out = s.replace(re, (m, v) => { changed++; return `font-size: var(${name(v)})`; });
  if (out !== s) fs.writeFileSync(p, out);
}
let left = 0; for (const f of files) { const s = fs.readFileSync(path.join(root, f), 'utf8'); left += (s.match(re) || []).length; }
console.log('tokens', vals.length, 'replaced', changed, 'px left in css', left);
