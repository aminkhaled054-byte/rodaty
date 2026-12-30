/* عالم حمزة — دروس «أرقامي ٢ — أنشطة الأعداد» (KG1).
   الكتاب كان فاضي (٠ دروس) وله ٧ ألعاب. هنا بنبني ١٠ دروس أنشطة على الأرقام ١–١٠،
   نفس شكل درس الرقم في «أرقامي الجميلة» (بلوكات + مفاتيح صوت موجودة)، بس البلوك
   الأساسي بيطلب من الطفل (اختار · كمّل · قارن) مش بيشرح — وكل درس بيربط لعبة واحدة
   من السبع اللي الكتاب أصلاً معرّفها. */
(function () {
  /* أرقام عربية-هندية في نص المحتوى (قرار المالك ٢٩/١٢): «عُدّ ١» مش «عُدّ 1» */
  function arN(x) { return String(x == null ? '' : x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  var AR = ['', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];
  /* السبع ألعاب بتاعة الكتاب — واحدة لكل درس، والأولى بتتكرر بعد السابعة */
  var GAMES = ['arq-order', 'arq-before', 'arq-missing', 'arq-compare',
               'arq-addend', 'arq-tens', 'arq-bigger'];
  var GAME_NAME = {
    'arq-order': 'رتّب الأرقام', 'arq-before': 'اللي قبل', 'arq-missing': 'الناقص',
    'arq-compare': 'قارن', 'arq-addend': 'كمّل للعشرة', 'arq-tens': 'العشرات',
    'arq-bigger': 'الأكبر'
  };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function buildActivityLesson(s, i) {
    var d = AR[s.n];
    var game = GAMES[i % GAMES.length];
    var nextD = s.n < 10 ? AR[s.n + 1] : '—';
    return {
      id: 'arqami2-kg1-act-' + pad(s.n),
      kind: 'نشاط',
      num: s.n,
      title: 'نشاط الرقم ' + d + ' · ' + s.name,
      emoji: s.emoji,
      color: s.color,
      digit: d,
      say: { l: (s.say && s.say.l) || null, w: (s.say && s.say.w) || null, p: (s.say && s.say.p) || null },
      games: [{ key: game }],
      blocks: [
        { t: 'p', x: 'ده نشاط على الرقم ' + d + ' (' + s.name + '). مش شرح — هتعدّ وتختار وتكمّل بنفسك.' },
        { t: 'lines', x: [d, d + ' ' + d + ' ' + d, s.name] },
        { t: 'words', title: 'اطلب منّي', items: [
          'عُدّ ' + arN(s.n) + ' ' + s.thing + ' قدامك، ولمس كل واحدة بإيدك',
          s.n < 10 ? ('قول الرقم اللي بعد ' + d + ' — هو ' + nextD) : 'قول الأرقام من ' + d + ' لـ١ بالعكس',
          'اختار الرقم ' + d + ' من الأرقام اللي قدامك'
        ] },
        { t: 'p', x: 'وبعد الأنشطة، العب «' + GAME_NAME[game] + '» — اللعبة دي على نفس الرقم.' },
        { t: 'tip', x: 'لو غلطت مرة، جرّب تاني — الغلط جزء من التعلّم.' }
      ]
    };
  }

  function apply() {
    try {
      /* CURRICULUM معرّف بـconst في السكربت العام، فمش على window — بنوصله بـ__findBook
         اللي curriculum.js بيحطّه على window (نفس اللي kg1-extra-letters.js بيعمله). */
      if (!window.NUMBER_SPECS || !window.__findBook) return false;
      var f = window.__findBook('arqami2-kg1');
      if (!f || !f.book) return false;
      if ((f.book.lessons || []).length) { window.__arqami2Kg1Lessons = f.book.lessons.length; return true; }
      var built = window.NUMBER_SPECS.map(buildActivityLesson);
      f.book.lessons = built;
      window.__arqami2Kg1Lessons = built.length;
      return true;
    } catch (e) { return false; }
  }
  if (!apply()) {
    document.addEventListener('DOMContentLoaded', apply);
    setTimeout(apply, 400);
    setTimeout(apply, 1500);
  }
})();
