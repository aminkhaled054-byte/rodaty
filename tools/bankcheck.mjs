/* فحص آلي لبنوك الأسئلة: الإجابة الصح لازم تكون موجودة في الاختيارات، ومفيش اختيارين متطابقين.
   شغّله قبل أي نشر: node tools/bankcheck.mjs  (كود خروج 1 لو فيه سؤال مكسور) */
import fs from 'fs';
global.window = {};
eval(fs.readFileSync(new URL('../test-banks.js', import.meta.url), 'utf8'));
const B = global.window.TEST_BANKS || {};
let total = 0, broken = [];
function norm(s) { return String(s == null ? '' : s).replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/\s+/g, ' ').trim(); }
/* مفتاح الخيار: من غير تشكيل، الهمزات موحّدة، و«ال» مشالة — عشان «الف» و«ألف» واحد */
function optKey(s) { return norm(s).replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/^ال/, '').replace(/\s+/g, ''); }
for (const book of Object.keys(B)) {
  const sec = B[book] || {};
  for (const key of Object.keys(sec)) {
    const node = sec[key];
    const qs = Array.isArray(node) ? node : (node && Array.isArray(node.questions) ? node.questions : (node && Array.isArray(node.qs) ? node.qs : []));
    qs.forEach((q, i) => {
      total++;
      const opts = q.options || [];
      const ans = q.answer;
      if (!opts.length || ans == null) return;
      const dup = new Set(opts.map(optKey)).size !== opts.length;
      if (Array.isArray(ans)) { if (dup) broken.push({ book, key, i, why: 'اختيارين متطابقين', prompt: q.prompt }); return; }
      const hit = opts.some(o => norm(o) === norm(ans) || String(o).includes(String(ans)) || String(ans).includes(String(o)));
      if (!hit) broken.push({ book, key, i, why: 'الإجابة مش في الاختيارات', prompt: q.prompt, answer: ans, options: opts });
      else if (dup) broken.push({ book, key, i, why: 'اختيارين متطابقين', prompt: q.prompt, options: opts });
    });
  }
}
console.log(JSON.stringify({ total, brokenCount: broken.length, broken: broken.slice(0, 12) }, null, 1));
process.exit(broken.length ? 1 : 0);
