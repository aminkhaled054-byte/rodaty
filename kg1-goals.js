/* عالم حمزة — هدف تعليمي مكتوب + Skill ID لكل درس في حروف KG1 (٣٣ درس).
   سطر واحد لكل درس: الطفل بعد الدرس يعرف إيه.
   الأهداف متولّدة من عنوان الدرس وكلمة الدرس المسجّلة في المنهج نفسه
   (ls.title + كلمة الدرس في ls.blocks / ls.game.build.word) — مفيش كلمة من عندنا.
   نفس قالب pre-goals.js للتمهيدي، عشان الشاشتين يتقروا بنفس المسطرة. */
(function () {
  'use strict';
  var GOALS = {
    'kg1-ar-let-01': 'يعرف شكل حرف الألف، يسمع صوته، ويلاقيه في أول كلمة «أَسَد».',
    'kg1-ar-let-02': 'يعرف شكل حرف الباء، يسمع صوته، ويلاقيه في أول كلمة «بَطَّة».',
    'kg1-ar-let-08': 'يعرف شكل حرف التاء، يسمع صوته، ويلاقيه في أول كلمة «تُفَّاح».',
    'kg1-ar-let-13': 'يعرف شكل حرف الثاء، يسمع صوته، ويلاقيه في أول كلمة «ثَعْلَب».',
    'kg1-ar-let-05': 'يعرف شكل حرف الجيم، يسمع صوته، ويلاقيه في أول كلمة «جَمَل».',
    'kg1-ar-let-04': 'يعرف شكل حرف الحاء، يسمع صوته، ويلاقيه في أول كلمة «حِصَان».',
    'kg1-ar-let-07': 'يعرف شكل حرف الخاء، يسمع صوته، ويلاقيه في أول كلمة «خَرُوف».',
    'kg1-ar-let-06': 'يعرف شكل حرف الدال، يسمع صوته، ويلاقيه في أول كلمة «دَجَاجَة».',
    'kg1-ar-let-14': 'يعرف شكل حرف الذال، يسمع صوته، ويلاقيه في أول كلمة «ذُرَة».',
    'kg1-ar-let-15': 'يعرف شكل حرف الراء، يسمع صوته، ويلاقيه في أول كلمة «رُمَّان».',
    'kg1-ar-let-12': 'يعرف شكل حرف الزاي، يسمع صوته، ويلاقيه في أول كلمة «زَرَافَة».',
    'kg1-ar-let-10': 'يعرف شكل حرف السين، يسمع صوته، ويلاقيه في أول كلمة «سَمَكَة».',
    'kg1-ar-let-16': 'يعرف شكل حرف الشين، يسمع صوته، ويلاقيه في أول كلمة «شَمْس».',
    'kg1-ar-let-17': 'يعرف شكل حرف الصاد، يسمع صوته، ويلاقيه في أول كلمة «صَقْر».',
    'kg1-ar-let-18': 'يعرف شكل حرف الضاد، يسمع صوته، ويلاقيه في أول كلمة «ضِفْدَع».',
    'kg1-ar-let-19': 'يعرف شكل حرف الطاء، يسمع صوته، ويلاقيه في أول كلمة «طَاوُوس».',
    'kg1-ar-let-20': 'يعرف شكل حرف الظاء، يسمع صوته، ويلاقيه في أول كلمة «ظَرْف».',
    'kg1-ar-let-21': 'يعرف شكل حرف العين، يسمع صوته، ويلاقيه في أول كلمة «عِنَب».',
    'kg1-ar-let-22': 'يعرف شكل حرف الغين، يسمع صوته، ويلاقيه في أول كلمة «غَزَال».',
    'kg1-ar-let-23': 'يعرف شكل حرف الفاء، يسمع صوته، ويلاقيه في أول كلمة «فِيل».',
    'kg1-ar-let-24': 'يعرف شكل حرف القاف، يسمع صوته، ويلاقيه في أول كلمة «قَمَر».',
    'kg1-ar-let-25': 'يعرف شكل حرف الكاف، يسمع صوته، ويلاقيه في أول كلمة «كِتَاب».',
    'kg1-ar-let-09': 'يعرف شكل حرف اللام، يسمع صوته، ويلاقيه في أول كلمة «لَيْمُون».',
    'kg1-ar-let-03': 'يعرف شكل حرف الميم، يسمع صوته، ويلاقيه في أول كلمة «مَوْز».',
    'kg1-ar-let-11': 'يعرف شكل حرف النون، يسمع صوته، ويلاقيه في أول كلمة «نَجْم».',
    'kg1-ar-let-26': 'يعرف شكل حرف الهاء، يسمع صوته، ويلاقيه في أول كلمة «هِلَال».',
    'kg1-ar-let-27': 'يعرف شكل حرف الواو، يسمع صوته، ويلاقيه في أول كلمة «وَرْدَة».',
    'kg1-ar-let-28': 'يعرف شكل حرف الياء، يسمع صوته، ويلاقيه في أول كلمة «يَد».',
    'kg1-ar-let-29': 'يعرف شكل حرف أَلِف (ا)، يسمع صوته، ويلاقيه في أول كلمة «أَسَد».',
    'kg1-ar-let-30': 'يعرف شكل حرف هَمْزَة (ء)، يسمع صوته، ويلاقيه في أول كلمة «سَمَاء».',
    'kg1-ar-let-31': 'يعرف شكل حرف وَاو بِهَمْزَة (ؤ)، يسمع صوته، ويلاقيه في أول كلمة «مُؤَذِّن».',
    'kg1-ar-let-32': 'يعرف شكل حرف يَاء بِهَمْزَة (ئ)، يسمع صوته، ويلاقيه في أول كلمة «مَائِدَة».',
    'kg1-ar-let-33': 'يعرف شكل حرف أَلِف مَدّ (آ)، يسمع صوته، ويلاقيه في أول كلمة «آمَن».',
  };

  var SKILLS = {
    'kg1-ar-let-01': 'kg1.ar.letter.alef',
    'kg1-ar-let-02': 'kg1.ar.letter.ba',
    'kg1-ar-let-08': 'kg1.ar.letter.ta',
    'kg1-ar-let-13': 'kg1.ar.letter.tha',
    'kg1-ar-let-05': 'kg1.ar.letter.jeem',
    'kg1-ar-let-04': 'kg1.ar.letter.hha',
    'kg1-ar-let-07': 'kg1.ar.letter.kha',
    'kg1-ar-let-06': 'kg1.ar.letter.dal',
    'kg1-ar-let-14': 'kg1.ar.letter.thal',
    'kg1-ar-let-15': 'kg1.ar.letter.ra',
    'kg1-ar-let-12': 'kg1.ar.letter.zay',
    'kg1-ar-let-10': 'kg1.ar.letter.seen',
    'kg1-ar-let-16': 'kg1.ar.letter.sheen',
    'kg1-ar-let-17': 'kg1.ar.letter.sad',
    'kg1-ar-let-18': 'kg1.ar.letter.dad',
    'kg1-ar-let-19': 'kg1.ar.letter.taa',
    'kg1-ar-let-20': 'kg1.ar.letter.zaa',
    'kg1-ar-let-21': 'kg1.ar.letter.ain',
    'kg1-ar-let-22': 'kg1.ar.letter.ghain',
    'kg1-ar-let-23': 'kg1.ar.letter.fa',
    'kg1-ar-let-24': 'kg1.ar.letter.qaf',
    'kg1-ar-let-25': 'kg1.ar.letter.kaf',
    'kg1-ar-let-09': 'kg1.ar.letter.lam',
    'kg1-ar-let-03': 'kg1.ar.letter.meem',
    'kg1-ar-let-11': 'kg1.ar.letter.noon',
    'kg1-ar-let-26': 'kg1.ar.letter.ha',
    'kg1-ar-let-27': 'kg1.ar.letter.waw',
    'kg1-ar-let-28': 'kg1.ar.letter.ya',
    'kg1-ar-let-29': 'kg1.ar.letter.alef',
    'kg1-ar-let-30': 'kg1.ar.letter.hamza',
    'kg1-ar-let-31': 'kg1.ar.letter.waw-hamza',
    'kg1-ar-let-32': 'kg1.ar.letter.ya-hamza',
    'kg1-ar-let-33': 'kg1.ar.letter.alef-madda',
  };

  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var n = 0;
    CURRICULUM.forEach(function (lv) {
      if (!lv || lv.id !== 'kg1') return;
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) {
            if (!ls || !ls.id || !GOALS[ls.id]) return;
            if (!ls.goal) { ls.goal = GOALS[ls.id]; n++; }
            if (!ls.skill_id && SKILLS[ls.id]) ls.skill_id = SKILLS[ls.id];
          });
        });
      });
    });
    try { window.__kg1GoalsAttached = n; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
  window.KG1_GOALS = GOALS;
  window.KG1_SKILLS = SKILLS;
})();
