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

  /* الدروس الخمسة بتتنسخ من دروس موجودة بنفس شكلها بالظبط (٣ خطوات)،
     وبعدين بنغيّر الحرف والعنوان والكلمة. مفيش object مخترع. */
  var SRC = { 'ا': 'kg1-ar-let-01', 'ء': 'kg1-ar-let-01', 'ؤ': 'kg1-ar-let-27', 'ئ': 'kg1-ar-let-28', 'آ': 'kg1-ar-let-01' };

  function swapStr(v, from, to) {
    if (typeof v === 'string') return v.split(from).join(to);
    if (Array.isArray(v)) return v.map(function (x) { return swapStr(x, from, to); });
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = swapStr(v[k], from, to); });
      return o;
    }
    return v;
  }

  function cloneFor(s, list) {
    var src = null;
    for (var i = 0; i < list.length; i++) { if (list[i] && list[i].id === SRC[s.letter]) { src = list[i]; break; } }
    if (!src) return null;
    var from = String(src.letter || '');
    var clone = swapStr(JSON.parse(JSON.stringify(src)), from, s.letter);
    clone.id = s.id;
    clone.letter = s.letter;
    clone.order = s.order;
    clone.title = 'حرف ' + s.name;
    clone.emoji = s.emoji;
    clone.color = s.color;
    clone.game = clone.game || {};
    clone.game.trace = s.letter;
    if (clone.game.find) { clone.game.find.answer = s.letter; }
    if (clone.game.build) { clone.game.build.word = s.word; clone.game.build.emoji = s.wemoji; }
    return clone;
  }

  function apply() {
    try {
      if (!window.__findBook) return false;
      var f = window.__findBook('kg1-ar-letters');
      if (!f || !f.book || !f.book.lessons) return false;
      var list = f.book.lessons;
      EXTRA.forEach(function (s) {
        if (list.some(function (l) { return l && l.id === s.id; })) return;
        var cl = cloneFor(s, list);
        if (cl) list.push(cl);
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
