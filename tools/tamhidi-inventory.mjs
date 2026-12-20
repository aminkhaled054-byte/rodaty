/* جرد التمهيدي: لكل درس — الـid، الحالة، الحروف، التشكيل، الصوت، الناقص.
   الاستخدام: node tools/tamhidi-inventory.mjs [--json] */
import fs from 'fs';
import crypto from 'crypto';
import vm from 'vm';
const root = process.cwd();
const src = fs.readFileSync('pre.js', 'utf8');
const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(src, ctx);
const W = ctx.window;
const index = JSON.parse(fs.readFileSync('assets/sounds/index.json', 'utf8'));
const have = new Set(index);
const sha = t => crypto.createHash('sha1').update(String(t).trim()).digest('hex').slice(0, 10);
const DIAC = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/;
const hasTashkeel = s => DIAC.test(String(s || ''));
const arabic = s => /[\u0621-\u064A]/.test(String(s || ''));
const stripTash = s => String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '');
const lessons = [
  ['pre-letters', 'حروفي الأولى', W.PRE_LESSONS_LETTERS || []],
  ['pre-numbers', 'أرقامي', W.PRE_LESSONS_NUMS || []],
  ['pre-colors', 'ألوان وأشكال', W.PRE_LESSONS_COLORS || []],
  ['pre-skills', 'مهارات يدي', W.PRE_LESSONS_SKILLS || []],
  ['pre-quran', 'سور قصار', W.PRE_LESSONS_SURAHS || []]
];
const rows = [];
for (const [book, bookName, arr] of lessons) {
  for (const L of arr) {
    const strings = [];
    (L.blocks || []).forEach(b => {
      if (b.x && typeof b.x === 'string') strings.push(b.x);
      if (Array.isArray(b.x)) b.x.forEach(x => typeof x === 'string' && strings.push(x));
      if (b.items) b.items.forEach(it => { if (typeof it === 'string') strings.push(it); else if (it && it.x) strings.push(it.x); if (it && it.l) (Array.isArray(it.l) ? it.l : [it.l]).forEach(z => strings.push(z)); });
      if (b.title) strings.push(b.title);
    });
    const g = L.game || {};
    const word = (g.build && g.build.word) || '';
    const arabicStrings = strings.filter(arabic);
    const noTash = arabicStrings.filter(s => !hasTashkeel(s));
    const wordId = word ? 'word-' + sha(word) : null;
    const audioOk = wordId ? have.has(wordId) : false;
    const letImg = L.letter ? 'assets/letters/let-' + ({ 'أ': 'alef', 'ب': 'baa', 'ت': 'taa', 'ث': 'thaa', 'ج': 'jeem', 'ح': 'haa', 'خ': 'khaa', 'د': 'dal', 'ذ': 'dhal', 'ر': 'raa', 'ز': 'zay', 'س': 'seen', 'ش': 'sheen', 'ص': 'saad', 'ض': 'daad', 'ط': 'taa2', 'ظ': 'zaa', 'ع': 'ain', 'غ': 'ghain', 'ف': 'faa', 'ق': 'qaf', 'ك': 'kaf', 'ل': 'lam', 'م': 'meem', 'ن': 'noon', 'ه': 'haa2', 'و': 'waw', 'ي': 'yaa' }[L.letter] || 'x') + '-1200.webp' : null;
    rows.push({
      book, bookName, id: L.id, kind: L.kind, title: L.title,
      letter: L.letter || '', word,
      blocks: (L.blocks || []).length, game: Object.keys(g).join('+'),
      arabicNodes: arabicStrings.length, noTashkeel: noTash.length,
      noTashSample: noTash.slice(0, 2).map(s => s.slice(0, 26)),
      wordAudio: audioOk ? 'موجود' : (word ? 'ناقص' : '—'),
      letImg: letImg ? (fs.existsSync(letImg) ? 'موجود' : 'ناقص') : '—',
      surah: L.surah || null
    });
  }
}
if (process.argv.includes('--json')) { console.log(JSON.stringify(rows, null, 1)); process.exit(0); }
const byBook = {};
rows.forEach(r => { byBook[r.book] = byBook[r.book] || []; byBook[r.book].push(r); });
console.log('book | id | kind | عنوان | حروف | عقد عربي | بدون تشكيل | صوت الكلمة | صورة الحرف');
for (const b of Object.keys(byBook)) for (const r of byBook[b])
  console.log([r.book, r.id, r.kind || '-', r.title, r.letter || '-', r.arabicNodes, r.noTashkeel, r.wordAudio, r.letImg].join(' | '));
console.log('\nإجمالي الدروس:', rows.length, '| دروس فيها نص بدون تشكيل:', rows.filter(r => r.noTashkeel > 0).length, '| دروس صوت كلمتها ناقص:', rows.filter(r => r.wordAudio === 'ناقص').length);
