/* يبني assets/img/index.js من محتوى المجلدات: أي ملف .webp اسمه = معرّف الدرس.
   الكود بيقرا IMG_IDS قبل ما يطلب أي صورة، فأي صورة جديدة لازم تتسجّل هنا. */
import fs from 'fs';
import path from 'path';
const root = 'assets/img';
const ids = new Set();
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) { walk(p); continue; }
    if (!/\.webp$/i.test(f)) continue;
    ids.add(path.basename(f, path.extname(f)));
  }
}
walk(root);
const obj = {};
[...ids].sort().forEach(k => { obj[k] = 1; });
const body = '/* صور الدروس الموجودة فعلاً — بيتولّد من محتوى assets/img/kg1. بيتقرا قبل رسم أي صورة عشان ما نطلبش ملف مش موجود. */\n'
  + 'window.IMG_IDS=' + JSON.stringify(obj) + ';\n';
fs.writeFileSync(path.join(root, 'index.js'), body);
console.log('IMG_IDS =', ids.size);
