import fs from 'fs';
const root = '/downloads/rodaty-cron/repo/';
const win = {};
const run = (file) => {
  const src = fs.readFileSync(root + file, 'utf8');
  try { new Function('window', 'document', src)(win, { createElement: () => ({}) }); } catch (e) { /* ignore */ }
};
run('AR_LESSONS_KG1.js');
run('letter-lesson-template.js');

const lessons = [];
(win.AR_LESSONS_KG1 || []).forEach(l => lessons.push({ id: l.id, letter: l.letter, title: l.title, word: l.game && l.game.build && l.game.build.word, sayKey: l.game && l.game.find && l.game.find.say_key, wordKey: l.game && l.game.build && l.game.build.word_key }));
const specs = win.LETTER_SPECS || [];
specs.forEach(s => lessons.push({ id: s.id, letter: s.letter, title: 'حرف ' + s.name, word: s.word, sayKey: s.say && s.say.l, wordKey: s.say && s.say.w }));

// الأصوات
let idx = {};
try { idx = JSON.parse(fs.readFileSync(root + 'assets/sounds/index.json', 'utf8')); } catch (e) {}
const soundKeys = new Set(Array.isArray(idx) ? idx : Object.keys(idx));

const hexOf = (ch) => [...String(ch)].map(c => c.codePointAt(0).toString(16)).join('-');

const rows = [];
for (const l of lessons) {
  const glyph = 'assets/letters/glyph/' + hexOf(l.letter) + '.png';
  const hasGlyph = fs.existsSync(root + glyph);
  let gsize = null;
  if (hasGlyph) { const st = fs.statSync(root + glyph); gsize = st.size; }
  const wordSound = l.wordKey ? soundKeys.has(l.wordKey) : false;
  const letterSound = l.sayKey ? soundKeys.has(l.sayKey) : false;
  rows.push({ id: l.id, letter: l.letter, word: l.word, glyph: hasGlyph, glyphBytes: gsize, sayKey: l.sayKey || null, letterSound, wordKey: l.wordKey || null, wordSound });
}
console.log(JSON.stringify({ total: rows.length, rows }, null, 0));
