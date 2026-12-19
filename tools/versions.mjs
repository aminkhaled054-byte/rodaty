/* بيحط ?v=<هاش المحتوى> لكل ملف JS/CSS في index.html، ولكل خط في ملفات CSS.
   الرقم بيتولد من البناء، مش بإيد حد. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const idxPath = path.join(root, 'index.html');

function hash(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return null;
  return crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

/* ١) الأصول في index.html */
let html = fs.readFileSync(idxPath, 'utf8');
let changed = 0;
html = html.replace(/(src|href)="([^"?]+\.(?:js|css|woff2))(\?v=[^"]*)?"/g, (m, attr, file, _old) => {
  if (/^https?:/.test(file)) return m;
  const h = hash(file);
  if (!h) return m;
  changed++;
  return `${attr}="${file}?v=${h}"`;
});
fs.writeFileSync(idxPath, html);
console.log('versioned', changed, 'assets in index.html');

/* ١ب) نفس الحاجة لـmanager.html وadmin.html وlanding.html وsignup.html —
   قبل كده كانت الأرقام بإيد حد، فملف اتغيّر ماكانش بيوصل للجهاز. */
for (const page of ['manager.html', 'admin.html', 'landing.html', 'signup.html']) {
  const pp = path.join(root, page);
  if (!fs.existsSync(pp)) continue;
  let h2 = fs.readFileSync(pp, 'utf8');
  let n2 = 0;
  h2 = h2.replace(/(src|href)="([^"?]+\.(?:js|css))(?:\?v=[^"]*)?"/g, (m, attr, file) => {
    if (/^https?:/.test(file)) return m;
    const h = hash(file);
    if (!h) return m;
    n2++;
    return `${attr}="${file}?v=${h}"`;
  });
  if (n2) { fs.writeFileSync(pp, h2); console.log('versioned', n2, 'assets in ' + page); }
}

/* ٢) الخطوط داخل ملفات CSS */
let cssCount = 0;
for (const f of fs.readdirSync(root)) {
  if (!f.endsWith('.css')) continue;
  const p = path.join(root, f);
  const src = fs.readFileSync(p, 'utf8');
  const out = src.replace(/url\((['"]?)(assets\/fonts\/[^'")?]+\.woff2)\1\)/g, (m, q, file) => {
    const h = hash(file);
    if (!h) return m;
    cssCount++;
    return `url(${q}${file}?v=${h}${q})`;
  });
  if (out !== src) fs.writeFileSync(p, out);
}
console.log('versioned', cssCount, 'font urls in css');
