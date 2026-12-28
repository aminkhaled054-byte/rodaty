#!/usr/bin/env node
/* خلط الاختيارات وقت التوليد — ثابت (seed من id السؤال) وتوزيع متوازن لكل بانك.
   الاستخدام: node tools/shuffle-options.mjs --levels kg2 [--write] [--file test-banks.js]
   البانك هو المصدر الصح: نفس السؤال ⇒ نفس الترتيب دايمًا (هاش الـid)، وanswer_index بيتحدّث مع الخلط،
   والمراكز بتتوزع بالتساوي جوه كل بانك (كل مركز بياخد عدد متساوي من الأسئلة). */
import fs from 'fs';
import crypto from 'crypto';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const file = opt('--file', 'test-banks.js');
const write = argv.includes('--write');
const levels = opt('--levels', null) ? opt('--levels').split(',') : null;

const text = fs.readFileSync(file, 'utf8');
const head = text.slice(0, text.indexOf('{'));
const tail = (text.match(/;\s*$/) || [''])[0];
const BANKS = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));

/* نفس تنسيق الملف الأصلي بالحرف (مسافة بعد : و, خارج النصوص) */
function serialize(obj) {
  const raw = JSON.stringify(obj);
  let out = '', inStr = false, esc = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]; out += c;
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; continue; }
    if (c === ':' || c === ',') out += ' ';
  }
  return out;
}
const roundTrip = serialize(BANKS) === text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);

const h = id => crypto.createHash('sha256').update(String(id)).digest('hex');
const report = {};
let planned = 0;
for (const [bank, b] of Object.entries(BANKS)) {
  const lvl = (b.meta || {}).level;
  if (levels && !levels.includes(lvl)) continue;
  const qs = [];
  for (const l of (b.lessons || [])) for (const q of (l.questions || [])) qs.push(q);
  for (const q of ((b.exam || {}).questions || [])) qs.push(q);
  const choice = qs.filter(q => (q.type || 'choice') === 'choice' && Array.isArray(q.options) &&
    q.options.length >= 2 && Number.isInteger(q.answer_index) && q.answer_index >= 0 && q.answer_index < q.options.length &&
    String(q.options[q.answer_index]) === String(q.answer));
  const skipped = qs.filter(q => (q.type || 'choice') === 'choice').length - choice.length;
  const before0 = choice.filter(q => q.answer_index === 0).length;
  const order = choice.map(q => ({ q, key: h(q.id) })).sort((a, b2) => (a.key < b2.key ? -1 : a.key > b2.key ? 1 : 0));
  order.forEach(({ q }, pos) => {
    const opts = q.options.slice();
    const ansText = opts[q.answer_index];
    const others = opts.filter((_, i) => i !== q.answer_index);
    const target = pos % opts.length;
    const next = others.slice();
    next.splice(target, 0, ansText);
    q.options = next;
    q.answer_index = target;
    planned++;
  });
  const after0 = choice.filter(q => q.answer_index === 0).length;
  report[bank] = { n: choice.length, skipped, before0, after0, pct0: choice.length ? +(100 * after0 / choice.length).toFixed(1) : 0 };
}

const nextText = head + serialize(BANKS) + tail;
/* تحقق قبل الكتابة */
const re = JSON.parse(nextText.slice(nextText.indexOf('{'), nextText.lastIndexOf('}') + 1));
let mism = 0, total = 0;
for (const [bank, b] of Object.entries(re)) {
  if (levels && !levels.includes((b.meta || {}).level)) continue;
  const qs = [];
  for (const l of (b.lessons || [])) for (const q of (l.questions || [])) qs.push(q);
  for (const q of ((b.exam || {}).questions || [])) qs.push(q);
  for (const q of qs) {
    if ((q.type || 'choice') !== 'choice' || !Array.isArray(q.options)) continue;
    total++;
    if (String(q.options[q.answer_index]) !== String(q.answer)) mism++;
  }
}
console.log('round-trip identical:', roundTrip, '· planned', planned, '· levels', levels ? levels.join(',') : 'ALL');
console.log(JSON.stringify(report, null, 0));
console.log('verify: index≠answer', mism, '/', total);
if (write && mism === 0 && roundTrip) { fs.writeFileSync(file, nextText); console.log('written', file); }
else console.log(write ? 'NOT written' : '(dry run)');
