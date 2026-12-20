/* بوابة التمهيدي: بتفحص ملفات الوكلاء قبل الدمج — الشكل، التشكيل، الإيموجي، الأصول.
   الاستخدام: node tools/tamhidi-validate.mjs content/tamhidi-incoming/<folder> */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) { console.error('FAIL: مفيش فولدر: ' + dir); process.exit(2); }
const ALLOWED = {
  id: 'string', kind: 'string', title: 'string', letter: 'string', color: 'string',
  img: 'string', game: 'object', blocks: 'array'
};
const KINDS = ['حرف', 'رقم', 'لون', 'شكل', 'مهارة يد', 'سورة'];
const COLORS = ['coral', 'teal', 'sun', 'purple', 'blue', 'green'];
const ID_RE = /^pre-(let|num|col|shp|skl|sur)-\d+$/;
const DIAC = /[\u064B-\u0652\u0670]/;
const FORBIDDEN = ['غلط', 'خطأ', 'فشل', 'undefined', 'null', 'NaN'];
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}]/u;
const TATWEEL = /\u0640/;
const LATIN = /[A-Za-z]/;
const sha = t => crypto.createHash('sha1').update(String(t).trim()).digest('hex').slice(0, 10);
const errs = [], warn = [], audio = new Map();
const ids = new Map();
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'audio-required.json').sort();
if (!files.length) { console.error('FAIL: مفيش ملفات JSON في ' + dir); process.exit(2); }

