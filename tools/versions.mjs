/* بيحط ?v=<هاش المحتوى> لكل ملف JS/CSS في index.html، ولكل خط في ملفات CSS.
   الرقم بيتولد من البناء، مش بإيد حد. */
import fs from 'node:fs';
import { execSync } from 'node:child_process';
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
/* كل صفحات HTML في الجذر — مش قايمة ثابتة. صفحات الألعاب (game-*.html)
   كانت بأرقام قديمة (٦٣ رقم) لأنها مش في القايمة. */
const PAGES = ['manager.html', 'admin.html', 'landing.html', 'signup.html']
  .concat(fs.readdirSync(root).filter(f => f.endsWith('.html')));
for (const page of Array.from(new Set(PAGES))) {
  const pp = path.join(root, page);
  if (!fs.existsSync(pp)) continue;
  let h2 = fs.readFileSync(pp, 'utf8');
  let n2 = 0;
  h2 = h2.replace(/(src|href)="([^"?]+\.(?:js|css|png|webp|svg|ico))(?:\?v=[^"]*)?"/g, (m, attr, file) => {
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

/* ٣) رقم النسخة: مصدر واحد هو CACHE في sw.js — منه بنولّد version.json
   (اللي التطبيق بيقارن بيه) وapp-ver.js (اللي بيطبع APP_VER في الكونسول). */
try {
  const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const m = /CACHE\s*=\s*'([^']+)'/.exec(swSrc) || /CACHE\s*=\s*"([^"]+)"/.exec(swSrc);
  const ver = m ? m[1] : null;
  if (!ver) { console.error('FAIL: مفيش CACHE في sw.js — مفيش رقم نسخة'); process.exit(1); }
  /* توكن <meta name="app-ver"> لازم يبقى نفس الرقم — كان مكتوب بإيد وفضل v432 */
  let hmeta = fs.readFileSync(idxPath, 'utf8');
  if (!/<meta\s+name="app-ver"[^>]*>/i.test(hmeta)) { console.error('FAIL: مفيش <meta name="app-ver"> في index.html'); process.exit(1); }
  hmeta = hmeta.replace(/(<meta\s+name="app-ver"\s+content=")[^"]*(")/i, '$1' + ver + '$2');
  fs.writeFileSync(idxPath, hmeta);
  if (ver) {
    /* version.json: مراقبة النشر — لازم يبقى فيه النسخة والكوميت ووقت البناء.
       commit = آخر كوميت قبل كوميت الرفع (الكوميت اللي فيه الملف ده مستحيل يحتوي على sha بتاعه). */
    let _sha = '';
    try {
      _sha = execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8' }).trim();
    } catch (eSha) { _sha = ''; }
    const _builtAt = new Date().toISOString();
    fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify({
      version: ver,
      ver: ver,                 /* التوافق القديم: التطبيق بيقارن ver */
      commit: _sha,
      commit_note: 'commit = آخر كوميت قبل كوميت الرفع',
      built_at: _builtAt,
      built: _builtAt
    }, null, 2) + '\n');
    fs.writeFileSync(path.join(root, 'app-ver.js'),
      "/* مولّد من tools/versions.mjs — ممنوع يتعدّل بإيد */\nwindow.APP_VER = '" + ver + "';\n" +
      "try { console.log('APP_VER', window.APP_VER); } catch (e) {}\n");
    /* تحقق نهائي: CACHE = version.json = meta = app-ver.js */
    const _vj = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8'));
    const _html = fs.readFileSync(idxPath, 'utf8');
    const _mm = /<meta\s+name="app-ver"\s+content="([^"]*)"/i.exec(_html);
    const _av = fs.readFileSync(path.join(root, 'app-ver.js'), 'utf8');
    const _am = /APP_VER\s*=\s*'([^']+)'/.exec(_av);
    const bad = [];
    if (_vj.ver !== ver) bad.push('version.json=' + _vj.ver);
    if (!_mm || _mm[1] !== ver) bad.push('meta=' + (_mm ? _mm[1] : 'none'));
    if (!_am || _am[1] !== ver) bad.push('app-ver.js=' + (_am ? _am[1] : 'none'));
    if (bad.length) { console.error('FAIL: رقم النسخة مش متطابق — CACHE=' + ver + ' · ' + bad.join(' · ')); process.exit(1); }
    console.log('version', ver, '(CACHE = version.json = meta = app-ver.js)');
  }
} catch (e) { console.log('version skip', e.message); }
