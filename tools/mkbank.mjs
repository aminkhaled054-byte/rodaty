/* يبني بنك كلمات اللعبة (حرف → إجابة + مشتّتين) + أسماء الصور، ويكتب:
   /downloads/wordbank.json (لوكيل الصور) و word-bank.js (للتطبيق) */
import fs from 'fs';
const bare = s => String(s || '').replace(/[\u064B-\u0652\u0670\u0653-\u0655]/g, '')
  .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A');
const KEY = {
  'اسد': 'asad', 'موز': 'mawz', 'بطة': 'batta', 'قرا': 'qaraa', 'فار': 'faar',
  'تفاح': 'tuffah', 'ثعلب': 'thalab', 'جمل': 'jamal', 'حصان': 'hisan', 'خروف': 'kharuf',
  'دجاجة': 'dajaja', 'ذئب': 'dhib', 'رمان': 'rumman', 'زرافة': 'zarafa', 'سمكة': 'samaka',
  'شمس': 'shams', 'صقر': 'saqr', 'ضفدع': 'difda', 'طاووس': 'tawus', 'ظرف': 'zarf',
  'عنب': 'inab', 'غزال': 'ghazal', 'فيل': 'fil', 'قمر': 'qamar', 'كتاب': 'kitab',
  'ليمون': 'laymun', 'نجم': 'najm', 'هلال': 'hilal', 'وردة': 'warda', 'يد': 'yad',
  'سال': 'saal'
};
const wpSrc = fs.readFileSync('word-pics.js', 'utf8');
const wpKeys = [...wpSrc.matchAll(/['"]([^'"]+)['"]\s*:\s*['"]/g)].map(m => m[1]).filter(k => /[\u0621-\u064A]/.test(k));
const lwSrc = fs.readFileSync('letterwords.js', 'utf8');
const letters = [...lwSrc.matchAll(/['"]([\u0621-\u064A])['"]\s*:\s*\{\s*w:\s*['"]([^'"]+)/g)].map(m => ({ ch: m[1], w: m[2] }));
const pool = [...wpKeys, ...letters.map(x => x.w)];
const picSet = new Set(wpKeys.map(bare));
const missingKey = [];
const keyOf = w => { const k = KEY[bare(w)]; if (!k) missingKey.push(w); return k || ''; };
const bank = [];
letters.forEach(({ ch, w }) => {
  const want = bare(ch), seen = new Set([bare(w)]), dis = [];
  for (const x of pool) {
    const b = bare(x);
    if (!b || seen.has(b) || b.indexOf(want) >= 0 || !picSet.has(b)) continue;
    seen.add(b); dis.push(x); if (dis.length === 2) break;
  }
  bank.push({ letter: ch, answer: w, distractors: dis });
});
if (missingKey.length) { console.error('كلمات من غير مفتاح لاتيني:', [...new Set(missingKey)].join(' | ')); process.exit(1); }
const fsExists = f => { try { return fs.existsSync(f); } catch (e) { return false; } };
const entry = w => {
  const f = 'assets/img/words/' + keyOf(w) + '.webp';
  const alt = 'assets/img/words/word-' + keyOf(w) + '.webp';
  return { word: w, key: keyOf(w), file: f, alt_file: alt };
};
/* صور وصلت باسم عربي word-<الحرف>.webp — بنستخدمها زي ما هي من غير تغيير اسم */
const letterFile = ch => { const f = 'assets/img/words/word-' + ch + '.webp'; return fsExists(f) ? f : null; };
/* ملفات وصلت باسم الكلمة نفسها (زي word-فأر.webp) — بتاخد الأولوية على المفتاح اللاتيني */
const FILE_OVERRIDE = { 'فار': 'assets/img/words/word-فأر.webp' };
const fileFor = w => { const o = FILE_OVERRIDE[bare(w)]; return o && fsExists(o) ? o : null; };
const json = {
  note: 'بنك كلمات لعبة «دوّر على الحرف» — لكل حرف: الكلمة الصح + مشتّتين مفيهمش الحرف خالص.',
  image_rule: {
    folder: 'assets/img/words/',
    filename: '<key>.webp  (ويُقبل أيضًا word-<key>.webp)',
    size: '512×512',
    format: 'WebP',
    background: 'كريمي فاتح زي word-asad.webp',
    style: 'نفس أسلوب رسومات التطبيق (ألوان مائية، بوش طفل بسيط لو فيه شخصية)',
    existing_examples: ['assets/img/words/asad.webp', 'assets/img/words/qaraa.webp']
  },
  letters: bank.map(b => {
    const a = entry(b.answer); const lf = letterFile(b.letter);
    if (lf) { a.file = lf; a.note = 'صورة الحرف وصلت باسم عربي'; }
    return { letter: b.letter, letter_bare: bare(b.letter), answer: a, distractors: b.distractors.map(entry) };
  })
};
fs.writeFileSync('/tmp/wordbank.json', JSON.stringify(json, null, 2));
const js = '/* مولَّد من tools/mkbank.mjs — بنك كلمات اللعبة وأسماء صورها. */\n'
  + 'window.WORD_BANK=' + JSON.stringify(bank) + ';\n'
  + 'window.WORD_IMG=' + JSON.stringify(Object.assign(
      Object.fromEntries(Object.entries(FILE_OVERRIDE).filter(([k,v]) => fsExists(v)).map(([k,v]) => [k, v])),
      Object.fromEntries([...new Set(bank.flatMap(b => [b.answer, ...b.distractors]))].map(w => [bare(w), 'assets/img/words/' + keyOf(w) + '.webp'])),
      Object.fromEntries(bank.filter(b => letterFile(b.letter)).map(b => [bare(b.answer), letterFile(b.letter)]))
    )) + ';\n';
fs.writeFileSync('word-bank.js', js);
const words = [...new Set(bank.flatMap(b => [b.answer, ...b.distractors]))];
console.log('حروف:', bank.length, '| كلمات مميزة:', words.length);
console.log(words.map(w => bare(w) + '=' + keyOf(w)).join(' · '));