function arabicWords(s) { return String(s).split(/[\s،.؛:!?()«»"']+/).filter(w => /[\u0621-\u064A]/.test(w)); }
function checkText(where, s, strict) {
  if (typeof s !== 'string') return;
  if (EMOJI.test(s)) errs.push(where + ' · إيموجي في نص الطفل: ' + s.slice(0, 30));
  if (TATWEEL.test(s)) errs.push(where + ' · تطويل (ـ) ممنوع');
  FORBIDDEN.forEach(w => { if (s.includes(w)) errs.push(where + ' · كلمة ممنوعة: ' + w); });
  const words = arabicWords(s);
  const bare = words.filter(w => w.replace(/[\u064B-\u0652\u0670]/g, '').length > 1 && !DIAC.test(w));
  if (bare.length) {
    /* المشكّل إلزامي على محتوى الدرس (الكلمة/الحرف/العنوان) — الجملة الوصليّة تحذير بس،
       لأن نص التطبيق الحالي نفسه (٣٨ درس) مكتوب كده. */
    (strict ? errs : warn).push(where + (strict ? ' · ' : ' (تحذير) ') + 'بدون تشكيل: ' + bare.slice(0, 4).join(' · '));
  }
  if (LATIN.test(s) && arabicWords(s).length) warn.push(where + ' · فيه لاتيني جوه نص عربي: ' + s.slice(0, 26));
}
for (const f of files) {
  const p = path.join(dir, f);
  let j;
  try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { errs.push(f + ' · JSON غلط: ' + e.message.slice(0, 60)); continue; }
  for (const k of Object.keys(j)) if (!ALLOWED[k]) errs.push(f + ' · مفتاح ممنوع: ' + k);
  for (const k of ['id', 'kind', 'title', 'color', 'blocks']) if (!(k in j)) errs.push(f + ' · مفتاح ناقص: ' + k);
  if (j.id) { if (!ID_RE.test(j.id)) errs.push(f + ' · id مش على الصيغة: ' + j.id);
    if (ids.has(j.id)) errs.push(f + ' · id مكرر مع ' + ids.get(j.id)); else ids.set(j.id, f);
    if (f !== j.id + '.json') errs.push(f + ' · اسم الملف لازم يكون ' + j.id + '.json'); }
  if (j.kind && !KINDS.includes(j.kind)) errs.push(f + ' · kind مش مسموح: ' + j.kind);
  if (j.color && !COLORS.includes(j.color)) errs.push(f + ' · color مش مسموح: ' + j.color);
  if (j.kind === 'حرف') {
    if (!j.letter) errs.push(f + ' · الحرف لازم يكون فيه letter');
    else {
      if ([...j.letter].length !== 1) errs.push(f + ' · letter لازم حرف واحد: ' + j.letter);
      if (DIAC.test(j.letter)) errs.push(f + ' · letter من غير تشكيل: ' + j.letter);
    }
    if (!j.game) errs.push(f + ' · الحرف لازم يكون فيه game');
    else {
      const g = j.game;
      if (!g.trace) errs.push(f + ' · game.trace ناقص');
      if (!g.find || !g.find.answer) errs.push(f + ' · game.find.answer ناقص');
      if (g.find && (!Array.isArray(g.find.choices) || g.find.choices.length < 2)) errs.push(f + ' · game.find.choices لازم ٢ على الأقل');
      if (!g.build || !g.build.word) errs.push(f + ' · game.build.word ناقص');
      if (g.build && g.build.word) { checkText(f + ' · build.word', g.build.word, true);
        if (g.build.word[0] !== j.letter) errs.push(f + ' · كلمة الحرف لازم تبدأ بالحرف: ' + g.build.word + ' vs ' + j.letter);
        audio.set('word-' + sha(g.build.word), { id: 'word-' + sha(g.build.word), text: g.build.word, kind: 'word' }); }
      if (g.build && g.build.img && !fs.existsSync(g.build.img)) errs.push(f + ' · صورة مش موجودة: ' + g.build.img);
    }
  }
  if (j.img && !fs.existsSync(j.img)) errs.push(f + ' · صورة مش موجودة: ' + j.img);
  if (j.blocks) {
    if (!Array.isArray(j.blocks)) errs.push(f + ' · blocks لازم مصفوفة');
    else {
      if (j.blocks.length < 2 || j.blocks.length > 3) errs.push(f + ' · blocks لازم ٢ أو ٣ (الموجود ' + j.blocks.length + ')');
      j.blocks.forEach((b, i) => {
        const w = f + ' · blocks[' + i + ']';
        if (!b || !b.t) return errs.push(w + ' · مفيش t');
        if (!['p', 'lines', 'tip', 'words'].includes(b.t)) errs.push(w + ' · نوع مش مسموح: ' + b.t);
        if (b.t === 'lines') { if (!Array.isArray(b.x)) errs.push(w + ' · lines بتاخد مصفوفة'); else b.x.forEach(x => checkText(w, x, true)); }
        else if (b.t === 'words') {
          if ('x' in b) errs.push(w + ' · words بياخد items مش x');
          if (!Array.isArray(b.items) || b.items.length < 2 || b.items.length > 6) errs.push(w + ' · words.items لازم ٢–٦ كلمات');
          else b.items.forEach(it => { checkText(w + '.items', it, true); audio.set('sentence-' + sha(it), { id: 'sentence-' + sha(it), text: it, kind: 'sentence' }); });
        }
        else {
          checkText(w, b.x, true);
          if (typeof b.x === 'string' && b.x.length > 90) errs.push(w + ' · أطول من ٩٠ حرف');
          if (typeof b.x === 'string' && b.x.trim()) audio.set('sentence-' + sha(b.x), { id: 'sentence-' + sha(b.x), text: b.x, kind: 'sentence' });
        }
      });
    }
  }
  checkText(f + ' · title', j.title, true);
}
const audioOut = { voice: 'Achernar', format: 'wav', count: audio.size, id_scheme: 'kind + "-" + sha1(text.trim())[:10]', items: [...audio.values()] };
fs.writeFileSync(path.join(dir, 'audio-required.json'), JSON.stringify(audioOut, null, 1) + '\n', 'utf8');
console.log('ملفات: ' + files.length + ' · أخطاء: ' + errs.length + ' · تحذيرات: ' + warn.length + ' · أصوات مطلوبة: ' + audio.size);
errs.slice(0, 40).forEach(e => console.log('  ✗ ' + e));
warn.slice(0, 8).forEach(w => console.log('  ! ' + w));
console.log(errs.length ? 'FAIL ' + errs.length : 'PASS');
process.exit(errs.length ? 1 : 0);
