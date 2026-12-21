/* عناوين دروس الحروف: «حرف ا» عنوان مقطوع — بيبقى «حرف الألف».
   بيغيّر العنوان الظاهر بس، والداتا نفسها زي ما هي.
   العناوين في الداتا متخزّنة بالتشكيل («حرف أَلِف»)، فكل مطابقة لازم تشيل الحركات الأول. */
(function () {
  var NAMES = {
    'ا': 'الألف', 'أ': 'الألف', 'إ': 'الألف', 'آ': 'الألف',
    'ب': 'الباء', 'ت': 'التاء', 'ث': 'الثاء', 'ج': 'الجيم', 'ح': 'الحاء',
    'خ': 'الخاء', 'د': 'الدال', 'ذ': 'الذال', 'ر': 'الراء', 'ز': 'الزاي',
    'س': 'السين', 'ش': 'الشين', 'ص': 'الصاد', 'ض': 'الضاد', 'ط': 'الطاء',
    'ظ': 'الظاء', 'ع': 'العين', 'غ': 'الغين', 'ف': 'الفاء', 'ق': 'القاف',
    'ك': 'الكاف', 'ل': 'اللام', 'م': 'الميم', 'ن': 'النون', 'ه': 'الهاء',
    'و': 'الواو', 'ي': 'الياء', 'ى': 'الياء', 'ة': 'التاء المربوطة', 'ء': 'الهمزة'
  };
  /* شيل التشكيل (الفتحة/الضمة/الكسرة/السكون/الشدة/التنوين/الألف الخنجرية) */
  function stripTashkeel(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function titleOf(t) {
    var bare = stripTashkeel(t);
    /* عنوان فيه قوسين = المؤلف فرّقه بنفسه «حرف أَلِف (ا)» / «حرف هَمْزَة (ء)».
       التطبيع كان بيرجّعه «حرف الألف» فبقت ٣ صفوف بنفس الاسم في قايمة الدروس. */
    if (/\(/.test(bare)) return null;
    var m = /^حرف\s+(\S+)/.exec(bare);
    if (!m) return null;
    var w = m[1];
    if (w.length === 1 && NAMES[w]) return 'حرف ' + NAMES[w];
    /* «حرف ألف» / «حرف الألف» — نضبطها على الشكل الموحّد */
    var key = w.replace(/^ال/, '');
    var single = key.charAt(0);
    if (key.length <= 3 && NAMES[single]) return 'حرف ' + NAMES[single];
    return null;
  }
  /* بتقبل شكلين: نص → بترجّع النص المظبوط، أو كائن درس → بتظبطه وبترجّع true/false */
  function fixLessonTitle(x) {
    if (x == null) return (typeof x === 'string') ? '' : false;
    if (typeof x === 'string') { var t0 = titleOf(x); return t0 || x; }
    var t = titleOf(x.title);
    if (t && t !== x.title) { x.title = t; return true; }
    return false;
  }
  function fix() {
    var C = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
    var n = 0;
    C.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) { if (fixLessonTitle(ls)) n++; });
        });
      });
    });
    try { window.__titlesFixed = n; } catch (e) {}
  }
  window.stripTashkeel = stripTashkeel;
  /* اسم الحرف: «أ» → «الألف» — بيستخدمه هيدر الدرس */
  window.letterName = function (ch) {
    var k = stripTashkeel(ch).charAt(0);
    return NAMES[k] || '';
  };
  window.fixLessonTitle = fixLessonTitle;
  window.fixLessonTitles = fix;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  else fix();
})();
