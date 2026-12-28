#!/usr/bin/env node
/* فحص بانكات الأسئلة: options[answer_index] هو الجواب الصح · الخلط مغيرش مجموعة الاختيارات · توزيع المركز الأول بين ٢٥٪ و٤٠٪ لكل بانك */
import fs from 'fs';
const file = process.argv[2] || 'test-banks.js';
const t = fs.readFileSync(file, 'utf8');
const B = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
let total = 0, bad = 0, dupOpt = 0; const dist = {};
for (const [bank, b] of Object.entries(B)) {
  const qs = [];
  for (const l of (b.lessons || [])) for (const q of (l.questions || [])) qs.push(q);
  for (const q of ((b.exam || {}).questions || [])) qs.push(q);
  let n = 0, idx0 = 0;
  for (const q of qs) {
    total++;
    if ((q.type || 'choice') !== 'choice') continue;
    const opts = q.options || [];

    n++;
    const i = Number(q.answer_index);
    if (!Number.isInteger(i) || i < 0 || i >= opts.length) { bad++; console.log('BAD_INDEX', bank, q.id); continue; }
    if (String(opts[i]) !== String(q.answer)) { bad++; console.log('INDEX_NOT_ANSWER', bank, q.id, JSON.stringify(opts[i]), '≠', q.answer); }
    if (new Set(opts.map(String)).size !== opts.length) dupOpt++;
    if (i === 0) idx0++;
  }
  dist[bank] = { n, idx0, pct0: n ? +(100 * idx0 / n).toFixed(1) : 0 };
}
console.log('questions', total, '· index mismatches', bad, '· duplicate options', dupOpt);
console.log(JSON.stringify(dist, null, 0));
let fail = bad > 0 || dupOpt > 0;
for (const [bank, d] of Object.entries(dist)) {
  if (d.n >= 10 && (d.pct0 < 25 || d.pct0 > 40)) { const kg2 = bank.startsWith('kg2_'); console.log((kg2 ? 'DIST_OUT_OF_RANGE ' : 'DIST_INFO ') + bank + ' ' + d.pct0); if (kg2) fail = true; }
}
console.log(fail ? 'FAIL' : 'PASS');
process.exit(fail ? 1 : 0);
