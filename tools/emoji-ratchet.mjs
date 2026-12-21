/* ratchet الرموز: يعدّ الأسئلة اللي فيها نفس الإيموجي على أكتر من خيار (عيب)
   ويقارن بالخط الأساسي. مسموح ينزل، ممنوع يزيد. */
import fs from 'fs';
const src = fs.readFileSync('test-banks.js', 'utf8');
const j = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
const BASE = 'tools/emoji-baseline.json';
let bad = 0, total = 0;
const scan = (q) => {
  total++;
  const opts = q.options || [];
  for (const k of Object.keys(q)) {
    if (!k.startsWith('option_ima')) continue;
    const arr = q[k];
    if (!Array.isArray(arr)) continue;
    const seen = {};
    arr.forEach((e, i) => { if (i < opts.length && e) { seen[e] = (seen[e] || 0) + 1; } });
    for (const e of Object.keys(seen)) if (seen[e] > 1) { bad++; return; }
  }
};
for (const sub of Object.keys(j)) {
  const b = j[sub] || {};
  (b.lessons || []).forEach(L => (L.questions || []).forEach(scan));
  ((b.exam || {}).questions || []).forEach(scan);
}
let base = null;
try { base = JSON.parse(fs.readFileSync(BASE, 'utf8')).dupEmojiQuestions; } catch (e) {}
if (base == null) { fs.writeFileSync(BASE, JSON.stringify({ dupEmojiQuestions: bad, setAt: new Date().toISOString() }, null, 1)); console.log(`EMOJI-RATCHET questions=${total} dup_emoji=${bad} baseline=created`); process.exit(0); }
console.log(`EMOJI-RATCHET questions=${total} dup_emoji=${bad} baseline=${base}`);
if (bad > base) { console.error('FAIL الرموز زادت عن الخط الأساسي'); process.exit(1); }
if (bad < base) { fs.writeFileSync(BASE, JSON.stringify({ dupEmojiQuestions: bad, setAt: new Date().toISOString() }, null, 1)); console.log('baseline lowered to ' + bad); }
