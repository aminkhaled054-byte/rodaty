/* يلم سكربتات وستايلات index.html في ملفين — نفس الترتيب، بدون أي تحويل. */
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
const ROOT = process.cwd();
const htmlPath = path.join(ROOT, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const scriptRe = /<script defer src="([^"?]+)(?:\?[^"]*)?"><\/script>\n?/g;
const cssRe = /<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">\n?/g;

const scripts = [...html.matchAll(scriptRe)].map(m => m[1]);
const styles = [...html.matchAll(cssRe)].map(m => m[1]);
console.log('SCRIPTS', scripts.length, 'STYLES', styles.length);
if (process.argv.includes('--check')) process.exit(0);

const missing = [...scripts, ...styles].filter(f => !fs.existsSync(path.join(ROOT, f)));
if (missing.length) { console.error('MISSING', missing.slice(0, 5)); process.exit(1); }

function bundle(files, sep) {
  return files.map(f => {
    const body = fs.readFileSync(path.join(ROOT, f), 'utf8');
    return '/* ==== ' + f + ' ==== */\n' + body + '\n' + sep;
  }).join('\n');
}
const jsBody = bundle(scripts, ';');
const cssBody = bundle(styles, '');

const jsHash = crypto.createHash('sha256').update(jsBody).digest('hex').slice(0, 8);
const cssHash = crypto.createHash('sha256').update(cssBody).digest('hex').slice(0, 8);
fs.writeFileSync(path.join(ROOT, 'app.bundle.js'), jsBody);
fs.writeFileSync(path.join(ROOT, 'app.bundle.css'), cssBody);

let firstScript = true;
html = html.replace(scriptRe, (m, src) => {
  if (!firstScript) return '';
  firstScript = false;
  return '<script defer src="app.bundle.js?v=' + jsHash + '"></script>\n';
});
let firstCss = true;
html = html.replace(cssRe, (m, href) => {
  if (!firstCss) return '';
  firstCss = false;
  return '<link rel="stylesheet" href="app.bundle.css?v=' + cssHash + '">\n';
});
fs.writeFileSync(htmlPath, html);
console.log('WROTE app.bundle.js', (jsBody.length / 1024).toFixed(0) + 'KB', 'v=' + jsHash);
console.log('WROTE app.bundle.css', (cssBody.length / 1024).toFixed(0) + 'KB', 'v=' + cssHash);
