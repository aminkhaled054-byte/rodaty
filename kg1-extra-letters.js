/* حروف إضافية في KG1 (ا · ء · ؤ · ئ · آ) — بتتضاف على دروس الكتاب بعد ما يتبني.
   الراوتر بيقرا من bk.lessons، فالكتاب هو اللي بيتعدّل — مش AR_LESSONS_KG1 بس. */
(function () {
  var EXTRA = [
    { id: 'kg1-ar-let-29', letter: 'ا', name: 'أَلِف', emoji: '🫖', color: 'coral', order: 29,
      word: 'اِبْرِيق', wemoji: '🫖', intro: 'الأَلِف اسمه أَلِف، وصوته ا. بنسمعه في اِبْرِيق.',
      first: 'اِبْرِيق', mid: 'كَاتِب', last: 'قَرَأَ', choices: ['أ', 'ل', 'ب'] },
    { id: 'kg1-ar-let-30', letter: 'ء', name: 'هَمْزَة', emoji: '☁️', color: 'teal', order: 30,
      word: 'سَمَاء', wemoji: '☁️', intro: 'الهَمْزَة اسمه هَمْزَة، وصوته ء. بنسمعه في آخر سَمَاء.',
      first: 'ءَاس', mid: 'مُؤَذِّن', last: 'سَمَاء', choices: ['أ', 'س', 'م'] },
    { id: 'kg1-ar-let-31', letter: 'ؤ', name: 'وَاو بِهَمْزَة', emoji: '🔔', color: 'sun', order: 31,
      word: 'مُؤَذِّن', wemoji: '🔔', intro: 'الوَاو بِهَمْزَة صورته واو وفوقها همزة. بنسمعه في مُؤَذِّن.',
      first: 'مُؤْمِن', mid: 'مُؤَذِّن', last: 'يَؤُمّ', choices: ['و', 'ء', 'م'] },
    { id: 'kg1-ar-let-32', letter: 'ئ', name: 'يَاء بِهَمْزَة', emoji: '🍽️', color: 'purple', order: 32,
      word: 'مَائِدَة', wemoji: '🍽️', intro: 'اليَاء بِهَمْزَة صورته ياء وفوقها همزة. بنسمعه في مَائِدَة.',
      first: 'مَائِدَة', mid: 'مُسِيء', last: 'شَاطِئ', choices: ['ي', 'ء', 'ن'] },
    { id: 'kg1-ar-let-33', letter: 'آ', name: 'أَلِف مَدّ', emoji: '🤲', color: 'blue', order: 33,
      word: 'آمَن', wemoji: '🤲', intro: 'الأَلِف مَدّ ألف فوقها مدّة. بنسمعه في آمَن.',
      first: 'آمَن', mid: 'آخِر', last: 'قُرْآن', choices: ['ا', 'أ', 'م'] }
  ];

  function lesson(s) {
    return {
      id: s.id, kind: 'حرف', title: 'حرف ' + s.name, emoji: s.emoji, color: s.color,
      letter: s.letter, order: s.order,
      game: { trace: s.letter, find: { answer: s.letter, choices: s.choices }, build: { word: s.word, emoji: s.wemoji } },
      image: '',
      blocks: [
        { t: 'p', x: s.intro },
        { t: 'lines', x: [s.letter, s.letter + ' ' + s.letter + ' ' + s.letter, s.name] },
        { t: 'words', title: s.name + ' في أول الكلمة ووسطها وآخرها',
          items: ['في الأول: ' + s.first, 'في الوسط: ' + s.mid, 'في الآخر: ' + s.last],
          say: s.first + '. ' + s.mid + '. ' + s.last + '.' },
        { t: 'p', x: 'كلمة الدرس: ' + s.word },
        { t: 'words', title: 'تدرّب معايا', items: ['توصيل: وصّل ' + s.name + ' بكلمة ' + s.word, 'تتبع: اكتب ' + s.letter + ' بإصبعك على الشاشة'] },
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
