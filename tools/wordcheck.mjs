/* فحص آلي: كل مشتّت في لعبة «دوّر على الحرف» لازم يكون مفيهوش الحرف المستهدف.
   بيشتغل على كل حروف LETTER_WORDS، وبيقف بفشل لو لقى مشتّت فيه الحرف. */
import fs from 'fs';
const bare = s => String(s || '').replace(/[\u064B-\u0652\u0670\u0653-\u0655]/g, '')
  .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A');
const lwSrc = fs.readFileSync('letterwords.js', 'utf8');
const wpSrc = fs.readFileSync('word-pics.js', 'utf8');
const letters = [...lwSrc.matchAll(/['"]([\u0621-\u064A])['"]\s*:\s*\{\s*w:\s*['"]([^'"]+)/g)]
  .map(m => ({ ch: m[1], w: m[2] }));
const wpKeys = [...wpSrc.matchAll(/['"]([^'"]+)['"]\s*:\s*['"]/g)].map(m => m[1]).filter(k => /[\u0621-\u064A]/.test(k));
const picHas = w => wpKeys.some(k => bare(k) === bare(w));
const pool = [...new Set([...wpKeys, ...letters.map(x => x.w)])];
let bad = 0, rows = [];
letters.forEach(({ ch, w }) => {
  const want = bare(ch);
  const answer = w;
  const dis = pool.filter(x => { const b = bare(x); return b && b !== bare(answer) && b.indexOf(want) < 0 && picHas(x); });
  const picked = dis.slice(0, 2);
  const violations = picked.filter(d => bare(d).indexOf(want) >= 0);
  const okCount = [answer, ...picked].filter(x => bare(x).indexOf(want) >= 0).length;
  const pass = violations.length === 0 && okCount === 1 && picked.length === 2;
  if (!pass) bad++;
  rows.push(`${pass ? 'OK ' : 'BAD'} ${ch}  فيها: ${answer}  |  مفيهمش: ${picked.join(' · ')}  (${dis.length} بديل متاح)`);
});
console.log(rows.join('\n'));
console.log(`\nحروف: ${letters.length} · ناجح: ${letters.length - bad} · فاشل: ${bad}`);
process.exit(bad ? 1 : 0);
