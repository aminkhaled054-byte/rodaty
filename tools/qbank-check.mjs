/* فحص بنك الأسئلة: أي سؤال إجابته أكتر من خيار واحد = فشل البناء.
   شغّله: node tools/qbank-check.mjs  (exit 1 لو فيه مشكلة) */
import fs from 'fs';
const src = fs.readFileSync('test-banks.js', 'utf8');
const j = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
const strip = t => String(t || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '');
const base = c => strip(c).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const bad = []; let total = 0;
const check = (q, where) => {
  total++;
  const p = String(q.prompt || '');
  const opts = q.options || [];
  const m = /(فيها|تبدأ ب)حرف\s*[«"]?([^»"]+)[»"]?/.exec(p);
  if (!m || !opts.length) return;
  const L = strip(m[2]).trim().slice(0, 1);
  const f = m[1] === 'فيها' ? (o => base(o).includes(base(L))) : (o => base(o).startsWith(base(L)));
  const hits = opts.filter(f);
  if (hits.length > 1) bad.push({ where, prompt: p, opts, hits });
};
for (const sub of Object.keys(j)) {
  const b = j[sub] || {};
  (b.lessons || []).forEach((Ls, li) => (Ls.questions || []).forEach((q, qi) => check(q, `${sub}/L${li}/${qi}`)));
  ((b.exam || {}).questions || []).forEach((q, qi) => check(q, `${sub}/EXAM/${qi}`));
}
console.log(`QBANK questions=${total} multi_answer=${bad.length}`);
for (const x of bad.slice(0, 20)) console.log('FAIL ' + x.where + ' · ' + x.prompt + ' · ' + JSON.stringify(x.opts));
process.exit(bad.length ? 1 : 0);
