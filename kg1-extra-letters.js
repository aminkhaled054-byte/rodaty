/* حروف إضافية في KG1 (ا · ء · ؤ · ئ · آ) — بتتضاف على دروس الكتاب بعد ما يتبني.
   الراوتر بيقرا من bk.lessons، فالكتاب هو اللي بيتعدّل — مش AR_LESSONS_KG1 بس. */
(function () {
  var EXTRA = [
    { id: 'kg1-ar-let-29', letter: 'ا', name: 'أَلِف', label: 'أَلِف (ا)', emoji: '🫖', color: 'coral', order: 29,
      /* v971: كانت «إِبْرِيق» — كلمة مش بادئة بالحرف. أمين: خد «أَسَد». */
      word: 'أَسَد', wemoji: '🦁', intro: 'الأَلِف اسمه أَلِف، وصوته أَ. بنسمعه في أَوَّل أَسَد.',
      first: 'أَسَد', mid: 'كَاتِب', last: 'عَصَا', choices: ['ل', 'ب', 'ن'] },
    { id: 'kg1-ar-let-30', findQ: 'فين الحرف في الكلمة؟', letter: 'ء', name: 'هَمْزَة', label: 'هَمْزَة (ء)', emoji: '☁️', color: 'teal', order: 30,
      word: 'سَمَاء', wemoji: '☁️', intro: 'الهَمْزَة اسمه هَمْزَة، وصوته ء. بنسمعه في آخر سَمَاء.',
      /* «ءَاس» مش كلمة عربية — الهَمْزَة المفردة مابتبدأش كلمة في العربي الحديث،
         فبنعرض مواضعها الحقيقية: وسط (مُؤَذِّن) وآخر (سَمَاء · شَيْء). */
      pos: ['في الوسط: رَءُوف', 'في الآخر: سَمَاء', 'في الآخر: شَيْء'],
      mid: 'رَءُوف', last: 'سَمَاء', choices: ['س', 'م', 'ن'] },
    { id: 'kg1-ar-let-31', findQ: 'فين الحرف في الكلمة؟', letter: 'ؤ', name: 'وَاو بِهَمْزَة', label: 'وَاو بِهَمْزَة (ؤ)', emoji: '🔔', color: 'sun', order: 31,
      word: 'مُؤَذِّن', wemoji: '🔔', intro: 'الوَاو بِهَمْزَة صورته واو وفوقها همزة. بنسمعه في مُؤَذِّن.',
      pos: ['في الوسط: مُؤْمِن', 'في الوسط: مُؤَذِّن', 'في الوسط: مَسْؤُول'],
      mid: 'مُؤَذِّن', last: 'مُؤْمِن', choices: ['م', 'ن', 'س'] },
    { id: 'kg1-ar-let-32', findQ: 'فين الحرف في الكلمة؟', letter: 'ئ', name: 'يَاء بِهَمْزَة', label: 'يَاء بِهَمْزَة (ئ)', emoji: '🍽️', color: 'purple', order: 32,
      word: 'مَائِدَة', wemoji: '🍽️', intro: 'اليَاء بِهَمْزَة صورته ياء وفوقها همزة. بنسمعه في مَائِدَة.',
      pos: ['في الوسط: مَائِدَة', 'في الوسط: بَائِع', 'في الآخر: شَاطِئ'],
      mid: 'مَائِدَة', last: 'شَاطِئ', choices: ['ن', 'س', 'ص'] },
    { id: 'kg1-ar-let-33', letter: 'آ', name: 'أَلِف مَدّ', label: 'أَلِف مَدّ (آ)', emoji: '🤲', color: 'blue', order: 33,
      word: 'آمَن', wemoji: '🤲', intro: 'الأَلِف مَدّ ألف فوقها مدّة. بنسمعه في آمَن.',
      pos: ['في الأول: آمَن', 'في الأول: آخِر', 'في الوسط: قُرْآن'],
      /* v1027: الإجابة «آ» مكانتش ضمن الاختيارات — اللعبة كانت بتفشل وترجع لكلمات
         من برّه الدرس. الحرف لازم يكون من ضمن الكروت. */
      first: 'آمَن', mid: 'قُرْآن', last: 'آخِر', choices: ['آ', 'م', 'ن'] }
  ];

  function lesson(s) {
    return {
      id: s.id, kind: 'حرف', title: 'حرف ' + (s.label || s.name), emoji: s.emoji, color: s.color,
      section: 'الهمزات وألف المد',
      letter: s.letter, order: s.order, findQ: s.findQ || null,
      game: { trace: s.letter, find: { answer: s.letter, choices: s.choices }, build: { word: s.word, emoji: s.wemoji } },
      image: '',
      blocks: [
        { t: 'p', x: s.intro },
        { t: 'lines', x: [s.letter, s.letter + ' ' + s.letter + ' ' + s.letter, s.name] },
        { t: 'p', x: 'كلمة الدرس: ' + s.word },
        { t: 'words', title: 'تدرّب معايا', items: (s.findQ
            ? ['توصيل: وصّل ' + s.name + ' بكلمة ' + s.word, 'اختيار: ' + s.findQ, 'تتبع: اكتب ' + s.letter + ' بإصبعك على الشاشة']
            : ['توصيل: وصّل ' + s.name + ' بكلمة ' + s.word, 'تتبع: اكتب ' + s.letter + ' بإصبعك على الشاشة']) },
        { t: 'tip', x: 'قول ' + s.word + ' تلات مرات، وكل مرة دوس على ' + s.name + '.' }
      ]
    };
  }

  function apply() {
    try {
      if (!window.__findBook) return false;
      var f = window.__findBook('kg1-ar-letters');
      if (!f || !f.book || !f.book.lessons) return false;
      var list = f.book.lessons;
      EXTRA.forEach(function (s) {
        if (list.some(function (l) { return l && l.id === s.id; })) return;
        list.push(lesson(s));
      });
      list.sort(function (a, b) { return (a && a.order != null ? a.order : 999) - (b && b.order != null ? b.order : 999); });
      window.__kg1ExtraApplied = list.length;
      return true;
    } catch (e) { return false; }
  }
  if (!apply()) {
    document.addEventListener('DOMContentLoaded', apply);
    setTimeout(apply, 400);
    setTimeout(apply, 1500);
  }
})();
