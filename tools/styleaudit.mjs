import fs from 'fs';
import path from 'path';
const root = process.cwd();
const css = fs.readdirSync(root).filter(f => f.endsWith('.css'));
const hexRe = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;
const fsRe = /font-size\s*:\s*([^;{}]+)/g;
const hexCount = {}, fsCount = {};
let hexTotal = 0, fsTotal = 0;
const perFile = {};
for (const f of css) {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  let m;
  while ((m = hexRe.exec(s))) {
    const h = m[1].toLowerCase();
    const key = h.length === 3 ? '#' + h.split('').map(c => c + c).join('') : '#' + h;
    hexCount[key] = (hexCount[key] || 0) + 1; hexTotal++;
    perFile[f] = (perFile[f] || 0) + 1;
  }
  while ((m = fsRe.exec(s))) {
    const v = m[1].trim();
    fsCount[v] = (fsCount[v] || 0) + 1; fsTotal++;
  }
}
const top = Object.entries(hexCount).sort((a, b) => b[1] - a[1]);
const topFs = Object.entries(fsCount).sort((a, b) => b[1] - a[1]);
console.log('CSS files', css.length);
console.log('hex occurrences', hexTotal, '· distinct', top.length);
console.log('top colors:', top.slice(0, 15).map(([k, v]) => k + '×' + v).join(' '));
console.log('distinct font-size', topFs.length, '· occurrences', fsTotal);
console.log('font sizes:', topFs.map(([k, v]) => k + '×' + v).join(' · '));
console.log('worst files:', Object.entries(perFile).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + '=' + v).join(' '));
