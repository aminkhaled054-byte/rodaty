/* عالم حمزة — هيكل المنهج: المستوى ← المادة ← الكتاب ← الألعاب
   الخريطة من غلاف سلسلة دار روان «تعلم معنا» (١٠ كتب، ٥ لكل مستوى).
   لإضافة كتاب: ضيف عنصر جوه books بتاعة المادة المناسبة، وحطّ مفاتيح ألعابه في games.
   مفيش حاجة تانية في التطبيق محتاجة تتغير. */

const SERIES = { name: 'تعلم معنا', publisher: 'دار روان' };
/* عدد الآيات بالكلام مش برقم لاتيني وسط نص عربي (قرار المالك v1007: الأصل كلام).
   والأرقام العربية-هندية بتتكتب بالعربي مش باللاتيني. */
function arNumTo(n){ return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function numWord(n){
  var one = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  var teen = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var x = Math.abs(+n || 0);
  if (x <= 10) return one[x] || '';
  if (x < 20) return teen[x - 10];
  if (x > 99) return arNumTo(x);
  var w = tens[Math.floor(x / 10)], r = x % 10;
  if (r === 1) w = 'واحد و' + w; else if (r === 2) w = 'اثنان و' + w; else if (r) w = one[r] + ' و' + w;
  return w;
}
function ayahWord(n){ return numWord(n) + ' ' + (n === 1 ? 'آية' : n === 2 ? 'آيتان' : (n >= 3 && n <= 10 ? 'آيات' : 'آية')); }
window.ayahWord = ayahWord; window.arNumTo = arNumTo;


const CURRICULUM = [
  {
    id: 'pre', name: 'تمهيدي', short: 'تمهيدي', en: 'PRE', emoji: '🍼', color: 'green',
    tagline: 'أول خطوة — حروف وأرقام وألوان ومهارات وسور قصار',
    subjects: [
      { id: 'ar-letters', name: 'حروفي الأولى', emoji: '🔤', color: 'coral',
        books: [{ id: 'pre-letters', name: 'أتعرف على الحروف وأرسمها', author: 'عالم حمزة',
          term: '٨ حروف · سن ٣–٤', emoji: '🔤', color: 'coral', games: [], lessons: PRE_LESSONS_LETTERS }] },
      { id: 'ar-numbers', name: 'أرقامي الأولى', emoji: '🔢', color: 'sun',
        books: [{ id: 'pre-numbers', name: 'الأرقام من ١ لـ ١٠', author: 'عالم حمزة',
          term: '١٠ دروس', emoji: '🔢', color: 'sun', games: [], lessons: PRE_LESSONS_NUMS }] },
      { id: 'colors', name: 'ألوان وأشكال', emoji: '🎨', color: 'purple',
        books: [{ id: 'pre-colors', name: 'ألوان وأشكال حواليا', author: 'عالم حمزة',
          term: '٦ ألوان · ٤ أشكال', emoji: '🎨', color: 'purple', games: [], lessons: PRE_LESSONS_COLORS }] },
      { id: 'skills', name: 'مهارات يدي', emoji: '✏️', color: 'blue',
        books: [{ id: 'pre-skills', name: 'إمساك القلم والخط والقص', author: 'عالم حمزة',
          term: '٦ مهارات', emoji: '✏️', color: 'blue', games: [], lessons: PRE_LESSONS_SKILLS }] },
      { id: 'quran', name: 'سور قصار', emoji: '📖', color: 'teal',
        books: [{ id: 'pre-quran', name: 'سور قصار أحفظها', author: 'عالم حمزة',
          term: '٤ سور', emoji: '📖', color: 'teal', games: [], lessons: PRE_LESSONS_SURAHS }] }
    ]
  },
  {
    id: 'kg1', name: 'KG1', short: 'KG1', en: 'KG1', emoji: '🎒', color: 'teal',
    tagline: 'خمس كتب — حروفي وأرقامي وآدابي',
    subjects: [
      {
        id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral',
        books: [
          { id: 'kg1-ar-letters', name: 'حروفي الجميلة — المستوى الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📗', color: 'coral', games: [],
            orderNote: 'الدروس ١–٢٨ بترتيب منهج وزارة التربية والتعليم — KG1 الترم الأول · قسم «الهمزات وألف المد» إضافة من عالم حمزة',
            lessons: (typeof AR_LESSONS_KG1 !== 'undefined' ? AR_LESSONS_KG1 : []) },
          { id: 'mawadi', name: 'مواضع الحروف — أول ووسط وآخر',
            author: 'عالم حمزة', term: '١٠ حروف · مكان الحرف في الكلمة',
            emoji: '🧩', color: 'purple', games: [] }
        ]
      },
      {
        id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun',
        books: [
          { id: 'kg1-ar-numbers', name: 'أرقامي الجميلة — المستوى الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📒', color: 'sun', games: [] },
          { id: 'arqami2-kg1', name: 'أرقامي ٢ — أنشطة الأعداد', author: 'دار حفص', term: 'المستوى الأول',
            emoji: '📕', color: 'coral',
            games: ['arq-order', 'arq-before', 'arq-missing', 'arq-compare',
                    'arq-addend', 'arq-tens', 'arq-bigger'] }
        ]
      },
      {
        id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple',
        books: [
          { id: 'kg1-en-letters', name: 'حروفي الإنجليزية A–Z',
            author: 'عالم حمزة', term: 'المستوى الأول · حرف وصوته وكلمتين', emoji: '📘', color: 'purple',
            games: [], lessons: EN_LESSONS_KG1 }
        ]
      },
      {
        id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue',
        books: [
          { id: 'kg1-en-numbers', name: 'أرقامي الإنجليزية ١–١٠',
            author: 'عالم حمزة', term: 'المستوى الأول', emoji: '📙', color: 'blue',
            games: [], lessons: EN_NUMS_KG1 }
        ]
      },
      {
        id: 'manners', name: 'دين وآداب', emoji: '🌟', color: 'green',
        books: [
          { id: 'kg1-manners', name: 'فضائل وآداب لصغار الأحباب — الجزء الأول',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📕', color: 'green', games: [] },
          { id: 'kg1-adab2', name: 'فضائل وآداب لصغار الأحباب — الجزء الثاني',
            author: 'دار روان', term: 'د. إيمان عبد الفتاح', emoji: '📗', color: 'green',
            games: [], lessons: ADAB_LESSONS.concat(typeof ADAB_KG1_EXTRA !== 'undefined' ? ADAB_KG1_EXTRA : []) }
        ]
      },
      {
        id: 'quran', name: 'قرآن كريم', emoji: '📖', color: 'teal',
        books: [
          /* الأزهر — مستوى أول: من الفاتحة والناس لحد العاديات. القائمة الكاملة بانتظار التأكيد */
          { id: 'kg1-quran', name: 'حفظ القرآن — المستوى الأول',
            author: 'الأزهر الشريف', term: 'من الفاتحة والناس إلى العاديات',
            emoji: '📖', color: 'teal', games: [],
            surahs: ['الفاتحة', 'الناس', 'الفلق', 'الإخلاص', 'المسد', 'النصر', 'الكافرون',
                     'الكوثر', 'الماعون', 'قريش', 'الفيل', 'الهمزة', 'العصر', 'التكاثر',
                     'القارعة', 'العاديات'] }
        ]
      }
    ]
  },
  {
    id: 'kg2', name: 'KG2', short: 'KG2', en: 'KG2', emoji: '🎒', color: 'coral',
    tagline: 'سبعة كتب — وأرقامي ٢ جاهز بألعابه',
    subjects: [
      {
        id: 'ar-letters', name: 'عربي — حروف', emoji: '🔤', color: 'coral',
        books: [
          { id: 'kg2-ar-letters', name: 'حروفي الجميلة — المستوى الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📗', color: 'coral', games: [] },
          { id: 'tanween', name: 'روضة التنوينات', author: 'مؤسسة دار حفص',
            term: 'التنوين بالفتح · الكسر · الضم', emoji: '📓', color: 'teal',
            games: [], lessons: TANWEEN_LESSONS }
        ]
      },
      {
        id: 'ar-numbers', name: 'عربي — أرقام', emoji: '🔢', color: 'sun',
        extraGames: ['add'],
        books: [
          { id: 'kg2-ar-numbers', name: 'أرقامي الجميلة — المستوى الثاني',
            author: 'دار روان', term: 'سلسلة تعلم معنا', emoji: '📒', color: 'sun', games: [] },
          { id: 'hisab', name: 'حسابي — جمع وطرح',
            author: 'عالم حمزة', term: '٤ دروس · جمع وطرح لحد ١٠',
            emoji: '➕', color: 'teal', games: [] },
          { id: 'arqami2', name: 'أرقامي ٢', author: 'دار حفص', term: 'المستوى الثاني',
            emoji: '📕', color: 'coral',
            /* حلقات اليوتيوب: مفتاح اللعبة ← معرّف الفيديو. فاضي = مفيش زرار */
            episodes: {},
            games: ['arq-order', 'arq-before', 'arq-missing', 'arq-compare',
                    'arq-addend', 'arq-tens', 'arq-bigger'] },
        ]
      },
      {
        id: 'en-letters', name: 'إنجليزي — حروف', emoji: '🔠', color: 'purple',
        books: [
          { id: 'kg2-en-letters', name: 'حروفي الإنجليزية — المستوى الثاني',
            author: 'عالم حمزة', term: 'حرف وصوته وكلمتين جديدين', emoji: '📘', color: 'purple',
            games: [], lessons: EN_LESSONS_KG2 }
        ]
      },
      {
        id: 'en-numbers', name: 'إنجليزي — أرقام', emoji: '🔟', color: 'blue',
        books: [
          { id: 'kg2-en-numbers', name: 'أرقامي الإنجليزية ١١–٢٠ + كلمات شائعة',
            author: 'عالم حمزة', term: 'المستوى الثاني', emoji: '📙', color: 'blue',
            games: [], lessons: EN_NUMS_KG2.concat(EN_WORDS_KG2) }
        ]
      },
      {
        id: 'manners', name: 'دين وآداب', emoji: '🌟', color: 'green',
        books: [
          { id: 'kg2-manners', name: 'فضائل وآداب لصغار الأحباب — الجزء الثاني',
            author: 'دار روان', term: 'د. إيمان عبد الفتاح', emoji: '📕', color: 'green',
            games: [], lessons: ADAB_LESSONS_KG2 }
        ]
      },
      {
        id: 'quran', name: 'قرآن كريم', emoji: '📖', color: 'teal',
        books: [
          /* الأزهر — مستوى ثاني: من الضحى لحد الطارق. القائمة الكاملة بانتظار التأكيد */
          { id: 'kg2-quran', name: 'حفظ القرآن — المستوى الثاني',
            author: 'الأزهر الشريف', term: 'من الضحى إلى الطارق',
            emoji: '📖', color: 'teal', games: [],
            surahs: ['الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد', 'الشمس', 'الليل', 'الضحى',
                     'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة',
                     'النبأ', 'النازعات', 'عبس', 'التكوير', 'الانفطار', 'المطففين', 'الانشقاق', 'البروج'] }
        ]
      }
    ],
    /* كتب برة المنهج — مش جزء من التسلسل الأساسي */
    extras: []
  }
];

/* ---------------- شاشات المنهج ---------------- */
(function () {
  /* صفحة لوحة الحضانة بتحمّل الملف ده للدروس بس، من غير تطبيق الطفل — فمينفعش نفترض App موجود */
  if (!window.App || !App.Screens) {
    window.CURRICULUM_ONLY = true;
    return;
  }
  var S = App.Screens, el = App.el, arNum = App.arNum, state = App.state;

  /* عدّاد بالكلام — أوضح من ٥ اللي شكلها دايرة */
  var NUMS = ['', '', '', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  function countWords(n, one, two, few) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (NUMS[n]) return NUMS[n] + ' ' + few;
    return arNum(n) + ' ' + few;
  }
  function books(n) { return n ? countWords(n, 'كتاب واحد', 'كتابان', 'كتب') : 'قريبًا'; }
  function plays(n) { return countWords(n, 'لعبة واحدة', 'لعبتان', 'ألعاب'); }

  function levelById(id) {
    return CURRICULUM.filter(function (l) { return l.id === id; })[0] || CURRICULUM[0];
  }
  function subjectById(lv, id) {
    return (lv.subjects || []).filter(function (s) { return s.id === id; })[0];
  }
  function findBook(bookId) {
    /* معرّضة عالميًا عشان الملفات اللي بتضيف دروس بعد بناء الكتاب */
    window.__findBook = findBook;
    for (var i = 0; i < CURRICULUM.length; i++) {
      var lv = CURRICULUM[i];
      for (var j = 0; j < lv.subjects.length; j++) {
        var su = lv.subjects[j], books = su.books || [];
        for (var k = 0; k < books.length; k++) {
          if (books[k].id === bookId) return { level: lv, subject: su, book: books[k] };
        }
      }
      var ex = lv.extras || [];
      for (var m = 0; m < ex.length; m++) {
        if (ex[m].id === bookId) {
          return { level: lv, subject: { id: 'extras', name: 'إضافات', emoji: '➕', color: 'teal' }, book: ex[m], extra: true };
        }
      }
    }
    return null;
  }
  /* معرّضة من لحظة التعريف — مش من أول نداء (كانت بتفشل لو الراوتر مامشاش) */
  window.__findBook = findBook;
  function gamesOf(book) {
    var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
    return (book.games || []).map(function (key) {
      return all.filter(function (g) { return g.key === key; })[0];
    }).filter(Boolean);
  }
  function gamesInSubject(su) {
    var n = 0;
    (su.books || []).forEach(function (b) { n += (b.games || []).length; });
    return n;
  }
  function bookCount(lv) {
    var n = 0;
    (lv.subjects || []).forEach(function (s) { n += (s.books || []).length; });
    return n;
  }

  function crumbs(parts) {
    var c = el('nav', 'crumbs');
    parts.forEach(function (p, i) {
      if (i) c.appendChild(el('span', 'crumb-sep', '‹'));
      if (p.href) {
        var a = el('a', 'crumb', p.label);
        a.href = p.href;
        c.appendChild(a);
      } else {
        c.appendChild(el('span', 'crumb is-current', p.label));
      }
    });
    return c;
  }

  /* ألعاب المستوى اللي بتتفتح من مادة معيّنة */
  var SUBJECT_GAME_GROUPS = { 'ar-letters': 'letters' };

  function subjectLevelGames(lv, su) {
    var grp = SUBJECT_GAME_GROUPS[su.id];
    if (!grp) return [];
    var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
    if (lv.id === 'kg1') return all.filter(function (g) { return g.group === grp; });
    if (lv.id === 'kg2' && grp === 'letters') return all.filter(function (g) { return g.group === grp; });
    return [];
  }

  /* مادة → مجموعة: عربي / إنجليزي / قرآن. الباقي (ألوان، مهارات، آداب) بيتبع العربي. */
  function groupOfSubject(id) {
    id = String(id || '');
    if (/^en-/.test(id)) return 'en';
    if (id === 'quran' || /^quran-/.test(id)) return 'quran';
    return 'ar';
  }
  function levelForGroup(g) {
    var L = (window.App && App.state && App.state.levels) || null;
    var id = (L && L[g]) || (window.App && App.state && App.state.curLevel) || 'pre';
    return levelById(id);
  }
  window.SubjectLevels = { groupOf: groupOfSubject, levelFor: levelForGroup };

  function subjectGrid(lv) {
    var g = el('div', 'subj-grid');
    lv.subjects.forEach(function (su) {
      /* المستوى بيتحدد لكل مادة لوحدها (عربي/إنجليزي/قرآن) — لو مش متظبط، بيمشي على مستوى الشاشة */
      var target = lv;
      var grp = groupOfSubject(su.id);
      var chosen = levelForGroup(grp);
      var alt = chosen && chosen.id !== lv.id ? subjectById(chosen, su.id) : null;
      var useSu = alt || su;
      if (alt) target = chosen;
      var gcount = gamesInSubject(useSu) + subjectLevelGames(target, useSu).length, l = lessonsInSubject(useSu);
      var scount = surahsInSubject(useSu), n = gcount + l + scount;
      var label = gcount ? plays(n) : (l ? (window.App && App.lessonCount ? App.lessonCount(l) : arNum(l) + ' درس') : (scount ? arNum(scount) + ' سورة' : 'قريبًا'));
      var a = el('a', 'subj-card ' + su.color,
        '<span class="sc-e">' + su.emoji + '</span>' +
        '<span class="sc-t">' + su.name + '</span>' +
        '<span class="sc-s">' + label + '</span>' +
        (target.id !== lv.id ? '<span class="sc-lv">' + (target.short || target.name) + '</span>' : ''));
      var bks = useSu.books || [];
      a.href = (bks.length === 1) ? ('#/book/' + bks[0].id) : ('#/subject/' + target.id + '/' + useSu.id);
      g.appendChild(a);
    });
    return g;
  }

  function bookCard(lv, su, bk) {
    var n = gamesOf(bk).length;
    var les = (bk.lessons || []).length;
    var surahs = (bk.surahs || []).length;
    var a = el('a', 'book-card' + (n ? '' : ' is-soon'));
    a.href = '#/book/' + bk.id;
    a.appendChild(el('div', 'bc-cover ' + bk.color, bk.emoji));
    var main = el('div', 'bc-main');
    main.appendChild(el('div', 'bc-name', bk.name));
    main.appendChild(el('div', 'bc-meta', bk.author + ' · ' + su.name));
    a.appendChild(main);
    /* كتاب فيه ألعاب بس (زي «أرقامي ٢») = كتاب أنشطة — يتكتب عليه كده بدل ما يبان فاضي */
    a.appendChild(el('div', 'bc-count' + (n || surahs || les ? '' : ' soon'),
      surahs ? arNum(surahs) + ' سورة'
        : (les ? (window.App && App.lessonCount ? App.lessonCount(les) : arNum(les) + ' درس') : (n ? 'أنشطة · ' + plays(n) : 'قريبًا'))));
    return a;
  }

  function bookList(lv, onlySubject) {
    var wrap = el('div', 'book-list'), n = 0;
    lv.subjects.forEach(function (su) {
      if (onlySubject && su.id !== onlySubject.id) return;
      (su.books || []).forEach(function (bk) { wrap.appendChild(bookCard(lv, su, bk)); n++; });
    });
    if (!n) {
      var soon = el('div', 'soon-card');
      soon.appendChild(el('div', 'big', '📚'));
      soon.appendChild(el('h3', null, 'الكتب جاية'));
      soon.appendChild(el('p', null, 'أول ما يتضاف كتاب هنا، ألعابه هتظهر في نفس اللحظة.'));
      wrap.appendChild(soon);
    }
    return wrap;
  }

  function extrasBlock(lv) {
    var ex = lv.extras || [];
    if (!ex.length) return el('div');
    var wrap = el('div');
    wrap.appendChild(el('h2', 'section-title', '➕ إضافات'));
    wrap.appendChild(el('p', 'sub', 'كتب برة المنهج — مش جزء من تسلسل المستوى.'));
    var list = el('div', 'book-list');
    ex.forEach(function (bk) {
      var n = (bk.games || []).length, les = (bk.lessons || []).length;
      var a = el('a', 'book-card' + (n || les ? '' : ' is-soon'));
      a.href = '#/book/' + bk.id;
      a.appendChild(el('div', 'bc-cover ' + bk.color, bk.emoji));
      var main = el('div', 'bc-main');
      main.appendChild(el('div', 'bc-name', bk.name));
      main.appendChild(el('div', 'bc-meta', bk.author + ' · ' + bk.term));
      a.appendChild(main);
      a.appendChild(el('div', 'bc-count' + (n || les ? '' : ' soon'),
        les ? (window.App && App.lessonCount ? App.lessonCount(les) : arNum(les) + ' درس') : (n ? plays(n) : 'قريبًا')));
      list.appendChild(a);
    });
    wrap.appendChild(list);
    return wrap;
  }

  function surahList(bk) {
    var wrap = el('div');
    wrap.appendChild(el('h2', 'section-title', '📖 السور المقررة'));
    var list = el('div', 'surah-list');
    bk.surahs.forEach(function (nm, i) {
      var data = (window.SURAHS || {})[nm];
      var row = el(data ? 'a' : 'div', 'surah-row' + (data ? '' : ' is-soon'));
      if (data) { row.href = '#/sura/' + data.n; }
      row.appendChild(el('span', 'sr-n', arNum(i + 1)));
      row.appendChild(el('span', 'sr-t', 'سورة ' + nm));
      row.appendChild(el('span', 'sr-go', data ? ayahWord(data.ayahs.length) : 'قريبًا'));
      list.appendChild(row);
    });
    wrap.appendChild(list);
    wrap.appendChild(el('p', 'sub', 'المصدر: توزيع الأزهر الشريف لمرحلة رياض الأطفال — بترتيب التحفيظ.'));
    return wrap;
  }

  /* ---------- صفحة السورة ---------- */
  S.sura = function (n) {
    var s = el('section', 'screen');
    /* v1034: لو SURAHS لسه ماوصلتش (سباق تحميل أو Service Worker قديم)،
       الشاشة كانت بتطلع فاضية أو ترجع للرئيسية. بنستنى ونعيد الرسم. */
    if (!window.SURAHS || !Object.keys(window.SURAHS).length) {
      var wait = el('div', 'sura-wait', 'بنجهّز السورة…');
      wait.style.cssText = 'padding:40px 20px;text-align:center;font-weight:700';
      s.appendChild(wait);
      try {
        window.__suraWait = (window.__suraWait || 0) + 1;
        if (window.__suraWait <= 25) {
          setTimeout(function () {
            try { if (String(location.hash).indexOf('/sura/') >= 0) window.dispatchEvent(new Event('hashchange')); } catch (eW) {}
          }, 220);
        }
      } catch (eW2) {}
      return s;
    }
    var found = null, name = '';
    var all = window.SURAHS || {};
    Object.keys(all).forEach(function (k) { if (String(all[k].n) === String(n)) { found = all[k]; name = k; } });
    if (!found) return S.home();
    /* v1034: نفس السورة بنصين في تطبيق واحد غلط. النص المعتمد من المراجع
       (الإملائي) هو الافتراضي؛ والبسملة سطر لوحدها في غير الفاتحة. */
    var _approved = null;
    try { _approved = (window.PRE_SURAH_TEXT || []).filter(function (x) { return x.name === name; })[0] || null; } catch (eAp) {}
    s.appendChild(crumbs([
      { label: 'عالم حمزة', href: '#/home' },
      { label: 'قرآن كريم' }
    ]));
    var head = el('div', 'sura-head');
    head.appendChild(el('div', 'sh-name', 'سورة ' + name));
    head.appendChild(el('div', 'sh-meta', ayahWord(_approved ? _approved.ayahs.length : found.ayahs.length) + ' · سورة رقم ' + arNumTo(found.n)));

    var repeat = el('button', 'btn sun wide', '🎧 اسمع وكرّر آية آية');
    repeat.type = 'button';
    repeat.style.display = 'none';
    head.appendChild(repeat);
    var repHint = el('div', 'rep-hint', '');
    head.appendChild(repHint);
    var nextBtn = el('button', 'btn coral wide', 'اللي بعدها ✅');
    nextBtn.type = 'button';
    nextBtn.style.display = 'none';
    head.appendChild(nextBtn);
    s.appendChild(head);

    var _ayahs = _approved ? _approved.ayahs : found.ayahs;
    if (_approved && !_approved.basmalaIsAyah1 && window.PRE_SURAH_BASMALA) {
      var _bm = el('div', 'blk blk-basmala');
      _bm.appendChild(el('div', 'blk-txt', window.PRE_SURAH_BASMALA));
      s.appendChild(_bm);
    }
    var box = el('div', 'ayahs');
    _ayahs.forEach(function (txt, i) {
      var line = el('div', 'ayah');
      line.appendChild(el('span', 'ay-t', txt));
      line.appendChild(el('span', 'ay-n', arNumTo(i + 1)));
      box.appendChild(line);
    });
    s.appendChild(box);

    /* ---- جلسة التكرار: آية آية، والطفل يكرر ورا الشيخ ---- */
    var rep = { on: false, i: 0 };

    function clearNow() {
      Array.prototype.forEach.call(box.children, function (c) { c.classList.remove('is-now'); });
    }
    function step(i) {
      rep.i = i;
      Array.prototype.forEach.call(box.children, function (c, k) { c.classList.toggle('is-now', k === i); });
      var cur = box.children[i];
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
      repHint.textContent = 'اسمع الآية ' + arNum(i + 1) + ' وكرّر ورا الشيخ';
      if (!window.SuraAudio) return;
      SuraAudio.playAyah(found.n, i + 1, null, function () {
        if (!rep.on || rep.i !== i) return;
        repHint.textContent = 'دورك — قول الآية ' + arNum(i + 1) + ' بصوت عالي';
      });
    }
    repeat.onclick = function (e) {
      e.preventDefault();
      if (!rep.on) {
        rep.on = true;
        repeat.textContent = '⏹ وقّف التكرار';
        nextBtn.style.display = '';
        step(0);
        return;
      }
      rep.on = false;
      repeat.textContent = '🎧 اسمع وكرّر آية آية';
      repHint.textContent = '';
      nextBtn.style.display = 'none';
      try { if (window.SuraAudio) SuraAudio.stop(); } catch (eSA) {}
      clearNow();
    };
    nextBtn.onclick = function (e) {
      e.preventDefault();
      if (!rep.on) return;
      if (window.Praise) Praise.show();
      if (rep.i + 1 < found.ayahs.length) {
        step(rep.i + 1);
        return;
      }
      rep.on = false;
      repeat.textContent = '🎧 اسمع وكرّر آية آية';
      nextBtn.style.display = 'none';
      repHint.textContent = 'برافو! خلّصت سورة ' + name;
      clearNow();
    };

    var testBtn = el('button', 'btn ghost wide', '🧠 اختبر حفظك');
    testBtn.type = 'button';
    s.appendChild(testBtn);

    var testing = false, shown = 1;
    function render() {
      Array.prototype.forEach.call(box.children, function (el2, i) {
        el2.style.display = (!testing || i < shown) ? '' : 'none';
      });
      testBtn.textContent = testing ? ('🧠 اكشف الآية اللي بعدها (' + arNum(shown) + '/' + arNum(found.ayahs.length) + ')') : '🧠 اختبر حفظك';
    }
    testBtn.onclick = function () {
      if (!testing) { testing = true; shown = 1; render(); return; }
      if (shown < found.ayahs.length) { shown++; }
      else { testing = false; }
      render();
    };
    s.appendChild(el('p', 'sub ay-src', 'النص بالرسم العثماني — المصدر: Quran.com API (نسخة uthmani)، ومفيش أي تعديل على النص. الصوت لسه مش متضاف.'));
    return s;
  };

  function gamesGrid(book) {
    var list = gamesOf(book);
    var g = el('div', 'game-grid');
    list.forEach(function (gm) {
      var a = el('a', 'game-card ' + gm.color,
        '<span class="g-emoji">' + (window.gameIcon ? gameIcon(gm.key) : '') + '</span><span class="g-name">' + gm.name +
        '</span><span class="g-desc">' + gm.desc + '</span>');
      a.href = '#/game/' + gm.key;
      g.appendChild(a);
    });
    return g;
  }

  function gameCards2(list) {
    var g = el('div', 'game-grid');
    list.forEach(function (gm) {
      var a = el('a', 'game-card ' + gm.color,
        '<span class="g-emoji">' + (window.gameIcon ? gameIcon(gm.key) : '') + '</span><span class="g-name">' + gm.name +
        '</span><span class="g-desc">' + gm.desc + '</span>');
      a.href = '#/game/' + gm.key;
      g.appendChild(a);
    });
    return g;
  }

  /* ---------- دروس «دين وآداب» ---------- */
  function surahsInSubject(su) {
    var n = 0;
    (su.books || []).forEach(function (b) { n += (b.surahs || []).length; });
    return n;
  }

  function lessonsInSubject(su) {
    var n = 0;
    (su.books || []).forEach(function (b) { n += (b.lessons || []).length; });
    return n;
  }

  function lessonList(bk, subjectId) {
    var wrap = el('div', 'dars-list');
    /* الترتيب المعتمد في المنهج هو `order` مش ترتيب الملف — «دَال» كان بيطلع في مكان غلط */
    /* كتاب حروف: الترتيب الصح هو ترتيب الأبجدية (أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي).
       `order` في بعض الكتب كان مبعوج (أ ب م ح ج خ ت …) وحروف زيادة (ث ذ ر) كانت بتنزل آخر الكتاب. */
    /* نفس التطبيع اللي في _arRank — قبل كده الحرف كان بيتطبّع لـ«ا» والقايمة
       فيها «أ»، فالألف ماكانتش بتتلاقى وترتيبها ٩٩٩ = آخر القايمة. */
    var ARORD = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647');
    function _arRank(l) {
      var ch = (l && l.letter) ? String(l.letter) : '';
      ch = ch.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647');
      var i = ARORD.indexOf(ch.charAt(0));
      return (i >= 0) ? i : ((l && l.order != null) ? 100 + (+l.order) : 999);
    }
    var _allLetters = (bk.lessons || []).length > 1 && (bk.lessons || []).every(function (l) {
      return l && l.letter && String(l.letter).length === 1;
    });
    /* أقسام: دروس عليها `section` بتتحط في آخر الكتاب جوّه قسم باسمها (الهمزات وألف المد)
       — ترتيب الأبجدية كان بيدسّها بين الألف والباء فسطر «١–١٠ بترتيب الوزارة» يبقى غلط. */
    var _secOf = function (l) { return (l && l.section) ? String(l.section) : ''; };
    var _hasSec = (bk.lessons || []).some(function (l) { return !!_secOf(l); });
    if (_hasSec) {
      bk.lessons = bk.lessons.slice().sort(function (a, b) {
        var sa = _secOf(a) ? 1 : 0, sb = _secOf(b) ? 1 : 0;
        if (sa !== sb) return sa - sb;
        if (sa && sb) return ((+a.order || 999) - (+b.order || 999));
        return _arRank(a) - _arRank(b);
      });
    } else if (_allLetters) {
      bk.lessons = bk.lessons.slice().sort(function (a, b) { return _arRank(a) - _arRank(b); });
    } else if ((bk.lessons || []).some(function (l) { return l && l.order != null; })) {
      bk.lessons = bk.lessons.slice().sort(function (a, b) {
        var x = (a && a.order != null) ? +a.order : 999, y = (b && b.order != null) ? +b.order : 999;
        return x - y;
      });
    }
    /* سبب القفل مكتوب بالعربي للطفل/الأهل — مش قفل صامت */
    var _guard0 = { lessons: bk.lessons, subjectId: subjectId || null };
    var _firstLocked = null;
    bk.lessons.forEach(function (ls, i) {
      var done0 = !!state.learned['dars_' + ls.id];
      var p0 = (window.Unlock ? Unlock.lessonLock(_guard0, i) : (i > 0 ? bk.lessons[i - 1] : null));
      if (window.Unlock && !p0) p0 = null;
      /* v972: لو الدرس اللي قبله خلص فعلاً مفيش قفل — والنص المضلل مايظهرش */
      if (!_firstLocked && !done0 && p0 && !state.learned['dars_' + p0.id]) _firstLocked = { lesson: ls, prev: p0 };
    });
    if (_firstLocked) {
      wrap.appendChild(el('div', 'dars-locknote', 'الدرس بيفتح بعد اللي قبله: خلّص «' + _firstLocked.prev.title + '» الأول، وبعده يفتح «' + _firstLocked.lesson.title + '».'));
    }

    /* الترتيب بيتطبّق على سلسلة الحروف وسلسلة الأرقام بس (Unlock)،
       وباقي المواد مفتوحة. ومفتاح الأهل بيفتح كل حاجة. */
    var guard = { lessons: bk.lessons, subjectId: subjectId || null };
    /* الدرس اللي شارة «من هنا» بتتحط عليه: آخر درس واقف عنده، وإلا أول درس مفتوح
       لسه مخلصش. حساب واحد قبل اللوب — عشان تبقى شارة واحدة بس على الشاشة. */
    var _pinIdx = -1;
    try {
      var _last = (state && state.lastLesson && state.lastLesson.book === bk.id) ? +state.lastLesson.idx : -1;
      if (_last >= 0 && _last < bk.lessons.length && !state.learned['dars_' + bk.lessons[_last].id]) _pinIdx = _last;
      if (_pinIdx < 0) {
        for (var _pi = 0; _pi < bk.lessons.length; _pi++) {
          if (!state.learned['dars_' + bk.lessons[_pi].id]) { _pinIdx = _pi; break; }
        }
      }
    } catch (ePin) {}
    bk.lessons.forEach(function (ls, i) {
      var done = !!state.learned['dars_' + ls.id];
      var prev = (window.Unlock ? Unlock.lessonLock(guard, i) : (i > 0 ? bk.lessons[i - 1] : null));
      if (window.Unlock && !prev) prev = null;
      var locked = !done && !!prev;
      var a = el('a', 'dars-card ' + ls.color + (done ? ' done' : '') + (locked ? ' locked' : ''));
      a.setAttribute('data-ls-id', ls.id);
      a.href = locked ? '#/book/' + bk.id : '#/dars/' + bk.id + '/' + i;
      /* v973: أيقونة الدرس = صورة كلمة الدرس نفسها (أَسَد · بَطَّة) بدل إيموجي،
         ولو مفيش صورة: صورة الحرف. مفيش إيموجي ولا حرف لاتيني في البلاطة. */
      var _dcIcon = '';
      try {
        var _pic = (window.IMG_IDS && IMG_IDS[ls.id]) ? ('assets/img/kg1/' + ls.id + '.webp') : '';
        if (!_pic && ls.letter) {
          var _cpNum = String(ls.letter).charCodeAt(0);
          if (_cpNum >= 0x0621 && _cpNum <= 0x064a) {
            _pic = 'assets/letters/glyph/' + _cpNum.toString(16) + '.png';
          }
        }
        if (_pic) _dcIcon = '<img class="dc-img' + (/_glyph|letters\/glyph/.test(_pic) ? ' dc-glyph' : '') + '" src="' + _pic + '" alt="" loading="lazy">';
        else if (ls.letter) _dcIcon = '<span class="dc-glyph-txt" style="font-weight:900;font-size:22px;line-height:1;color:#114B3A">' + String(ls.letter) + '</span>';
      } catch (eDC) {}
      if (!_dcIcon) _dcIcon = (window.SVGI ? SVGI('book', 24) : '');
      a.innerHTML = '<span class="dc-e">' + _dcIcon + '</span>' +
        '<span class="dc-main"><span class="dc-t' + (ls.kind === 'حرف' ? ' dc-letter' : '') + '">' + ls.title + '</span>' +
        '<span class="dc-k' + (ls.kind === 'حرف' ? ' dc-letter' : '') + '">' + (locked ? 'بعد «' + prev.title + '»' : ls.kind) + '</span></span>' +
        '<span class="dc-n">' + (locked ? '🔒' : done ? '✅' : arNum(i + 1)) + '</span>';
      /* «من هنا»: بيحط الدرس ده بداية الطفل — الرئيسية بعدها بتقول «كمّل من حيث ما وقفت» عليه */
      /* شارة «من هنا» على درس واحد بس: اللي الطفل واقف عنده، وإلا أول درس
         لسه مخلصش. (كانت بتظهر على كل درس مفتوح = كارتين وأكتر.) */
      if (!locked && i === _pinIdx) {
        var pin = el('span', 'dc-pin', 'من هنا');
        pin.setAttribute('role', 'button');
        pin.setAttribute('tabindex', '0');
        pin.setAttribute('aria-label', 'ابدأ من درس ' + ls.title);
        pin.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          state.lastLesson = { book: bk.id, idx: i };
          App.save();
          if (App.toast) App.toast('هنبدأ من «' + ls.title + '»');
          return false;
        }, false);
        a.appendChild(pin);
      }
      if (locked) {
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          a.classList.remove('is-shake');
          /* نقرأ الـreflow عشان الأنيميشن يشتغل تاني لو الطفل دوس مرتين */
          void a.offsetWidth;
          a.classList.add('is-shake');
          setTimeout(function () { a.classList.remove('is-shake'); }, 500);
          try {
            if (window.Sound && Sound.sfx) (Sound.sfx.lock || Sound.sfx.tap || function () {})();
          } catch (e) {}
          try { if (window.App && App.toast) App.toast('خلص «' + prev.title + '» الأول 💪'); } catch (e) {}
          return false;
        }, false);
      }
      wrap.appendChild(a);
    });
    /* عنوان القسم (الهمزات وألف المد) بيتدرج قبل أول كارت بتاعه — بعد ما الكروت تتبني.
       الإدراج جوّه اللوب كان بيحطّ العنوان فوق الأبجدية كلها. */
    try {
      var _seenSec = '';
      for (var _si = 0; _si < bk.lessons.length; _si++) {
        var _s2 = _secOf(bk.lessons[_si]);
        if (!_s2 || _s2 === _seenSec) continue;
        _seenSec = _s2;
        var _c2 = wrap.querySelector('[data-ls-id="' + bk.lessons[_si].id + '"]');
        if (_c2 && _c2.parentNode) _c2.parentNode.insertBefore(el('h3', 'section-title sec-h', _s2), _c2);
      }
    } catch (eSec) {}
    return wrap;
  }

  function sayBtn(text, key) {
    var b = el('button', 'say-btn', '🔊');
    b.type = 'button';
    b.setAttribute('aria-label', 'اسمع');
    /* مفتاح الجملة بنفس نظام voice.js: sentence-<النص من غير تشكيل>.
       الزرار بيظهر بس لو الكليب موجود فعلًا في الفهرس — عشان مفيش زرار ميّت
       ومفيش صوت وهمي. أول ما الكليب يتولد، الزرار بيظهر لوحده. */
    var k = key;
    if (!k && text && window.Voice && Voice.has) {
      var sk = 'sentence-' + String(text).replace(/[\u064B-\u0652\u0670]/g, '');
      if (Voice.has(sk)) k = sk;
    }
    if (k && window.Voice) { Voice.bind(b, k); return b; }
    b.style.display = 'none';
    return b;
  }

  /* كارت الشرح للطفل: سطر واحد بس في المرة، إيموجي + كلام قصير،
     والنص الأصلي الكامل مستخبي ورا زرار صغير للكبير */
  function kidLines(b) {
    var w = el('div', 'blk blk-kid');
    w.setAttribute('dir', 'rtl');
    var lines = b.lines || [];
    var i = 0;
    var row = el('div', 'kid-row');
    var em = el('div', 'kid-emoji', lines.length ? lines[0][0] : '📖');
    var tx = el('div', 'kid-text', lines.length ? lines[0][1] : '');
    row.appendChild(em); row.appendChild(tx);
    w.appendChild(row);
    var next = el('button', 'btn coral wide kid-next', 'التالي ←');
    next.type = 'button';
    function paint() {
      em.textContent = lines[i][0];
      tx.textContent = lines[i][1];
      next.style.display = (i >= lines.length - 1) ? 'none' : '';
    }
    next.onclick = function (e) {
      e.preventDefault();
      if (i < lines.length - 1) { i++; paint(); }
    };
    if (lines.length > 1) w.appendChild(next);
    var full = el('button', 'kid-full', '📖 النص للكبير');
    full.type = 'button';
    var box = el('p', 'kid-full-txt', b.x);
    box.style.display = 'none';
    full.onclick = function (e) {
      e.preventDefault();
      var on = box.style.display === 'none';
      box.style.display = on ? '' : 'none';
      full.textContent = on ? '✖ اقفل النص' : '📖 النص للكبير';
    };
    w.appendChild(full);
    w.appendChild(box);
    w.appendChild(sayBtn(b.x, window.__lsKeys || null));
    return w;
  }

  /* يقسّم نص السورة لخطوات: كل خطوة فيها عدد آيات محدد */
  /* علامة ۝+الرقم في النصوص كانت مكتوبة **قبل** الآية، والصح إنها تيجي بعدها.
     بنعيد ترتيبها مرة واحدة هنا: كل رقم بيتنقل لآخر الآية اللي بيعنيه. */
  function fixAyahMarks(t) {
    if (!t) return t;
    var MARKRE = /\u06DD([\u0660-\u0669]+)|\uFD3F([\u0660-\u0669]+)\uFD3E/g;
    var all = [], m;
    while ((m = MARKRE.exec(t))) all.push({ index: m.index, len: m[0].length, num: m[1] || m[2] });
    if (!all.length) return t;
    var before = t.slice(0, all[0].index);
    /* الرقم مكتوب قبل الآية (﴿١﴾ أو ۝١ في الأول) ولا بعدها؟ */
    var prefixStyle = /^\s*$/.test(before) || /\n\s*$/.test(before);
    var out;
    if (prefixStyle) {
      out = before;                                  /* البسملة (أو أي نص قبل أول رقم) تفضل زي ما هي */
      for (var i = 0; i < all.length; i++) {
        var stop = (i + 1 < all.length) ? all[i + 1].index : t.length;
        var seg = t.slice(all[i].index + all[i].len, stop).replace(/[ \t]+$/, '');
        if (!seg.trim()) continue;
        out += seg.replace(/^\s+/, '') + ' \u06DD' + all[i].num + ' ';
      }
    } else {
      out = ''; var last = 0;
      for (var j = 0; j < all.length; j++) {
        var seg2 = t.slice(last, all[j].index).replace(/[ \t]+$/, '');
        out += seg2 + ' \u06DD' + all[j].num + ' ';
        last = all[j].index + all[j].len;
      }
      out += t.slice(last);
    }
    return out.replace(/[ \t]{2,}/g, ' ').replace(/\n{2,}/g, '\n').trim();
  }
  function ayahChunks(txt, per) {
    txt = fixAyahMarks(txt);
    var marks = [], re = /\u06DD[\u0660-\u0669]+|\uFD3F[\u0660-\u0669]+\uFD3E/g, m;
    while ((m = re.exec(txt))) marks.push(m.index + m[0].length);
    if (!marks.length) return [txt];
    var out = [], start = 0, count = 0;
    for (var i = 0; i < marks.length; i++) {
      count++;
      if (count === per) { out.push(txt.slice(start, marks[i]).trim()); start = marks[i]; count = 0; }
    }
    if (start < txt.length) out.push(txt.slice(start).trim());
    /* مسافة غير فاصلة قبل علامة الآية عشان الرقم ما ينزلش سطر لوحده */
    return out.map(function (c) {
      /* علامة نهاية الآية ۝ + الرقم في وحدة واحدة (ما تتفرقش على سطرين) */
      return c.replace(/\uFD3F([\u0660-\u0669]+)\uFD3E/g, '<span class="ayah-num">\u06DD$1</span> ')
              .replace(/\s+\u06DD/g, '\u00A0\u06DD');
    });
  }
  function blockEl(b, aud) {
    if (b.t === 'p') {
      if (b.lines && b.lines.length) return kidLines(b);
      var p = el('div', 'blk blk-p');
      p.appendChild(el('p', null, b.x));
      p.appendChild(sayBtn(b.x));
      return p;
    }
    if (b.t === 'basmala') {
      /* البسملة سطر لوحدها قبل الآية ١، من غير رقم آية */
      var bs = el('div', 'blk blk-basmala');
      bs.appendChild(el('div', 'blk-txt', b.x));
      return bs;
    }
    if (b.t === 'verse' || b.t === 'hadith') {
      var v = el('div', 'blk ' + (b.t === 'verse' ? 'blk-verse' : 'blk-hadith'));
      if (b.ref && !b.noRef) v.appendChild(el('div', 'blk-ref', b.ref));
      v.appendChild(el('div', 'blk-txt', b.t === 'verse' ? fixAyahMarks(b.x) : b.x));
      if (b.t === 'verse') v.querySelector('.blk-txt').style.whiteSpace = 'pre-line';
      /* نص قرآني: مفيش صوت ومفيش TTS — الصوت بيتضاف بس من مصدر مرخّص أو تسجيل أمين */
      if (b.t !== 'verse') v.appendChild(sayBtn(b.x));
      return v;
    }
    if (b.t === 'lines') {
      var l = el('div', 'blk blk-lines');
      /* أشكال الحرف بتكبر بالتدريج: الحرف المفرد كبير، والتكرار وسط، والاسم أصغر —
         قبل كده التلاتة كانوا بمقاس واحد فالكارت كان بيبان «شرطة صغيرة». */
      b.x.forEach(function (line, li) {
        var ln = el('div', 'bl-line', line);
        ln.style.fontSize = (li === 0 ? '44px' : li === 1 ? '30px' : '22px');
        ln.style.lineHeight = (li === 0 ? '1.5' : '1.6');
        l.appendChild(ln);
      });
      l.appendChild(sayBtn(b.x.join(' . ')));
      return l;
    }
    if (b.t === 'list') {
      var w = el('div', 'blk blk-list');
      if (b.title) w.appendChild(el('h3', null, b.title));
      var ol = el('ol');
      b.items.forEach(function (it) { ol.appendChild(el('li', null, it)); });
      w.appendChild(ol);
      w.appendChild(sayBtn(b.title + '. ' + b.items.join('. ')));
      return w;
    }
    if (b.t === 'words') {
      var ww = el('div', 'blk blk-words');
      if (b.title) ww.appendChild(el('h3', null, b.title));
      var chips = el('div', 'word-chips');
      b.items.forEach(function (it) {
        var ch = el('span', 'wchip', it);
        chips.appendChild(ch);
      });
      ww.appendChild(chips);
      ww.appendChild(sayBtn(b.say || b.items.join(' . ')));
      return ww;
    }
    if (b.t === 'cards') {
      var g = el('div', 'adab-grid');
      b.items.forEach(function (it) {
        var c = el('div', 'adab-card' + (it.e ? '' : ' adab-deco'));
        /* أسماء الله وصفاته: مفيش إيموجي رمزي — زخرفة هندسية محايدة بس */
        if (it.e) { c.appendChild(el('span', 'ad-e', it.e)); }
        else { c.appendChild(el('span', 'ad-e ad-e-deco', ORNAMENT)); }
        c.appendChild(el('span', 'ad-x', it.x));
        c.appendChild(sayBtn(it.x));
        g.appendChild(c);
      });
      return g;
    }
    var tip = el('div', 'blk blk-tip');
    if (b.lines && b.lines.length) {
      var kl = kidLines(b);
      kl.classList.add('blk-tip');
      return kl;
    }
    tip.appendChild(el('p', null, b.x));
    tip.appendChild(sayBtn(b.x));
    return tip;
  }


  /* صورة الدرس التمهيدي — صورة واحدة لكل درس، باسم الدرس نفسه (pre-let-0 … pre-sur-5) */
  /* صور الحروف الموجودة فعلاً في img/pre — درس KG1 بياخد صورة الحرف نفسه لو موجودة */
  /* صورة الحرف — مربوطة بالحرف نفسه، فتشتغل في التمهيدي وكيجي١ وكيجي٢ */
  var LETTER_PIC_BY_CH = {
    '\u0623': 'pre-let-0', '\u0627': 'pre-let-0',            /* أ / ا — أسد */
    '\u0628': 'pre-let-1',                                   /* ب — بطة */
    '\u0645': 'pre-let-2',                                   /* م — موز */
    '\u062A': 'pre-let-3',                                   /* ت — تفاح */
    '\u0633': 'pre-let-4',                                   /* س — سمكة */
    '\u0646': 'pre-let-5',                                   /* ن — نجم */
    '\u062F': 'pre-let-6',                                   /* د — دجاجة */
    '\u0631': 'pre-let-7',                                   /* ر — رمّان */
    '\u062D': 'pre-let-8',                                   /* ح — حصان */
    '\u062C': 'pre-let-9',                                   /* ج — جمل */
    '\u062E': 'pre-let-10',                                  /* خ — خروف */
    '\u0644': 'pre-let-11',                                  /* ل — ليمون */
    '\u062B': 'pre-let-thaa',                                /* ث — ثعلب */
    '\u0630': 'pre-let-dhaal',                               /* ذ — ذرة */
    '\u0632': 'pre-let-zay',                                 /* ز — زرافة */
    '\u0634': 'pre-let-sheen',                               /* ش — شمس */
    '\u0635': 'pre-let-saad',                                /* ص — صقر */
    '\u0636': 'pre-let-daad',                                /* ض — ضفدع */
    '\u0637': 'pre-let-taa',                                 /* ط — طاووس */
    '\u0638': 'pre-let-zaa',                                 /* ظ — ظرف */
    '\u0639': 'pre-let-ain',                                 /* ع — عنب */
    '\u063A': 'pre-let-ghain',                               /* غ — غزال */
    '\u0641': 'pre-let-fa',                                  /* ف — فيل */
    '\u0642': 'pre-let-qaf',                                 /* ق — قمر */
    '\u0643': 'pre-let-kaf',                                 /* ك — كتاب */
    '\u0647': 'pre-let-heh', '\u0647\u0640': 'pre-let-heh',  /* ه / هـ — هلال */
    '\u0648': 'pre-let-waw',                                 /* و — وردة */
    '\u064A': 'pre-let-yaa', '\u0649': 'pre-let-yaa'         /* ي / ى — يد */
  };
  /* حرف الدرس: من بيانات الدرس نفسها (letter / game.trace) وإلا من العنوان */
  function lessonLetterOf(ls) {
    if (!ls) return null;
    if (ls.letter) return String(ls.letter);
    try { if (ls.game && ls.game.trace) return String(ls.game.trace); } catch (e) {}
    /* اسم الحرف كامل («الألف») — letterImg بتشيل «ال» وتاخد أول حرف */
    var t = String(ls.title || '');
    try { if (window.stripTashkeel) t = window.stripTashkeel(t); } catch (eT) {}
    var m = /^حرف\s+(\S+)/.exec(t);
    return m ? m[1] : null;
  }
  function preIll(ls, picId) {
    var fig = el('figure', 'pre-ill');
    var img = el('img');
    /* صور الحروف الـ٢٨ (assets/letters) بتربط بالحرف نفسه مش باسم الدرس */
    var ch = lessonLetterOf(ls);
    var letterSrc = null;
    try { if (window.letterImg) letterSrc = window.letterImg(ch); } catch (eL) { letterSrc = null; }
    img.src = letterSrc || ('img/pre/' + (picId || ls.id) + '.webp');
    if (letterSrc) { img.className = 'letter-img'; fig.classList.add('has-letter-img'); }
    img.alt = ls.title;
    img.setAttribute('width', '1200');
    img.setAttribute('height', '900');
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
    fig.appendChild(img);
    return fig;
  }

  /* زخرفة هندسية بسيطة (نجمة ثمانية) — ملهاش أي معنى رمزي */
  var ORNAMENT = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">' +
    '<path d="M12 2l2.4 5.1 5.1 2.4-5.1 2.4L12 17l-2.4-5.1L4.5 9.5l5.1-2.4z" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M12 22l-2.4-5.1L4.5 14.5l5.1-2.4L12 7l2.4 5.1 5.1 2.4-5.1 2.4z" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".55"/>' +
    '</svg>';

  /* ---------- زرار «قول الحرف» (مايك) ---------- */
  function micBtn(ch) {
    var b = el('button', 'btn purple wide mic-btn', '🎤 قول الحرف');
    b.type = 'button';
    if (!window.Mic || !Mic.supported()) { b.style.display = 'none'; return b; }
    var tries = 0;
    b.onclick = function (e) {
      e.preventDefault();
      if (b.disabled) return;
      b.disabled = true;
      var old = b.textContent;
      b.textContent = '🎤 اسمع… قول الحرف';
      if (window.Sound) Sound.unlock();
      try {
        if (navigator.permissions && navigator.permissions.query) {
          navigator.permissions.query({ name: 'microphone' }).then(function (st) {
            setDiag('إذن المايك: ' + st.state + (window.Mic && Mic.srAvailable() ? ' · التعرّف متاح' : ' · التعرّف مش متاح'));
          }).catch(function () { setDiag('إذن المايك: مش معروف' + (window.Mic && Mic.srAvailable() ? ' · التعرّف متاح' : ' · التعرّف مش متاح')); });
        } else {
          setDiag((window.Mic && Mic.srAvailable() ? 'التعرّف متاح' : 'التعرّف مش متاح') + ' · مفيش permissions API');
        }
      } catch (eDg) {}
      Mic.listen(ch).then(function (res) {
        b.disabled = false;
        if (res.ok) {
          b.textContent = '✅ برافو!';
          App.addStars(1);
          if (window.Praise) Praise.show();
          setTimeout(function () { b.textContent = old; }, 2200);
          return;
        }
        if (res.error === 'not-allowed' || res.error === 'service-not-allowed') {
          window.__micBlocked = true;
          wrap.classList.add('is-blocked');
          b.textContent = '🎤 المايك مقفول — اسمح له من المتصفح';
          setTimeout(function () { b.textContent = old; }, 2600);
          return;
        }
        tries++;
        /* المحاولة الغلط مبتعديش ومبتديش نجمة أبدًا — بنسهّل الطلب بس:
           بنقول الحرف ببطء وبنقرب الكلمة، والطفل يفضل يحاول. */
        if (tries >= 2) {
          b.textContent = '🎤 قول معايا بالراحة: ' + ch;
          try { if (window.Voice && Voice.slow) Voice.slow(ch); else if (window.Voice && Voice.say) Voice.say(ch); } catch (e) {}
          setTimeout(function () { b.textContent = old; }, 3000);
          return;
        }
        b.textContent = '🎤 قولها تاني يا بطل';
        setTimeout(function () { b.textContent = old; }, 2400);
      });
    };
    return b;
  }

  /* عنوان من غير تشكيل — أي مقارنة أو ريجيكس على العنوان لازم يمر من هنا.
     السبب: العنوان المشكّل («حَرْف ذ») كان بيكسر درس الحرف كله (خطوتين بدل ٥،
     من غير كارت حرف ولا مايك ولا ألعاب). */
  function plainTitle(t) {
    var s = String(t || '');
    try { if (window.stripTashkeel) s = window.stripTashkeel(s); } catch (e) {}
    return s;
  }

  function lessonLetter(ls) {
    /* الحرف من بيانات الدرس الأول — العنوان ممكن يبدأ بحرف تاني (هَمْزَة · وَاو بِهَمْزَة) */
    if (ls && ls.letter && String(ls.letter).length <= 2) return String(ls.letter);
    var m = /^حرف\s+(?:ال)?(.)/.exec(plainTitle(ls.title));
    if (m) return m[1];
    var m2 = /^Letter\s+([A-Za-z])/.exec(plainTitle(ls.title));
    if (m2) return m2[1];
    return null;
  }

  function plainOf(b) {
    if (b.t === 'lines') return b.x.join(' . ');
    if (b.t === 'list') return (b.title ? b.title + '. ' : '') + b.items.join('. ');
    if (b.t === 'cards') return b.items.map(function (i) { return i.x; }).join('. ');
    if (b.t === 'words') return (b.title ? b.title + '. ' : '') + b.items.join('. ');
    return b.x;
  }


  /* ---------- مخرج بديل دائم لو المايك مقفول أو مش موجود ----------
     ممنوع الطفل يقف في درس ومفيش زرار شغال على الشاشة. */
  function micSkipBtn(onUse) {
    /* التقدّم الأساسي بالإجابة الصح. المخرج ده بيظهر في حالة واحدة بس:
       الجهاز مفيهوش مايك أو المتصفح مش بيدعم السمع — عشان الدرس مايتقفلش خالص. */
    var b = el('button', 'btn ghost wide mic-skip', 'كمّل من غير مايك ←');
    /* التخطي مش من أول مرة — بعد ٣ محاولات بس */
    b.style.display = 'none';
    window.__micTries = 0;
    window.__micSkipShow = function () {
      window.__micTries = (window.__micTries || 0) + 1;
      if (window.__micTries >= 3) b.style.display = '';
    };
    b.type = 'button';
    b.style.display = 'none';
    b.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (typeof onUse === 'function') onUse();
    };
    b.__show = function (why) {
      b.style.display = '';
      b.classList.add('is-shown');
      b.textContent = why || 'كمّل من غير مايك ←';
    };
    return b;
  }
  /* المايك متاح؟ Web Speech + getUserMedia. لو أي واحد مش موجود، الطفل ميقدرش يتكلم */
  function micUsable() {
    try {
      if (!(window.Mic && Mic.supported && Mic.supported())) return false;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      return true;
    } catch (e) { return false; }
  }


  /* ---------- سهم إرشاد للمايك ----------
     بيظهر بعد ٤ ثواني لو الطفل مالمسش المايك، وبينطق مرة واحدة بس.
     لمس المايك = الطفل عرف: السهم يختفي. ولو رجع للخطوة تاني، العد يبدأ من جديد. */
  var micGuideSaid = {};
  var MIC_CLIP = 'assets/sounds/mic-guide-1.mp3';
  var SKIP_CLIP = 'assets/sounds/mic-guide-2.mp3';

  /* بيشغّل الكليب المسجّل مرة واحدة؛ لو ما اتحمّلش/ما اشتغلش، ينطق بالصوت الآلي بدلًا منه (مش الاتنين) */
  function playGuideClip(src, k, fallback) {
    if (micGuideSaid[k]) return;
    micGuideSaid[k] = true;
    try { if (window.Sound && Sound.isEnabled && !Sound.isEnabled()) return; } catch (e) {}
    var settled = false;
    function fail() { if (!settled) { settled = true; if (fallback) fallback(); } }
    try {
      var a = new Audio(src);
      a.preload = 'auto';
      window.__guideClip = src;
      window.__guideAudio = a;
      a.onerror = fail;
      var pr = a.play();
      if (pr && pr.then) { pr.then(function () { settled = true; }).catch(fail); }
      else { settled = true; }
    } catch (e) { fail(); }
  }

  var MIC_HAND = '<svg viewBox="0 0 80 96" aria-hidden="true" focusable="false">' +
    '<g fill="#F7C99B" stroke="#3E3226" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">' +
      '<rect x="8" y="8" width="18" height="56" rx="9" transform="rotate(-14 17 36)"/>' +
      '<rect x="22" y="44" width="44" height="46" rx="18"/>' +
      '<rect x="56" y="56" width="16" height="26" rx="8" transform="rotate(20 64 69)"/>' +
    '</g>' +
    '<g fill="#F7C99B" stroke="none">' +
      '<rect x="8" y="8" width="18" height="56" rx="9" transform="rotate(-14 17 36)"/>' +
      '<rect x="22" y="44" width="44" height="46" rx="18"/>' +
      '<rect x="56" y="56" width="16" height="26" rx="8" transform="rotate(20 64 69)"/>' +
    '</g>' +
    '<rect x="26" y="80" width="38" height="14" rx="7" fill="#FF4A2E" stroke="#3E3226" stroke-width="6"/>' +
  '</svg>';

  /* إيد بإصبع مرفوع على الزرار: بتنزل تلمس وتطلع، مع ripple ونبضة للزرار */
  function handOn(btn) {
    if (!btn) return null;
    btn.classList.add('mg-host');
    var h = el('div', 'mg-hand', MIC_HAND);
    var r = el('span', 'mg-ripple');
    btn.appendChild(h);
    btn.appendChild(r);
    return { hand: h, ripple: r, btn: btn };
  }

  function attachMicGuide(micWrap, skipBtn, sayText, key) {
    if (!micWrap) return null;
    var micBtn = micWrap.querySelector('.mic-round');
    var hMic = handOn(micBtn), hSkip = handOn(skipBtn);
    var timer = null, touched = false, wasVis = false, blocked = false;
    function hide() {
      micWrap.classList.remove('mg-on');
      if (hMic) { hMic.hand.classList.remove('is-on'); hMic.btn.classList.remove('mg-pulse'); }
      if (hSkip) { hSkip.hand.classList.remove('is-on'); hSkip.btn.classList.remove('mg-pulse'); }
    }
    function say(text, k) {
      if (micGuideSaid[k]) return;          /* مرة واحدة بس — مش كل شوية */
      micGuideSaid[k] = true;
      try { if (window.Speak) Speak.arabic(text); } catch (e) {}
    }
    function smooth() {
      try { return (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth'; } catch (e) { return 'auto'; }
    }
    function show() {
      if (blocked) {
        hide();
        if (hSkip) { hSkip.hand.classList.add('is-on'); hSkip.btn.classList.add('mg-pulse'); }
        if (skipBtn) { try { skipBtn.scrollIntoView({ block: 'center', behavior: smooth() }); } catch (e) {} }
        playGuideClip(SKIP_CLIP, key + '-skip', function () { say('اضغط هنا وكمّل', key + '-skip-say'); });
        return;
      }
      if (touched) return;
      if (hMic) { hMic.hand.classList.add('is-on'); hMic.btn.classList.add('mg-pulse'); micWrap.classList.add('mg-on'); }
      try { micWrap.scrollIntoView({ block: 'center', behavior: smooth() }); } catch (e) {}
      playGuideClip(MIC_CLIP, key + '-mic', function () { say('دوس على الزرار ده وقول: ' + sayText, key + '-mic-say'); });
    }
    function arm() {
      var vis = !!(micWrap.parentNode && micWrap.parentNode.offsetParent) || !!micWrap.offsetParent;
      clearTimeout(timer);
      if (!vis) { hide(); wasVis = false; return; }   /* الخطوة مش معروضة */
      if (!wasVis) { wasVis = true; touched = false; } /* رجع للخطوة: نعيد العد */
      if (touched) return;
      timer = setTimeout(show, 4000);
    }
    function stop() { touched = true; clearTimeout(timer); hide(); }
    micWrap.addEventListener('pointerdown', stop, true);
    micWrap.addEventListener('click', stop, true);
    document.addEventListener('micblocked', function () {
      blocked = true; clearTimeout(timer); show();
    });
    return { arm: arm, hide: hide, stop: stop };
  }

  /* وضع التشخيص: ?debug=1 أو دوسة مطولة (٨٠٠ms) على شعار التطبيق */
  try {
    document.addEventListener('pointerdown', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('header, .topbar, .brand, .logo, .app-logo') : null;
      if (!t) return;
      var timer = setTimeout(function () {
        try { localStorage.setItem('rodaty.debug', localStorage.getItem('rodaty.debug') === '1' ? '0' : '1'); } catch (e1) {}
        try { location.reload(); } catch (e2) {}
      }, 800);
      var cancel = function () { clearTimeout(timer); document.removeEventListener('pointerup', cancel); document.removeEventListener('pointercancel', cancel); };
      document.addEventListener('pointerup', cancel);
      document.addEventListener('pointercancel', cancel);
    }, true);
  } catch (eDbg) {}


  /* صوت السؤال: بنك «النص → الكليب» (all-required.json) وإلا كليب الحرف */
  function askClipFor(text, letter) {
    try {
      var want = String(text || '').replace(/\s+/g, ' ').trim();
      var play = function (k) {
        if (k && window.Voice) { try { Voice.play(k, {}); return true; } catch (e) {} }
        /* ممنوع كليب الحرف كـfallback: نصه «أَلِف . ا . أَسَد» — يعني بيقول
           إجابة السؤال لما مفيش كليب للسؤال. الصمت أهون من الإجابة. */
        return false;
      };
      if (window.__FINDQ) return play(window.__FINDQ[want]);
      fetch('assets/sounds/all-required.json?v=' + (window.ASSET_V || '1'))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var m = {};
          ((j && j.items) || []).forEach(function (it) { if (it && it.text && it.id) m[String(it.text).trim()] = it.id; });
          window.__FINDQ = m;
          play(m[want]);
        }).catch(function () { window.__FINDQ = {}; play(null); });
      return true;
    } catch (e) { return false; }
  }
  window.__askClipFor = askClipFor;

  /* ---------- كارت «كرّر ورايا» الموحّد ---------- */
  function micCard(targets, labelText, ariaLabel, onCorrect, extra) {
    extra = extra || {};
    function arNum2(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
    var wrap = el('div', 'mic-wrap');
    var mic = el('button', 'mic-round', MIC_SVG);
    mic.type = 'button';
    mic.id = 'micBtn';
    mic.setAttribute('data-testid', 'micBtn');
    mic.setAttribute('aria-label', ariaLabel || ('قول ' + labelText));
    var base = 'دوس على المايك وقول ' + labelText;
    var hint = el('div', 'mic-hint', base);
    /* مؤشر إن المايك فتح فعلًا: موجة بتتحرك مع الصوت + عدّاد ثانية */
    var live = el('div', 'mic-live');
    var wave = el('div', 'mic-wave');
    for (var bi = 0; bi < 7; bi++) wave.appendChild(el('i'));
    var sec = el('div', 'mic-sec', 'بسمعك…');
    live.appendChild(wave);
    live.appendChild(sec);
    var err = el('div', 'mic-err', '');
    err.style.display = 'none';
    /* سطر تشخيص للمرحلة التجريبية: بيفضل ظاهر تحت المايك ويقول آخر كود رجع من التعرّف */
    var last = el('div', 'mic-last', 'آخر نتيجة: —');
    last.setAttribute('dir', 'ltr');
    /* الحالة بالعربي للطفل — ممنوع إنجليزي على شاشته. الكود الخام بيفضل في data-last للاختبار. */
    var LAST_AR = {
      ok: 'سمعتك', nomatch: 'قربت', 'no-speech': 'مش سامعك', timeout: 'لسه',
      engine: 'المحرّك مش جاهز', network: 'النت قطع', 'not-allowed': 'المايك مقفول',
      'no-device': 'مفيش مايك', 'busy-device': 'المايك مشغول', insecure: 'محتاج https',
      'mic-blocked': 'المايك مقفول',
      unsupported: 'مفيش تعرّف', 'gum-failed': 'المايك ما فتحش', empty: 'مفيش صوت', busy: 'استنى شوية'
    };
    var _heardLine = null;
    function setLast(code) {
      var c = String(code || '');
      try { last.textContent = 'آخر نتيجة: ' + (LAST_AR[c] || (c ? 'حاول تاني' : '—')); } catch (e) {}
      try { last.setAttribute('data-last', c); } catch (eD) {}
      try { window.__micLast = c; } catch (e2) {}
    }
    /* صندوق الكلام المسموع: بيكتب اللي الطفل بيقوله لحظة بلحظة (interim) وبعده النهائي */
    /* سطر تشخيص صغير: كود خطأ التعرّف الفعلي + حالة إذن المايك */
    var diag = el('div', 'mic-diag', '');
    diag.style.display = 'none';
    var dp = { perm: '—', sr: '—', gum: '—', chars: '—' };
    /* تشخيص حي وقت التسجيل: المستوى الحالي والصوت المتراكم — صغير لكن باين */
    function bdiNum(n) { return '<bdi dir="ltr">' + String(n) + '</bdi>'; }
    function appVer() {
      try {
        var m = (document.querySelector('script[src*="sw.js"]') || {}).src || '';
        var r = /v=([a-z0-9]+)/i.exec(m);
        if (r) return r[1];
      } catch (e) {}
      try {
        var mm = document.querySelector('meta[name="app-ver"]');
        if (mm && mm.content) return String(mm.content).replace('hamza-', '');
        return (window.__APP_VER || 'v?');
      } catch (e2) { return 'v?'; }
    }
    var sendNow = el('button', 'btn ghost sm mic-send', 'ابعته ←');
    sendNow.type = 'button';
    sendNow.style.display = 'none';
    sendNow.onclick = function (e) {
      e.preventDefault();
      sendNow.style.display = 'none';
      try { if (window.AudioRec && AudioRec.stop) AudioRec.stop(); } catch (eSN) {}
      hint.textContent = 'بنبعت التسجيل…';
    };
    function liveDiag(v) {
      try {
        var S = (window.AudioRec && window.AudioRec.state) || {};
        if (!diagOn()) { diag.style.display = 'none'; return; }   /* ممنوع تشخيص على شاشة الطفل */
        diag.style.display = 'block';
        diag.setAttribute('dir', 'rtl');
        /* كل رقم جوّه <bdi> عشان ما يتقلبش ولا يروح الناحية الغلط */
        diag.innerHTML = 'نسخة ' + bdiNum(appVer()) + ' · مستوى الصوت ' + bdiNum(Math.round((v || 0) * 100) / 100) +
          ' · صوت ' + bdiNum(Math.round(S.voicedMs || 0)) + ' ملي ثانية';
        /* زرار إرسال يدوي لو التسجيل عدّى ٦ ثواني وما وقفش */
        if (S.busy && S.startedAt && (Date.now() - S.startedAt) > 6000) sendNow.style.display = '';
      } catch (e) {}
    }
    function diagOn() {
      try {
        if (/[?&]debug=1\b/.test((location.search || '') + '&' + (location.hash || ''))) return true;
        return localStorage.getItem('rodaty.debug') === '1';
      } catch (e) { return false; }
    }
    function paintDiag() {
      if (!diagOn()) { diag.style.display = 'none'; return; }
      diag.style.display = '';
      diag.textContent = 'إذن: ' + dp.perm + ' · SR: ' + dp.sr + ' · gUM: ' + dp.gum + ' · حروف: ' + dp.chars;
    }
    function setDiag(t) {
      var v = String(t || '').trim(); if (!v) return;
      var m;
      if (/^SR\.onerror=/.test(v)) dp.sr = v.replace('SR.onerror=', '');
      else if (/^getUserMedia=/.test(v)) dp.gum = v.replace('getUserMedia=', '');
      else if (/^إذن المايك: /.test(v)) dp.perm = v.replace('إذن المايك: ', '');
      else if ((m = /^نتيجة: (\d+)/.exec(v))) dp.chars = m[1];
      else if (v === 'سمعت صوتك') { heardVoice = true; }
      else dp.sr = v;
      paintDiag();
    }
    var heardBox = el('div', 'mic-heard', '');
    heardBox.style.display = 'none';
    function setHeard(t) { var v = String(t || '').trim(); if (!v) return; heardBox.style.display = ''; heardBox.textContent = 'سمعتك: ' + v; }
    var tries = 0, liveTimer = null, heardVoice = false;
    /* «اسمع نفسك»: بيشغّل آخر تسجيل حقيقي لصوت الطفل (مش صوت مولّد) */
    var selfPlay = el('button', 'btn ghost sm mic-self', '🔊 اسمع نفسك');
    selfPlay.type = 'button';
    selfPlay.style.display = 'none';
    /* مفيش «اسمع نفسك» تاني على الشاشة: نشيل أي زرار بنفس النص في نفس الخطوة */
    function dedupeSelf() {
      try {
        var host = (wrap.closest && wrap.closest('.step-card')) || wrap.parentNode || document;
        [].forEach.call(host.querySelectorAll('button'), function (b) {
          if (b === selfPlay) return;
          var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
          if (/اسمع نفسك/.test(t)) b.style.display = 'none';
        });
        [].forEach.call(document.querySelectorAll('.vm-play'), function (x) { x.style.display = 'none'; });
      } catch (eDup) {}
    }
    dedupeSelf();
    setTimeout(dedupeSelf, 700);
    setTimeout(dedupeSelf, 2000);
    setTimeout(dedupeSelf, 3500);
    setTimeout(dedupeSelf, 6000);
    function hasRec() {
      try {
        if (window.AudioRec && AudioRec.hasRecording && AudioRec.hasRecording()) return true;
        return !!(window.Mic && Mic.hasRecording && Mic.hasRecording());
      } catch (e) { return false; }
    }
    selfPlay.onclick = function (e) {
      e.preventDefault();
      /* تسجيل السيرفر (AudioRec) الأول — هو اللي بيتسجل فعليًا في المسار الجديد */
      try {
        if (window.AudioRec && AudioRec.hasRecording && AudioRec.hasRecording()) {
          AudioRec.play().then(function (okPlay) {
            hint.textContent = okPlay ? 'اسمع نفسك 🎧' : 'مش قادر أشغّل التسجيل — جرّب تاني';
          });
          return;
        }
      } catch (eAP) {}
      if (window.Mic && Mic.playLast && Mic.playLast()) { hint.textContent = 'اسمع نفسك 🎧'; return; }
      hint.textContent = 'لسه مفيش تسجيل — دوس المايك الأول';
    };
    var said = el('button', 'btn ghost sm mic-said', 'قلتها');
    try { said.innerHTML = (window.SVGI ? SVGI('test', 15) : '') + ' قلتها'; } catch (eSd) {}
    said.type = 'button';
    /* «قلتها ✓» ظاهر من أول لحظة — على موبايلات كتير التعرّف مش شغال خالص،
       ومن غير الزرار ده الطفل بيتقفل عليه في الخطوة. مش بديل عن النجمة: من غيره مفيش نجمة. */
    said.style.display = '';
    /* «جرّب تاني»: لما المايك يرفض أو ما يسمعش — الطفل يدوس ويحاول من غير ما يفضل واقف */
    var retry = el('button', 'btn teal sm mic-retry', 'حاول مرة أخرى ↻');
    retry.type = 'button';
    retry.style.display = 'none';
    retry.onclick = function (e) { e.preventDefault(); retry.style.display = 'none'; mic.click(); };
    retry.style.display = 'none';
    /* «كمّل»: بيتظهر بس لما العطل تقني (محرّك/شبكة/إذن مايك) — الطفل يكمل من غير نجمة */
    var cont = el('button', 'btn ghost sm mic-cont', 'كمّل ←');
    cont.type = 'button';
    cont.style.display = 'none';
    cont.onclick = function (e) {
      e.preventDefault();
      cont.style.display = 'none';
      hint.textContent = 'تمام — نكمّل';
      if (onCorrect) onCorrect();
    };
    function techFail(show) { cont.style.display = show ? '' : 'none'; }
    var saidTimer = null;
    function showSaid() { try { if (said.parentNode !== wrap) wrap.appendChild(said); } catch (eS1) {} said.style.display = ''; }
    /* ممنوع يتخفي: الطفل محتاجه في أي لحظة (قرار أمين) */
    function hideSaid() { if (saidTimer) { clearTimeout(saidTimer); saidTimer = null; } said.style.display = ''; }
    /* مفيش زرار «حاول مرة أخرى» منفصل: المايك نفسه هو زرار المحاولة */
    function showErr(msg) { err.textContent = msg || ''; err.style.display = msg ? '' : 'none'; retry.style.display = 'none'; }
    function setLevel(v) {
      if (!heardVoice && (v || 0) > 0.02) { heardVoice = true; dp.gum = (dp.gum === '—' ? 'ok' : dp.gum); paintDiag(); }
      var bs = wave.children;
      for (var i = 0; i < bs.length; i++) {
        var h = 6 + Math.round((v || 0) * 26 * (0.45 + 0.55 * Math.abs(Math.sin((i + 1) * 1.1))));
        bs[i].style.height = h + 'px';
      }
    }
    /* سلسلة إغلاق واحدة: تتنفذ فور وصول أي نتيجة (نجاح/فشل) أو انتهاء المدة أو خروج */
    function closeMic() {
      try { if (window.AudioRec) AudioRec.stopAll(); } catch (e0) {}
      try { if (liveTimer) { clearInterval(liveTimer); liveTimer = null; } } catch (e1) {}
      try { if (saidTimer) { clearTimeout(saidTimer); saidTimer = null; } } catch (e2) {}
      try { if (window.__micWatch) { clearTimeout(window.__micWatch); window.__micWatch = null; } } catch (e3) {}
      try { if (softTimer) { clearTimeout(softTimer); softTimer = null; } } catch (e4) {}
      try { if (lateTimer) { clearTimeout(lateTimer); lateTimer = null; } } catch (e5) {}
      try { mic.classList.remove('is-listening'); } catch (e6) {}
      try { wrap.classList.remove('is-live'); } catch (e7) {}
      try { setLevel(0); } catch (e8) {}
      /* مفيش عنصر يفضل معلّق تحت المايك */
      try { live.style.display = 'none'; } catch (e9) {}
      try { sec.style.display = 'none'; } catch (e10) {}
      try { sendNow.style.display = 'none'; } catch (e11) {}
      try { mic.disabled = false; } catch (e12) {}
    }
    var softTimer = null, lateTimer = null;

    function stopLive() {
      if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
      wrap.classList.remove('is-live');
      setLevel(0);
    }
    said.onclick = function (e) {
      e.preventDefault();
      hideSaid();
      stopLive();
      showErr('');
      /* «قلتها ✓» يعدّي من غير ما يعرض أي نص — «سمعتك» للسمع الحقيقي بس */
      try { heardBox.style.display = 'none'; heardBox.textContent = ''; } catch (eHB) {}
      mic.disabled = false;
      mic.classList.remove('is-listening');
      /* بديل لما التعرّف مش متاح: بنكمّل، بس من غير نجمة — النجمة للسمع الحقيقي */
      hint.textContent = 'تمام — نكمّل';
      if (onCorrect) onCorrect();
    };
    /* سؤال واحد للسيرفر: عنده تفريغ صوت (whisper) ولا لأ؟ الرد بييجي في الخلفية،
       والقرار وقت الدوس — عشان الصفحة ماتستناش أي حاجة عند التحميل. */
    try { if (window.Asr && Asr.check) Asr.check(); } catch (eAsr0) {}
    /* v1040: ممنوع نسخّن المايك من غير دوسة. كروم بيرفض طلب getUserMedia من غير إيماءة،
       والطلب كان بيتزاحم مع طلبين تانيين لنفس الصفحة، والرفض كان بيتحسب «مش مسموح».
       بنسخّن بس لو الإذن متسجل «مسموح» خلاص. */
    try {
      if (window.Asr && Asr.warm) {
        if (navigator.permissions && navigator.permissions.query) {
          navigator.permissions.query({ name: 'microphone' }).then(function (st) {
            if (st && st.state === 'granted') { try { Asr.warm(); } catch (eW) {} }
          }).catch(function () {});
        }
      }
    } catch (eWarm) {}
    /* مسار السيرفر هو الافتراضي لما يكون فيه AudioRec — حتى لو /api/asr/health لسه ما ردّش
       أو قال false (كان بيرجع لـWeb Speech اللي مش شغال على موبايل أمين وبيعلّق للابد). */
    function srvAsr() { try { return !!(window.Asr && window.AudioRec); } catch (eAsr1) { return false; } }
    /* المايك ظاهر دايمًا — لو مفيش تعرّف ولا سيرفر، الطفل يدوس ويشوف «قلتها ✓» */
    if ((!window.Mic || !Mic.supported()) && !srvAsr()) {
      hint.textContent = 'المتصفح ده مش بيدعم التعرّف على الكلام';
      wrap.classList.add('is-nospeech');
      showErr('مفيش تعرّف على الكلام في المتصفح ده — دوس «قلتها ✓» ونكمّل من غير نجمة.');
      showSaid();
      mic.onclick = function (e) {
        e.preventDefault();
        /* مفيش تعرّف: ممنوع نقول للطفل إنه قالها صح. البديل الوحيد هو «قلتها ✓» */
        showErr('مفيش تعرّف على الكلام هنا — دوس «قلتها ✓» لو قلت ' + labelText + '.');
        showSaid();
        hint.textContent = 'مفيش تعرّف — استخدم «قلتها ✓»';
      };
      var typed = el('input', 'mic-typed');
      typed.type = 'text'; typed.dir = 'auto'; typed.setAttribute('autocapitalize', 'off');
      typed.placeholder = 'اكتب اللي قلته (اختياري)';
      typed.oninput = function () { setHeard(typed.value); };
      wrap.appendChild(mic); wrap.appendChild(hint); wrap.appendChild(err); wrap.appendChild(heardBox); wrap.appendChild(said); wrap.appendChild(typed); wrap.appendChild(diag);
      return wrap;
    }
    /* ===== إذن المايك =====
       الطلب بيتعمل من دوسة الطفل نفسها (إيماءة)، لأن كروم مابيعرضش نافذة السماح
       لطلب من غير إيماءة. وبنفرّق بين الحالات: مسموح / مرفوض دائم / النافذة اتقفلت
       من غير قرار / مفيش مايك / المايك مشغول. كل حالة ليها رسالة وطريق. */
    function permState() {
      try {
        if (navigator.permissions && navigator.permissions.query) {
          return navigator.permissions.query({ name: 'microphone' }).then(function (s) { return s && s.state ? s.state : 'unknown'; }).catch(function () { return 'unknown'; });
        }
      } catch (e) {}
      return Promise.resolve('unknown');
    }
    function ensureMic() {
      return permState().then(function (st) {
        if (st === 'granted') return true;
        if (st === 'denied') {
          window.__micDenied = true;
          showErr('المايك ممنوع للموقع ده. في كروم: دوس علامة القفل (أو أيقونة الشرطة) جنب العنوان ← أذونات الموقع ← الميكروفون ← سماح، وبعدها اعمل تحديث للصفحة. في سفاري على الآيفون: زرار «aA» في الشريط ← إعدادات الموقع ← الميكروفون ← سماح. بعد كده دوس المايك تاني — أو دوس «قلتها ✓» ونكمّل.');
          hint.textContent = 'محتاجين إذن المايك من إعدادات المتصفح';
          return false;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { hint.textContent = 'المتصفح ده مابيديش مايك'; return false; }
        /* prompt / unknown: الطلب من الدوسة نفسها عشان المتصفح يعرض نافذة السماح */
        return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st2) {
          try { if (st2 && st2.getTracks) st2.getTracks().forEach(function (t) { t.stop(); }); } catch (e0) {}
          return true;
        }).catch(function (err) {
          var n = (err && err.name) || '';
          return permState().then(function (after) {
            if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') {
              showErr('مفيش مايك في الجهاز ده — دوس «قلتها ✓» ونكمّل.');
              hint.textContent = 'مفيش مايك';
              /* مفيش مايك: لازم يبقى فيه طريق يعدّي — بنبلّغ الشاشة تفتح «كمّل من غير مايك» */
              try { document.dispatchEvent(new Event('micblocked')); } catch (eMB1) {}
              return false;
            }
            if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') {
              showErr('المايك مشغول في تطبيق تاني — اقفله وجرّب تاني.');
              hint.textContent = 'المايك مشغول';
              return false;
            }
            if (after === 'denied') {
              window.__micDenied = true;
              showErr('المايك مقفول للموقع ده من إعدادات المتصفح. من علامة القفل جنب العنوان: المايك ← سماح، وبعدها دوس المايك تاني.');
              hint.textContent = 'محتاجين إذن المايك من إعدادات المتصفح';
              /* إذن مرفوض: نفس المخرج — الطفل مايقفش مكانه */
              try { document.dispatchEvent(new Event('micblocked')); } catch (eMB2) {}
              return false;
            }
            /* النافذة اتقفلت من غير قرار — الزرار شغال، الطفل يدوس تاني ويختار «سماح» */
            showErr('لسه محتاجين إذن المايك — دوس المايك تاني واختار «سماح».');
            hint.textContent = 'دوس المايك واسمح';
            return false;
          });
        });
      });
    }
    mic.onclick = function (e) {
      e.preventDefault();
      if (mic.disabled) return;
      /* المايك يفتح في هدوء: نسكّت أي صوت، بما فيه تكة الزرار */
      try { if (window.SayNow) SayNow.stopAll(); } catch (eSil) {}
      mic.disabled = true;
      mic.classList.add('is-listening');
      wrap.classList.add('is-live');
      showErr('');
      hint.textContent = 'ردّد مع حمزة — بيسمعك… قول ' + labelText;
      var t0 = Date.now();
      var passed = false;
      /* مفيش عدّاد ثواني: الطفل ممكن يفهمه كأنه لازم يستنى. بنقول «بسمعك…» وخلاص */
      sec.textContent = 'بسمعك…';
      liveTimer = null;
      if (window.Sound) Sound.unlock();
      /* المسار: سيرفرنا لو متاح، وإلا التعرّف بتاع المتصفح */
      var SRV_ASR = srvAsr();
      var triedFallback = false;
      /* ممنوع أي صوت من هنا: دوسة المايك كانت بتنطق الكلمة («أسد») — ده كان سبب شكوى أمين.
         النطق بقى عند دخول الخطوة (دوسة «التالي»)، والتسجيل يبدأ فورًا. */
      if (saidTimer) clearTimeout(saidTimer);
      /* شبكة أمان: أي دوسة على المايك ليها رد فعل مرئي خلال ثانية،
         و«قلتها ✓» بيظهر لوحده بعد ٣ ثواني لو مفيش نتيجة */
      /* شبكة الأمان: «قلتها ✓» تظهر بعد ١٠ ثواني من غير نتيجة — مش ٣
         (٣ ثواني كانت بتفتح للطفل باب يعدّي المايك من غير ما ينطق) */
      saidTimer = setTimeout(showSaid, 10000);
      setTimeout(function () { if (said.style.display === 'none') showSaid(); }, 10200);
      /* ٦ ثواني من غير أي كلمة: نقول «مش سامع — دوس تاني» — والتقدم مفتوح برضه */
      softTimer = setTimeout(function () {
        if (passed || heardVoice || heardBox.textContent) return;
        heardBox.style.display = ''; heardBox.textContent = 'دوس المايك تاني';
      }, 12000);
      /* مفيش نجاح تلقائي: لو التعرّف ما رجّعش نتيجة، بنقول «جرّب تاني» — الطفل مش بيكسب
         نجمة على محاولة ما اتسمعتش. البديل الوحيد هو «قلتها ✓» وبيعدّي من غير نجمة. */
      lateTimer = setTimeout(function () {
        if (passed) return;
        setLast('timeout');
        if (!srvAsr() && !(window.Mic && Mic.srAvailable && Mic.srAvailable())) {
          showErr('المتصفح ده مش بيدعم التعرّف على الكلام — دوس «قلتها ✓» ونكمّل.');
          showSaid();
          hint.textContent = 'مفيش تعرّف على الكلام هنا';
          return;
        }
        hint.textContent = 'لسه ما سمعتكش — دوس المايك تاني وقول ' + labelText;
      }, 20000);
      heardVoice = false;
      var listenFn = (SRV_ASR && !triedFallback) ? function (t, o) { return window.Asr.listen(t, o); } : Mic.listen;
      /* v1040: الإذن يتطلب من الدوسة الأول — وبعدها التسجيل */
      ensureMic().then(function (okMic) {
        if (!okMic) {
          mic.disabled = false;
          mic.classList.remove('is-listening');
          stopLive();
          try { if (saidTimer) clearTimeout(saidTimer); } catch (eT0) {}
          showSaid();
          return;
        }
        startListen();
      });
      /* مؤشر إن المايك اتقفل فعلًا */
      function micClosed(okClosed) {
        try {
          var open = !!(window.AudioRec && AudioRec.active && AudioRec.active());
          hint.textContent = open ? 'المايك لسه مفتوح — بنقفله…' : (okClosed ? 'المايك اتقفل ✓' : 'المايك اتقفل');
        } catch (e) {}
      }
      /* أي محاولة لازم تطلع حكم: لو مفيش رد في ١٥ ثانية، بنقفل ونقول السبب صريح */
      if (window.__micWatch) { clearTimeout(window.__micWatch); window.__micWatch = null; }
      window.__micWatch = setTimeout(function () {
        if (passed) return;
        try { if (window.AudioRec) AudioRec.stopAll(); } catch (eSA) {}
        mic.disabled = false; mic.classList.remove('is-listening'); stopLive();
        setLast('no-answer');
        showErr('مفيش رد من السيرفر — دوس «جرّب تاني»، أو «كمّل» ونكمّل من غير نجمة.');
        hint.textContent = 'مفيش رد — المايك اتقفل';
        techFail(true); retry.style.display = '';
      }, 15000);
      function startListen() { listenFn(targets, {
        onLevel: function (v) { setLevel(v); liveDiag(v); },
        /* v961: النص المؤقت يظهر للطفل على طول وهو بيتكلم */
        onHeard: function (t) {
          var _s = String(t || '').trim();
          setDiag('نتيجة: ' + _s.length + ' حرف');
          try {
            if (!_heardLine) {
              _heardLine = el('div', 'mic-heard');
              _heardLine.setAttribute('dir', 'rtl');
              if (last && last.parentNode) last.parentNode.insertBefore(_heardLine, last);
              else if (hint && hint.parentNode) hint.parentNode.appendChild(_heardLine);
            }
            _heardLine.textContent = _s ? ('سمعتك: ' + _s) : 'سمعتك: …';
            _heardLine.style.display = '';
          } catch (eHL) {}
        },
        onDiag: setDiag,
        refKey: extra.refKey
      }).then(function (res) {
        closeMic();   /* المايك يقفل قبل ما «برافو» تظهر */
        micClosed(true);
        setLast((res && (res.ok ? 'ok' : (res.error || 'nomatch'))) || 'nomatch');
        if (hasRec()) { selfPlay.style.display = ''; }
        /* ممنوع نعرض «سمعتك» على نتيجة مرفوضة — ده اللي كان بيوري نص الهلوسة للطفل */
        try { if (res && res.ok && res.heard) setHeard(res.heard); } catch (eHd) {}
        if (res && res.ok) {
          passed = true;
          var _prP = null;
          hideSaid();
          showErr('');
          mic.classList.add('is-ok');
          hint.textContent = 'برافو! سمعتك';
          /* برافو بالصوت + نجمة + تقدّم — الطفل لازم يحس إنه قالها صح */
          try { if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good(); } catch (eG) {}
          try { if (window.Praise) _prP = Praise.show(); } catch (eP2) {}
          try { if (window.App && App.addStars) App.addStars(1); } catch (eSt) {}
          try { if (window.Mascot && Mascot.react) Mascot.react('win', 'برافو!'); } catch (eM) {}
          try {
        var lp = wrap.closest ? wrap.closest('.letter-page') : null;
        if (lp) lp.classList.add('is-mic-ok');
        /* «التالي» يظهر بعد النجاح — بنأكّده على الزرار نفسه كمان */
        var nx = (wrap && wrap.closest ? wrap.closest('.letter-page') : null) ? (wrap.closest('.letter-page').querySelector('.steps-next') || document.querySelector('.steps-foot .steps-next')) : document.querySelector('.steps-foot .steps-next');
        if (nx) nx.style.visibility = 'visible';
      } catch (eOk) {}
      /* نفس القاعدة: التقدّم بعد نهاية المدح اللي اتشغّل فوق، مش بعد ١١٠٠ms */
      if (onCorrect) {
        try {
          if (_prP && _prP.then) { var _fin = function () { onCorrect(); }; _prP.then(_fin, _fin); setTimeout(_fin, 7000); }
          else setTimeout(function () { onCorrect(); }, 1100);
        } catch (ePC) { setTimeout(function () { onCorrect(); }, 1100); }
      }
          setTimeout(function () { mic.classList.remove('is-ok'); }, 2600);
          return;
        }
        var e2 = (res && res.error) || 'nomatch';
        if (e2 === 'insecure') {
          setLast('insecure');
          showErr('الموقع لازم يفتح بـhttps عشان المايك يشتغل — افتح نفس اللينك بـhttps.');
          showSaid();
          hint.textContent = 'المايك محتاج https';
          retry.style.display = 'none';
          return;
        }
        if (e2 === 'not-allowed' || e2 === 'mic-blocked') {
          /* v1040: ممنوع __micBlocked (كان بيخفي زرار المايك بالـCSS فيقفل الطريق)
             وممنوع التعدية التلقائية: الطفل هو اللي يختار «قلتها ✓» أو «كمّل». */
          showErr('المايك مقفول. من إعدادات المتصفح اسمح للموقع بالمايك وبعدها دوس المايك تاني — أو دوس «قلتها ✓».');
          showSaid();
          hint.textContent = 'محتاجين إذن المايك';
          mic.disabled = false; mic.classList.remove('is-listening'); stopLive();
          try { retry.style.display = ''; } catch (eRtN) {}
          return;
        }
        if (e2 === 'no-device' || e2 === 'busy-device' || e2 === 'gum-failed') {
          showErr('مفيش مايك شغال — دوس «قلتها ✓» ونكمّل.');
          showSaid();
          retry.style.display = 'none';
          hint.textContent = 'المايك مش متاح';
          mic.disabled = false; mic.classList.remove('is-listening'); stopLive();
          return;
        }
        if (e2 === 'network') {
          showErr('التعرّف على الكلام محتاج إنترنت — دوس «قلتها ✓» ونكمّل.');
          showSaid();
          hint.textContent = 'مفيش إنترنت للتعرّف';
          mic.disabled = false; mic.classList.remove('is-listening'); stopLive();
          return;
        }
        if (e2 === 'unsupported') {
          showErr('المتصفح ده مش بيدعم التعرّف على الكلام — دوس «قلتها ✓» ونكمّل.');
          showSaid();
          retry.style.display = 'none';
          hint.textContent = 'مفيش تعرّف على الكلام هنا';
          return;
        }
        /* ما طابقش: بنشجّعه يعيد المحاولة — مفيش عقاب ومفيش تقدّم كدب.
           بعد ٣ محاولات بنفتح «قلتها ✓» كبديل (من غير نجمة) عشان مايتقفلش عليه. */
        tries++;
        if (hasRec()) selfPlay.style.display = '';
        var heardTxt = (res && res.heard) ? String(res.heard).trim() : '';
        /* no-speech: محاولة تلقائية واحدة تانية، وبعدها البديل الصادق «قلتها ✓» */
        if (e2 === 'no-speech' && tries < 2) {
          hint.textContent = 'لسه ما سمعتكش — بدوس تاني لوحدي…';
          setTimeout(function () { if (!passed) { try { mic.click(); } catch (eR2) {} } }, 700);
          return;
        }
        /* المايك هو اللي غلط: مفيش احتساب جولة، ومفيش «غلط» — نقول «مسمعتش» ونرجّع الطفل يحاول */
        /* near = السيرفر شاف الكلمة قريبة بس مش مطابقة (weak) — نفس مسار retry بالحرف:
           مفيش «غلط»، مفيش احتساب جولة، والطفل يعيد. */
        if (e2 === 'retry' || e2 === 'near') {
          var hv = (res && res.heard) ? String(res.heard).trim() : '';
          showErr('مسمعتش الكلمة كويس — دوس المايك وقولها تاني بصوت أوضح.');
          hint.textContent = hv ? ('سمعت «' + hv + '» — جرّب تاني') : ('دوس المايك وقول ' + labelText + ' تاني');
          try { retry.style.display = ''; } catch (eRt) {}
          /* كليب «حاول تاني» المسجّل (say-try-01..05 بنت/ولد) — كان موجود ومش مستخدم */
          try {
            var _nm = (window.KidName ? KidName() : '');
            var _girl = /تسنيم|سجدة|فاطمة|ملك|مريم|نور/.test(_nm);
            var _k = 'say-try-0' + Math.min(5, Math.max(1, tries)) + '-' + (_girl ? 'girl' : 'boy');
            if (window.Voice) Voice.play(_k, {});
            else if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
          } catch (eRt2) { try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (eRt2b) {} }
          if (tries >= 2) { try { showSaid(); } catch (eRt3) {} }
          return;
        }
        if (e2 === 'silent') {
          showErr('مش سامع أي صوت — قرّب من المايك ودوس تاني.');
          hint.textContent = 'دوس المايك وقول ' + labelText + ' بصوت واضح';
          retry.style.display = '';
          return;
        }
        if (e2 === 'empty' || e2 === 'bad_audio' || e2 === 'too_long') {
          showErr('الصوت ما وصلش للسيرفر — دوس المايك تاني.');
          hint.textContent = 'الصوت ما وصلش';
          retry.style.display = '';
          return;
        }
        /* عطل السيرفر أو المايك مش غلطة الطفل. قبل كده الحالة دي كانت بتنزل تحت
           لـ«مجبتش صوت» فالطفل يتقاله إنه ما اتكلمش والمشكلة في المحرك. */
        if (e2 === 'engine' || e2 === 'network' || e2 === 'timeout' || e2 === 'busy' ||
            e2 === 'no_ref' || e2 === 'insecure' || e2 === 'not-allowed' || e2 === 'mic-blocked') {
          showErr('فيه مشكلة في المايك أو السيرفر، مش في صوتك. قول للمعلمة أو الأهل، ونكمّل من «قلتها ✓».');
          hint.textContent = 'مشكلة تقنية مش غلطك';
          techFail(true);
          showSaid();
          return;
        }
        /* التسجيل نفسه ما فتحش (جهاز/إذن): بنجرّب مسار المتصفح كملاذ أخير — وبيفشل بهدوء لو مش متاح */
        if (SRV_ASR && (e2 === 'no-device' || e2 === 'busy-device' || e2 === 'gum-failed') && !triedFallback && window.Mic) {
          triedFallback = true;
          hint.textContent = 'بنجرّب طريقة تانية…';
          setTimeout(function () { try { mic.click(); } catch (eFb) {} }, 300);
          return;
        }
        if (e2 === 'no-device' || e2 === 'busy-device' || e2 === 'gum-failed') {
          showErr('المايك مش متاح على الجهاز ده. قول للمعلمة أو الأهل، ونكمّل من «قلتها ✓».');
          hint.textContent = 'المايك مش متاح';
          techFail(true);
          showSaid();
          return;
        }
        if (e2 === 'no-speech' || !heardTxt) {
          showErr('مجبتش صوت — دوس المايك وقول ' + labelText + ' تاني.');
          hint.textContent = 'دوس المايك وقول ' + labelText + ' بصوت واضح';
        } else {
          showErr('قربت! جرّب تاني — قول ' + labelText + ' بالراحة.');
          hint.textContent = 'سمعت «' + heardTxt + '» — جرّب تاني';
        }
        if (tries >= 3) showSaid();
        retry.style.display = '';
      }).catch(function () {
        closeMic();
        showErr('حصلت مشكلة في المايك — دوس «قلتها ✓» ونكمّل.');
        showSaid(); techFail(true);
      });
      }
    };
    /* الترتيب: التعليمة/السبب فوق، وبعدها المايك — عشان أي رسالة تبان فوق الزرار ومش تحته */
    wrap.appendChild(hint);
    wrap.appendChild(err);
    wrap.appendChild(last);
    wrap.appendChild(mic);
    wrap.appendChild(live);
    wrap.appendChild(heardBox);
    wrap.appendChild(said);
    /* قائمة صغيرة: «قلتها» و«اسمع نفسك» مش على الشاشة الرئيسية — زحمة على طفل ٤ سنين */
    /* زرار «⋯» اتشال من الـDOM خالص — كان بيبان للطفل كصندوق فاضي بتلات نقط */
    var moreRow = el('div', 'mic-more-row');
    moreRow.style.display = 'none';
    /* أهم سطر في اللوحة: رقم النسخة اللي الموبايل شغّال عليها */
    var verLine = el('div', 'mic-ver', '');
    try { verLine.textContent = 'نسخة ' + appVer(); } catch (eV) { verLine.textContent = 'نسخة v?'; }
    /* رقم النسخة كان بيطفو فوق زرار المايك في شاشة الطفل — ده نص مطوّرين.
       الرقم باقي في لوحة التشخيص (diag) وفي appVer()، ومش بيتعرض للطفل. */
    verLine.style.display = 'none';
    /* «قلتها ✓» مينفعش تتحبس جوه صف مخفي — لما زرار «⋯» اتشال من الـDOM، الزرار
       بقى جوه صندوق مخفي ومحدش يقدر يوصله. البديل الوحيد لو التعرّف مش شغال لازم يبان. */
    moreRow.appendChild(selfPlay);
    wrap.appendChild(moreRow);
    wrap.appendChild(cont);
    wrap.appendChild(sendNow);
    wrap.appendChild(diag);
    wrap.__closeMic = closeMic;   /* للخروج من الخطوة أو التنقّل أثناء التسجيل */
    /* العنوان لازم يبان: لو المحتوى أطول من المساحة، نرجّع التمرير لأول الخطوة */
    try {
      setTimeout(function () {
        var b = wrap.closest ? wrap.closest('.steps-body') : null;
        if (b) b.scrollTop = 0;
        var n = wrap.closest ? wrap.closest('.step-node') : null;
        if (n) n.scrollTop = 0;
        var host = wrap.parentNode;
        while (host && host !== document.body) { if (host.scrollTop) host.scrollTop = 0; host = host.parentNode; }
      }, 80);
    } catch (eTop) {}
    return wrap;
  }

  /* ---------- إيه اللي الطفل يكرّره في درس تمهيدي ---------- */
  function repeatTarget(ls) {
    var t = ls.title || '';
    var m = /^حرف\s+(.)/.exec(t);
    if (m) return { targets: m[1], label: 'الحرف', aria: 'قول الحرف' };
    m = /^رقم\s+\S+\s*·\s*(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim(), m[1].trim().replace(/^ال/, '')], label: 'الرقم', aria: 'قول الرقم' };
    m = /^لون\s+(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim(), m[1].trim().replace(/^ال/, '')], label: 'اللون', aria: 'قول اللون' };
    m = /^شكل\s+(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim(), m[1].trim().replace(/^ال/, '')], label: 'الشكل', aria: 'قول الشكل' };
    m = /^سورة\s+(.+)$/.exec(t);
    if (m) return { targets: ['سورة ' + m[1], m[1], m[1].replace(/^ال/, '')], label: 'اسم السورة', aria: 'قول اسم السورة' };
    m = /^Number\s+(\d+)\s*·\s*(.+)$/.exec(t);
    if (m) return { targets: [m[2].trim()], label: 'الرقم بالإنجليزي', aria: 'قول الرقم' };
    m = /^([A-Za-z][A-Za-z' ]*)\s*·\s*(.+)$/.exec(t);
    if (m) return { targets: [m[1].trim()], label: 'الكلمة بالإنجليزي', aria: 'قول الكلمة' };
    if (ls.say) return { targets: ls.say, label: 'الكلمة', aria: 'قول الكلمة' };
    if (ls.kind === 'مهارة يد') {
      var words = t.split(/\s+/).filter(function (w) { return w.length >= 3; })
        .map(function (w) { return w.replace(/^ال/, ''); });
      return { targets: [t].concat(words), label: 'الكلمة', aria: 'قول اسم المهارة' };
    }
    return null;
  }

  /* النجمة بتطلع لوحدها أول ما الطفل يخلص الدرس، مرة واحدة بس */
  function awardLesson(ls, levelId, btn, host, bookId, idx) {
    /* الدرس خلص: آخر خطوة تتعلّم خلصت عشان زرار «خلّص الدرس» يبقى مفعّل */
    if (host && host.querySelector) {
      var sw = host.querySelector('.steps');
      if (sw && sw.__finish) sw.__finish();
    }
    /* ممنوع نجمة قبل آخر خطوة — بس الزرار مايعدّيش بصمت.
       قبل كده لو مؤشر الخطوات مش على الأخيرة كان بيرجع من غير أي حاجة: الطفل
       يخلّص الدرس، الدرس مايتسجلش «متعلّم»، والدرس اللي بعده يفضل مقفول
       (البانر يفضل يقول «خلّص اللي قبله»). دلوقتي بنقفل الخطوات الناقصة ونكمّل. */
    try {
      var _swq = host && host.querySelector ? host.querySelector('.steps') : null;
      if (_swq && _swq.__cur && _swq.__len && _swq.__cur() < _swq.__len() - 1) {
        try { if (_swq.__finish) _swq.__finish(); } catch (eFin) {}
        try { if (_swq.__complete) for (var _si = 0; _si < _swq.__len(); _si++) _swq.__complete(_si); } catch (eCmp) {}
      }
    } catch (eSW) {}
    if (btn && btn.__done) return;      /* مرة واحدة بس لكل فتحة درس */
    if (btn) btn.__done = true;
    /* الإنجاز كله من نقطة واحدة — مفيش نجمة تانية لو الدرس متعلّم */
    if (App.awardDone) App.awardDone(ls.id);
    /* الزرار يتحوّل لحالة «خلصت ✓» مقفولة بدل ما يختفي */
    if (btn) {
      btn.textContent = 'خلصت ✓';
      btn.disabled = true;
      btn.classList.add('is-done');
      btn.style.display = '';
    }
    /* المايك مقفول؟ مفيش انتقال تلقائي — «التالي» بس */
    if (!window.__micBlocked && !window.__letterGoHome && host && bookId != null) { try { autoNext(host, levelId, bookId, +idx); } catch (e) {} }
    if (App.checkLevelUp) { try { App.checkLevelUp(levelId); } catch (e) {} }
    /* أكتر من طفل؟ نسلّم الدور بالاسم */
    if (window.Turn && App.profiles && App.profiles().length > 1) {
      var nxt = Turn.nextOf(App.currentProfileId ? App.currentProfileId() : null);
      if (nxt) setTimeout(function () { Turn.show(nxt); }, 900);
    }
  }

  /* الدرس اللي بعده في نفس المستوى (بترتيب المواد والكتب) */
  function nextInLevel(levelId, bookId, idx) {
    var lv = null;
    for (var i = 0; i < CURRICULUM.length; i++) if (CURRICULUM[i].id === levelId) lv = CURRICULUM[i];
    if (!lv) return null;
    var flat = [];
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls, k) { flat.push({ book: bk.id, idx: k, title: ls.title }); });
      });
    });
    for (var j = 0; j < flat.length; j++) {
      if (flat[j].book === bookId && flat[j].idx === idx) return flat[j + 1] || null;
    }
    return null;
  }

  /* شريط الانتقال التلقائي: عدّاد + «استنى» — مفيش انتقال من غير مخرج */
  var autoTimer = null;
  window.__clearAutoNext = function () {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    document.body.classList.remove('nextbar-on');
    var olds = document.querySelectorAll('.next-bar');
    for (var i = 0; i < olds.length; i++) olds[i].remove();
  };
  /* الزرار الأساسي في خطوة المايك يتثبّت فوق التاب بار بـ١٦px — بنقيس ونظبط الإزاحة */
  function pinNext(host, tries, sel) {
    if (tries == null) tries = 4;
    try {
      var btn = host.querySelector(sel || '.steps-next');
      var tabs = document.querySelector('#tabs');
      if (!btn || !tabs) return;
      var want = tabs.getBoundingClientRect().top - 16 - btn.getBoundingClientRect().height;
      var cur = btn.getBoundingClientRect().top;
      var cb = parseFloat(getComputedStyle(btn).bottom) || 0;
      var next = Math.max(0, cb + (cur - want));
      btn.style.bottom = Math.round(next) + 'px';
      /* القياس بعد الرسم — بنكرر لحد ما الفرق يبقى بكسل واحد */
      if (tries > 0 && Math.abs(cur - want) > 1) {
        requestAnimationFrame(function () { pinNext(host, tries - 1, sel); });
      }
    } catch (e) {}
  }
  window.addEventListener('resize', function () { var h = document.querySelector('.letter-page.mic-step'); if (h) setTimeout(function () { pinNext(h); }, 120); });

  function autoNext(host, levelId, bookId, idx) {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    var nx = nextInLevel(levelId, bookId, idx);
    /* شاشة نهاية واحدة لكل المستويات */
    try {
      window.__doneInfo = { book: bookId, idx: +idx, next: nx || null,
        stars: (window.App && App.state && typeof App.state.stars === 'number') ? App.state.stars : +(window.__lessonStars || 0) };
      window.__lessonDone = true;
      App.go('#/done');
      return;
    } catch (eGo) {}
    if (!nx) return;                      /* آخر درس في المستوى: شاشة المستوى بتتكفل */
    var olds = document.querySelectorAll('.next-bar');
    for (var oi = 0; oi < olds.length; oi++) olds[oi].remove();
    var bar = el('div', 'next-bar');
    var t = el('div', 'nb-t', 'الدرس اللي بعده: ' + nx.title);
    var s2 = el('div', 'nb-s');
    /* R10: مفيش عدّاد ومفيش انتقال لوحده — الطفل هو اللي يدوس */
    s2.textContent = 'جاهز لما تحب';
    var stay = el('button', 'btn sun nb-stay', 'يلا نكمّل ←');
    stay.type = 'button';
    bar.appendChild(t); bar.appendChild(s2); bar.appendChild(stay);
    /* جوه التدفق تحت المحتوى مباشرة: مفيش أي تغطية، والصفحة بتعمل سكرول ليه */
    /* R10/R11: مفيش شريط منفصل — زر الدرس الجاي جوّه لوحة النهاية */
    bar.style.display = 'none';
    /* الشخصية والفقاعة بيخلصوا شغلهم هنا — الشريط أهم وميلمسهمش */
    try { if (window.LevelKid) LevelKid.hide(); } catch (e) {}
    /* الزرار الأساسي بيختفي بعد ما الدرس يخلص — الشريط بياخد مكانه */
    /* R10: مفيش زرارين لنفس الحاجة — «التالي» بيختفي والشريط هو الفعل الوحيد */
    try { window.__lessonDone = true; } catch (e) {}
    try {
      var _nxs = document.querySelectorAll('.steps-next, .steps-lock');
      for (var _ni = 0; _ni < _nxs.length; _ni++) _nxs[_ni].style.display = 'none';
    } catch (e) {}
    /* كارت الفوز: الطفل لازم يشوف إنه كسب حاجة */
    try {
      if (!host.querySelector('.win-card[data-lesson="' + String(ls.id) + '"]')) {
        var wc = el('div', 'win-card');
        try { wc.setAttribute('data-lesson', String(ls.id)); } catch (eWL) {}
        var starWrap = el('div', 'wc-starwrap');
        var svg = '<svg viewBox="0 0 24 24" width="96" height="96" aria-hidden="true"><path d="M12 1.8l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.6 5.8 20.9 7 14 2 9.1l6.9-1z" fill="#F5B731" stroke="#C98F00" stroke-width="1.1" stroke-linejoin="round"/></svg>';
        starWrap.innerHTML = svg + '<span class="wc-sp s1">✦</span><span class="wc-sp s2">✦</span><span class="wc-sp s3">✦</span>';
        wc.appendChild(starWrap);
        wc.appendChild(el('div', 'wc-t', 'برافو يا ' + ((window.KidName && window.KidName()) || 'بطل') + '!'));
        /* الحقيقة هي فرق العدّاد — __lastAward كان بيقول «كسبت نجمة» والحارس مانعها */
        wc.appendChild(el('div', 'wc-s', lessonStarsGained() ? 'خلصت الدرس وكسبت نجمة' : 'خلصت الدرس'));
        /* R11: عدد نجوم الدرس (كل خطوة = نجمة) — مقيس من نقاط الخطوات نفسها */
        var stN = 0, stD = 0;
        try {
          var swN = host.querySelector('.steps');
          if (swN && swN.__count) { stN = swN.__count(); for (var qN = 0; qN < stN; qN++) if (swN.__done(qN)) stD++; }
        } catch (e) {}
        /* النجوم اللي طلعت فعلاً في الدرس ده (مقيسة من عدّاد النجوم نفسه) */
        var gotN = 0;
        try { gotN = +(window.__lessonStars || 0); } catch (e) { gotN = 0; }
        if (!gotN) gotN = stD;   /* النجوم اللي طلعت فعلاً — مش عدد الخطوات */
        /* شيب نجوم الدرس اتشال — نفس السبب: جملة واحدة ثابتة */
        /* زر الدرس الجاي — الفعل الوحيد في الشاشة، وبيشتغل بالدوس بس */
        var goNext = el('button', 'btn sun wide wc-next', 'الدرس الجاي: ' + nx.title + ' ←');
        goNext.type = 'button';
        goNext.onclick = function (e) { e.preventDefault(); App.go('#/dars/' + nx.book + '/' + nx.idx); };
        wc.appendChild(goNext);
        host.appendChild(wc);
      }
    } catch (e) {}
    /* الدرس خلص: بلوك المايك والإرشاد والتخطي بيختفوا مع بعض — مفيش إرشاد بيطلب حاجة اختفت */
    try {
      ['.mic-wrap', '.mic-card', '.mic-skip', '.train-card', '.step-h', '.steps-body', '.steps-dots', '.dh-test', '.learn-goal'].forEach(function (q) {
        Array.prototype.forEach.call(document.querySelectorAll(q), function (e) { e.style.display = 'none'; });
      });
    } catch (e) {}
    setTimeout(function () { try { bar.scrollIntoView({ block: 'end' }); } catch (e) {} }, 60);
    /* R10: الزرار هو اللي بينقل — مفيش أي مؤقّت بيمشي لوحده */
    stay.onclick = function (e) { e.preventDefault(); App.go('#/dars/' + nx.book + '/' + nx.idx); };
  }

  /* ---------- صفحة درس الحرف: الحرف → اسمع → قول → تدرّب ---------- */
  var MIC_SVG = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/><path d="M8.5 22h7"/></svg>';

  /* ---------- بلوك «العب الدرس»: بياخد بيانات اللعبة من الدرس نفسه ---------- */
  function lessonGames(ls, bookId, idx) {
    var g = ls.game || {};
    /* درس كلمة إنجليزية شائعة: لعبة «ابني الكلمة» من الكلمة نفسها */
    (function () {
      if (!/^en-word-/.test(String(ls.id || ''))) return;
      var parts5 = String(ls.title || '').split('·');
      var wEN = (parts5[0] || '').trim();
      var wAR = (parts5[1] || '').trim();
      if (!wEN) return;
      var g5 = {};
      for (var k5 in g) if (Object.prototype.hasOwnProperty.call(g, k5)) g5[k5] = g[k5];
      if (!g5.build || !g5.build.word) g5.build = { word: wEN, emoji: wAR || '💬' };
      g = g5;
    })();

    /* مهارة يد (تمهيدي): لعبة «دوس على الأداة» */
    (function () {
      if (!/^pre-skl-/.test(String(ls.id || ''))) return;
      var T = [['إمساك القلم', '✏️'], ['الخط المستقيم', '📏'], ['الخط المايل', '↗️'], ['الدواير', '⭕'], ['القص بالمقص', '✂️'], ['اللزق والتلوين', '🖍️']];
      var nmS = String(ls.title || '').trim();
      var poolT = T.map(function (x) { return { name: x[0], e: x[1] }; });
      var found = false;
      for (var q = 0; q < poolT.length; q++) if (poolT[q].name === nmS) found = true;
      if (!found) return;
      var g8 = {};
      for (var k8 in g) if (Object.prototype.hasOwnProperty.call(g, k8)) g8[k8] = g[k8];
      g8.tools = { name: nmS, pool: poolT };
      g = g8;
    })();

    /* درس دين وآداب: لعبة «اختار الصح» من سؤال الدرس */
    (function () {
      var Qz = window.ADAB_QUIZ || {};
      var Q = Qz[String(ls.id || '')] || Qz[String(ls.id || '').replace(/^kg[0-9]+-/, '')];
      if (!Q) return;
      var gq2 = {};
      for (var kq2 in g) if (Object.prototype.hasOwnProperty.call(g, kq2)) gq2[kq2] = g[kq2];
      gq2.quiz = Q;
      g = gq2;
    })();

    /* درس سورة (قرآن): لعبة «رتّب كلمات الآية» — من غير صوت خالص */
    (function () {
      var mq = plainTitle(ls.title).match(/^سورة\s+(.+)$/);
      if (!mq) return;
      var nmQ = mq[1].trim();
      var S = window.SURAHS || {};
      var sd = S[nmQ] || S[String(ls.ref || '').replace(/^سورة\s+/, '').trim()] || null;
      if (!sd || !sd.ayahs || !sd.ayahs.length) return;
      var g9 = {};
      for (var k9 in g) if (Object.prototype.hasOwnProperty.call(g, k9)) g9[k9] = g[k9];
      g9.verse = { name: nmQ, ayahs: sd.ayahs };
      g = g9;
    })();

    /* درس شكل (تمهيدي): لعبة «دوس على الشكل» */
    (function () {
      var ms = plainTitle(ls.title).match(/^شكل\s*(.+)$/);
      if (!ms) return;
      var EM = { 'دَايْرَة': '⭕', 'مُرَبَّع': '🟥', 'مُثَلَّث': '🔺', 'نَجْمَة': '⭐' };
      var nm = ms[1].trim();
      if (!EM[nm]) return;
      var poolS = Object.keys(EM).map(function (k) { return { name: k, e: EM[k] }; });
      var g7 = {};
      for (var k7 in g) if (Object.prototype.hasOwnProperty.call(g, k7)) g7[k7] = g[k7];
      g7.shapes = { name: nm, pool: poolS };
      g = g7;
    })();

    /* درس لون (تمهيدي): لعبة «دوس على اللون» */
    (function () {
      var mc = plainTitle(ls.title).match(/^لون\s*(.+)$/);
      if (!mc) return;
      var HEX = { 'أَحْمَر': '#E8453C', 'أَزْرَق': '#2D7FF9', 'أَصْفَر': '#F5C518', 'أَخْضَر': '#35A85B', 'أَبْيَض': '#FFFFFF', 'أَسْوَد': '#1B1B1B' };
      var name = mc[1].trim();
      if (!HEX[name]) return;
      var pool = Object.keys(HEX).map(function (k) { return { name: k, hex: HEX[k] }; });
      var g6 = {};
      for (var k6 in g) if (Object.prototype.hasOwnProperty.call(g, k6)) g6[k6] = g[k6];
      g6.colors = { name: name, pool: pool };
      g = g6;
    })();

    /* درس رقم إنجليزي: بنك أرقام كامل للعبة «اسمع واختار» */
    (function () {
      var mn = plainTitle(ls.title).match(/^(?:Number|رقم)\s*([0-9٠-٩]+)/);
      if (!mn) return;
      var isAr = /[٠-٩]/.test(mn[1]);
      var num = parseInt(mn[1].replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10);
      if (!num) return;
      var poolN = [];
      var topN = Math.max(10, num);
      for (var z = 1; z <= topN; z++) poolN.push(isAr ? App.arNum(z) : String(z));
      var g4 = {};
      for (var k4 in g) if (Object.prototype.hasOwnProperty.call(g, k4)) g4[k4] = g[k4];
      if (!g4.find || !g4.find.answer) g4.find = { answer: isAr ? App.arNum(num) : String(num), choices: poolN, numPool: poolN };
      /* تمهيدي (أرقام عربية): لعبة تانية — اتتبّع الرقم بإيدك */
      if (isAr && !g4.traceNum) g4.traceNum = num;
      /* أي مفتاح رقم لاتيني يتحوّل لعربي — شاطر عنده ٠–٩ عربية بس */
      if (isAr && /^[0-9]+$/.test(String(g4.trace || ''))) g4.trace = App.arNum(parseInt(g4.trace, 10));
      g = g4;
    })();

    /* درس حرف إنجليزي: نفس المحرّك ببيانات إنجليزية */
    (function () {
      var mm = plainTitle(ls.title).match(/^Letter\s*([A-Za-z])/);
      if (!mm) return;
      var ec = mm[1].toUpperCase();
      var CONF2 = ['OQ', 'IL', 'PR', 'MW', 'CG', 'EF', 'UV'];
      function fam(c) { for (var z = 0; z < CONF2.length; z++) { if (CONF2[z].indexOf(c) >= 0) return z; } return -1; }
      var taught = [];
      try {
        var chn2 = (window.Unlock && Unlock.chain) ? (Unlock.chain('en-letters') || []) : [];
        for (var z2 = 0; z2 < chn2.length; z2++) {
          if (chn2[z2].lesson && chn2[z2].lesson.id === ls.id) break;
          var m2 = /^Letter\s*([A-Za-z])/.exec(plainTitle(chn2[z2].lesson && chn2[z2].lesson.title));
          if (m2) taught.push(m2[1].toUpperCase());
        }
      } catch (e) {}
      var want = taught.length >= 3 ? 4 : (taught.length >= 1 ? 3 : 2);
      var used = {}; used[fam(ec)] = 1;
      var picks = [];
      var src = taught.concat(['B', 'F', 'G', 'J', 'L', 'O', 'Q', 'U', 'V', 'W', 'X', 'Y', 'Z', 'A', 'C', 'D', 'E', 'H', 'I', 'K', 'M', 'N', 'P', 'R', 'S', 'T']);
      for (var z3 = 0; z3 < src.length && picks.length < want - 1; z3++) {
        var c2 = src[z3];
        if (!c2 || c2 === ec || picks.indexOf(c2) >= 0) continue;
        var f2 = fam(c2);
        if (f2 >= 0 && used[f2]) continue;
        picks.push(c2); if (f2 >= 0) used[f2] = 1;
      }
      var g3 = {};
      for (var k3 in g) if (Object.prototype.hasOwnProperty.call(g, k3)) g3[k3] = g[k3];
      if (!g3.trace) g3.trace = ec;
      if (!g3.find || !g3.find.answer) g3.find = { answer: ec, choices: [ec].concat(picks) };
      if (!g3.build) {
        var wl = null;
        try { wl = (typeof EN_ALPHABET !== 'undefined' ? EN_ALPHABET : []).filter(function (x) { return x.ch === ec; })[0]; } catch (e) {}
        if (wl && wl.w && wl.w[0] && wl.w[0][0]) g3.build = { word: wl.w[0][0] };
      }
      g = g3;
    })();

    /* درس حرف: لو مفيش ألعاب متسجلة، نبنيها من الحرف نفسه على المحرّك الموجود */
    (function () {
      /* بس دروس الحروف فعلًا — «حرف X» — مش أي درس بيبدأ بحرف عربي */
      if (!/^حرف\s/.test(String(ls.title || '').trim())) return;
      var ch = String(ls.title || '').replace(/^حرف\s*/, '').trim().charAt(0);
      if (!ch || !/^[\u0621-\u064A]$/.test(ch)) return;
      /* اختيار الخيارات الغلط: ممنوع حرف شبيه في الرسم، ومن الحروف اللي اتدرست قبله،
         وفي أول ٥ دروس نختار الأبعد شكلًا، وبعدها نقرّب التشابه تدريجيًا */
      var CONF = ['اأإآ', 'بتثني', 'جحخعغ', 'دذ', 'رز', 'سش', 'صض', 'طظ', 'فق', 'كلمهو'];
      function bare(c) { return String(c || '').replace(/[\u0640\u064B-\u0652\u0670]/g, '').charAt(0); }
      function groupOf(c) { c = bare(c); for (var q = 0; q < CONF.length; q++) { if (CONF[q].indexOf(c) >= 0) return q; } return -1; }
      var pool = (typeof AR_LETTERS !== 'undefined' && AR_LETTERS ? AR_LETTERS : []).map(function (x) { return x.ch; }).filter(function (c) { return c && c !== ch && groupOf(c) !== groupOf(ch) && groupOf(c) !== -2; });
      /* الحروف اللي قبل الدرس ده في السلسلة */
      var taught = [];
      try {
        var chn = (window.Unlock && Unlock.chain) ? (Unlock.chain('ar-letters') || []) : [];
        for (var q2 = 0; q2 < chn.length; q2++) {
          if (chn[q2].lesson && chn[q2].lesson.id === ls.id) break;
          var tc = String((chn[q2].lesson && chn[q2].lesson.title) || '').replace(/^حرف\s*/, '').trim().charAt(0);
          if (tc && /^[\u0621-\u064A]$/.test(tc)) taught.push(tc);
        }
      } catch (e) {}
      var fromTaught = pool.filter(function (c) { return taught.indexOf(c) >= 0; });
      var base = fromTaught.length >= 3 ? fromTaught : pool;
      var picks = base.slice(0, 3);
      var g2 = {};
      for (var k in g) if (Object.prototype.hasOwnProperty.call(g, k)) g2[k] = g[k];
      if (!g2.trace) g2.trace = ch;
      if (!g2.find || !g2.find.answer) g2.find = { answer: ch, choices: [ch].concat(picks) };
      /* تنقية نهائية: نشيل أي خيار شبيه في الرسم بالحرف المطلوب (أ/ا · ب/ت/ث …) */
      if (g2.find && g2.find.answer && (g2.find.choices || []).length) {
        var gA = groupOf(g2.find.answer);
        var used = {}; used[gA] = 1;
        var keep = [];
        /* تدريج: عدد الخيارات حسب اللي اتدرست قبل كده — ومنجيبش حرف لسه ما اتعلمهوش */
        var want = taught.length >= 3 ? 4 : (taught.length >= 1 ? 3 : 2);
        var cand = taught.filter(function (c) { return c !== g2.find.answer; })
                        .concat((g2.find.choices || []), pool);
        var need = want - 1;
        for (var q3 = 0; q3 < cand.length && keep.length < need; q3++) {
          var cc = cand[q3];
          if (!cc || cc === g2.find.answer || keep.indexOf(cc) >= 0) continue;
          var gq = groupOf(cc);
          if (gq >= 0 && used[gq]) continue;      /* مفيش اتنين من نفس العيلة في سؤال واحد */
          /* لو الخيارات المتدرّسة خلصت، منجيبش حرف جديد غير لو السؤال هيبقى خيار واحد */
          if (keep.length >= Math.max(1, taught.length - 1) && keep.length >= need - 1 && taught.indexOf(cc) < 0 && taught.length >= 3) continue;
          keep.push(cc);
          if (gq >= 0) used[gq] = 1;
        }
        g2.find = { answer: g2.find.answer, choices: [g2.find.answer].concat(keep.slice(0, 3)) };
      }
      g = g2;
    })();

    /* تمهيدي: لعبة تانية لكل نوع درس — ألوان/أشكال/مهارات (دوس على الحاجة) وسور (كمّل الآية) */
    (function () {
      var pid = String(ls.id || '');
      if (pid.indexOf('pre-') !== 0) return;
      var kindP = String(ls.kind || '');
      var nameP = String(ls.title || '').replace(/^(?:لون|شكل|حرف|رقم)\s*/, '').trim();
      var COLOR_ITEMS = {
        'أَحْمَر': [['🍎', 'تُفَّاح'], ['🍓', 'فَرَاوْلَة'], ['🚗', 'عَرَبِيَّة']],
        'أَزْرَق': [['💧', 'مَيَّة'], ['🐳', 'حُوت'], ['🫐', 'تُوت']],
        'أَصْفَر': [['☀️', 'شَمْس'], ['🍌', 'مَوْز'], ['🌟', 'نَجْمَة']],
        'أَخْضَر': [['🌳', 'شَجَرَة'], ['🥒', 'خِيَار'], ['🐸', 'ضِفْدَع']],
        'أَبْيَض': [['🤍', 'قَلْب'], ['🥛', 'لَبَن'], ['☁️', 'سَحَاب']],
        'أَسْوَد': [['🖤', 'قَلْب'], ['🌑', 'قَمَر'], ['⚫', 'كُرَة']]
      };
      var SHAPE_ITEMS = {
        'دَايْرَة': [['⚽', 'كُرَة'], ['🕐', 'سَاعَة'], ['🍪', 'بِسْكوت']],
        'مُرَبَّع': [['📦', 'كَرْتُون'], ['🧇', 'وافِل'], ['🟥', 'مُرَبَّع']],
        'مُثَلَّث': [['🔺', 'مُثَلَّث'], ['🍕', 'بِيتْزا'], ['⛰️', 'جَبَل']],
        'نَجْمَة': [['🌟', 'نَجْمَة'], ['⭐', 'نَجْمَة'], ['✨', 'نَجْمَة']]
      };
      var SKILL_Q = {
        'إمساك القلم': ['إيه اللي بنكتب بيه؟', '✏️'],
        'الخط المستقيم': ['إيه اللي بنعمل بيه خط مستقيم؟', '📏'],
        'الخط المايل': ['إيه اللي شكله خط مايل؟', '↗️'],
        'الدواير': ['إيه اللي شكله دايرة؟', '⭕'],
        'القص بالمقص': ['إيه اللي بنقص بيه؟', '✂️'],
        'اللزق والتلوين': ['إيه اللي بنلوّن بيه؟', '🖍️']
      };
      var gp = {};
      for (var kp in g) if (Object.prototype.hasOwnProperty.call(g, kp)) gp[kp] = g[kp];
      if (kindP === 'لون' && COLOR_ITEMS[nameP]) {
        var cpool = [];
        for (var cn in COLOR_ITEMS) {
          if (!Object.prototype.hasOwnProperty.call(COLOR_ITEMS, cn)) continue;
          COLOR_ITEMS[cn].forEach(function (it) { cpool.push({ name: cn, emoji: it[0], label: it[1] }); });
        }
        gp.items = { q: 'دوس على الحاجة لونها ' + nameP, answer: nameP, pool: cpool };
        g = gp;
        return;
      }
      if (kindP === 'شكل' && SHAPE_ITEMS[nameP]) {
        var spool = [];
        for (var sn in SHAPE_ITEMS) {
          if (!Object.prototype.hasOwnProperty.call(SHAPE_ITEMS, sn)) continue;
          SHAPE_ITEMS[sn].forEach(function (it) { spool.push({ name: sn, emoji: it[0], label: it[1] }); });
        }
        gp.items = { q: 'دوس على الحاجة اللي شكلها ' + nameP, answer: nameP, pool: spool };
        g = gp;
        return;
      }
      if (kindP === 'مهارة يد' && SKILL_Q[nameP]) {
        var tpool = Object.keys(SKILL_Q).map(function (k) { return { name: k, emoji: SKILL_Q[k][1], label: k }; });
        gp.items = { q: SKILL_Q[nameP][0], answer: nameP, pool: tpool };
        g = gp;
        return;
      }
      if (kindP === 'سورة') {
        var mq2 = String(ls.title || '').match(/^سورة\s+(.+)$/);
        var nm2 = mq2 ? mq2[1].trim() : '';
        var S2 = (window.SURAHS || {})[nm2];
        if (S2 && S2.ayahs && S2.ayahs.length) gp.next = { name: nm2, ayahs: S2.ayahs };
        g = gp;
        return;
      }
    })();

    /* الألعاب بتحتاج بيانات الدرس (زي كلمات السورة للذاكرة) — بنثبّتها على الدرس
       نفسه. قبل كده كانت بتتحسب في متغير محلي وبتضيع، فأي مسار تاني (خطوات الدرس)
       ماكانش يلاقيها وكان بيرجع لكروت الحروف. */
    try { ls.game = g; } catch (eLG2) {}
    var box = el('div', 'lesson-games');
    box.appendChild(el('div', 'lg-h', 'العب الدرس'));
    var row = el('div', 'lg-row');
    function add(label, cls, run) {
      var b = el('button', 'lg-btn ' + cls, label);
      b.type = 'button';
      b.onclick = run;
      row.appendChild(b);
    }
    var back = '#/dars/' + bookId + '/' + idx;
    if (/^kg1-ar-let-/.test(String(ls.id || '')) && window.GameEngine) {
      add('🎈 اسمع والمس البالونة', 'sun', function () {
        window.__lessonGame = { kind: 'listen', data: { start: ls.id }, back: back };
        location.hash = '#/game/listen';
      });
    }
    if (g.items && g.items.q) {
      add('🖐️ دوس على الحاجة', 'sun', function () {
        window.__lessonGame = { kind: 'items', data: g.items, back: back };
        location.hash = '#/game/items';
      });
    }
    if (g.next && g.next.ayahs) {
      add('🧠 كمّل الآية', 'teal', function () {
        window.__lessonGame = { kind: 'next', data: g.next, back: back };
        location.hash = '#/game/next';
      });
    }
    if (g.trace) {
      add('✍️ اتتبّع ' + g.trace, 'teal', function () { location.hash = '#/trace/' + encodeURIComponent(g.trace); });
    }
    if (g.traceNum) {
      add('✍️ اتتبّع ' + (window.App && App.arNum ? App.arNum(g.traceNum) : g.traceNum), 'teal', function () { location.hash = '#/trace/num/' + g.traceNum; });
    }
    if (g.find && g.find.answer && (g.find.choices || []).length) {
      add((window.SVGI ? SVGI('sound', 17) : '') + ' اسمع واختار', 'sun', function () {
        window.__lessonGame = { kind: 'find', data: g.find, back: back };
        location.hash = '#/game/find';
      });
    }
    if (g.tools && g.tools.name) {
      add('✏️ دوس على الأداة', 'sun', function () {
        window.__lessonGame = { kind: 'tools', data: g.tools, back: back };
        location.hash = '#/game/tools';
      });
    }
    if (g.shapes && g.shapes.name) {
      add('🔺 دوس على الشكل', 'teal', function () {
        window.__lessonGame = { kind: 'shapes', data: g.shapes, back: back };
        location.hash = '#/game/shapes';
      });
    }
    if (g.colors && g.colors.name) {
      add('🎨 دوس على اللون', 'purple', function () {
        window.__lessonGame = { kind: 'colors', data: g.colors, back: back };
        location.hash = '#/game/colors';
      });
    }
    if (g.quiz && g.quiz.q && g.quiz.right) {
      add('✅ اختار الصح', 'green', function () {
        window.__lessonGame = { kind: 'quiz', data: g.quiz, back: back };
        location.hash = '#/game/quiz';
      });
    }
    if (g.verse && g.verse.ayahs && g.verse.ayahs.length) {
      add('📖 رتّب كلمات الآية', 'teal', function () {
        window.__lessonGame = { kind: 'verse', data: g.verse, back: back };
        location.hash = '#/game/verse';
      });
      /* الذاكرة بكلمات السورة — نفس بيانات الآيات، مش كروت حروف */
      add('ذاكرة كلمات السورة', 'teal', function () {
        window.__lessonGame = { kind: 'verse', data: g.verse, back: back };
        location.hash = '#/game/memWords';
      });
    }
    if (g.build && g.build.word) {
      add('🔤 ابني الكلمة', 'coral', function () {
        window.__lessonGame = { kind: 'build', data: g.build, back: back };
        location.hash = '#/game/build';
      });
    }
    box.appendChild(row);
    return row.children.length ? box : el('div');
  }

  /* ===== مؤقتات الصوت: أي صوت مجدول بيتلغي لما الشاشة أو الخطوة تتغيّر =====
     العيب اللي اتقاس: playLetter بيسيب setTimeout(6000) من غير clearTimeout،
     فلو الطفل مشي من الدرس، المؤقت بيفضل شغال وبيعيد كليب الدرس القديم على
     شاشة تانية (شايف «د» وسامع «باء»). */
  var _audioTimers = [];
  function audioLater(fn, ms) { var id = setTimeout(fn, ms); _audioTimers.push(id); return id; }
  function clearAudioTimers() { for (var i = 0; i < _audioTimers.length; i++) { try { clearTimeout(_audioTimers[i]); } catch (e) {} } _audioTimers = []; }
  try { window.clearAudioTimers = clearAudioTimers; } catch (e) {}

  /* عدّاد النجوم وقت فتح الدرس — شاشة النهاية بتقارن بيه بدل __lastAward */
  function starsNow() { try { return +((window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars) || 0))); } catch (eSN) { return 0; } }
  /* الحقيقة المباشرة: هل مفتاح نجمة الدرس اتكتب في الجلسة دي؟
     العدّاد مصدر غير مباشر (اتقاس إنه بيفضل ١٥ والكارت يقول «كسبت نجمة»). */
  function lessonStarsGained() {
    try {
      var before = window.__lstarKeysAtOpen;
      if (!before) return false;
      for (var k in localStorage) {
        if (!Object.prototype.hasOwnProperty.call(localStorage, k)) continue;
        if (k.indexOf('rodaty_lstar_') !== 0) continue;
        if (!before[k]) return true;   /* مفتاح نجمة جديد = نجمة اتكسبت دلوقتي */
      }
      return false;
    } catch (eLG2) { return false; }
  }
  function lessonStarsSnapshot() {
    /* كارت نهاية من زيارة سابقة كان بيفضل في الصفحة، فالنص مايتحدّثش أبدًا */
    try {
      var _oldCards = document.querySelectorAll('.win-card, [data-finish]');
      for (var _ci = 0; _ci < _oldCards.length; _ci++) {
        if (_oldCards[_ci].parentNode) _oldCards[_ci].parentNode.removeChild(_oldCards[_ci]);
      }
    } catch (eOC) {}
    try {
      window.__starsAtOpen = starsNow();
      var snap = {};
      for (var k in localStorage) {
        if (!Object.prototype.hasOwnProperty.call(localStorage, k)) continue;
        if (k.indexOf('rodaty_lstar_') === 0) snap[k] = 1;
      }
      window.__lstarKeysAtOpen = snap;
    } catch (eLS) {}
  }
  try { window.__lessonStarsGained = lessonStarsGained; } catch (eLG3) {}

  function letterLessonPage(ls, ch, bookId, idx, hostSection) {
    var s = el('section', 'screen letter-page');
    /* v914: معرّف الدرس على الصفحة نفسها — عشان الإصلاحات تبقى مقصورة على درس واحد */
    try { s.setAttribute('data-lesson', String(ls.id || '')); } catch (eDL) {}
    var LW = window.LETTER_WORDS || {};
    var W = LW[ch] || LW[String(ch).replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')] || null;
    /* الحروف الزيادة (٢٩–٣٣): الخريطة فيها «ا: أَسَد» — فدرس «أَلِف (ا)» كان بيعرض
       أَسَد في كارت الكلمة وسطر «قول …» بيقول إِبْرِيق. بنقدّم كلمة الدرس الحقيقية. */
    try {
      if (/^kg1-ar-let-(29|30|31|32|33)$/.test(String(ls.id || ''))) {
        var _lw3 = (ls.blocks || []).map(function (b) {
          var m = b && b.t === 'p' ? /كلمة الدرس: (.+)$/.exec(String(b.x || '')) : null;
          return m ? m[1] : null;
        }).filter(Boolean)[0];
        if (_lw3) W = { w: _lw3, e: (W && W.e) || (ls.emoji || '') };
      }
    } catch (eW3) {}
    var stepsWrap = null;
    /* v1020: مكان الكارت في الـDOM — مش رقم ثابت. كل __complete(رقم) كانت
       بتعلّم الخطوة الغلط أول ما ترتيب الخطوات يتغير. */
    function _idxOf(node) {
      try {
        if (!stepsWrap || !node) return -1;
        var all = stepsWrap.querySelectorAll('.step-card');
        return Array.prototype.indexOf.call(all, node);
      } catch (e) { return -1; }
    }
    function _doneNode(node, auto) {
      try { var i = _idxOf(node); if (i >= 0 && stepsWrap && stepsWrap.__complete) stepsWrap.__complete(i, auto); } catch (e) {}
    }
    /* للكروت اللي مش متاح فيها مرجع للكارت: الخطوة المعروضة حاليًا */
    function _doneCur(auto) {
      try { var c = (stepsWrap && stepsWrap.__cur) ? stepsWrap.__cur() : -1; if (c >= 0 && stepsWrap && stepsWrap.__complete) stepsWrap.__complete(c, auto); } catch (e) {}
    }
    try { window.__lessonId = ls.id; } catch (e0) {}
    lessonStarsSnapshot();   /* نقطة البداية للمقارنة في شاشة النهاية */
    try { if (window.Praise && Praise.warm) Praise.warm(); } catch (ePW) {}
    function goStep(i) {
      clearAudioTimers();
      /* خطوة «شوف الحرف في الكلمات» بتنطق لوحدها أول ما تفتح — زي خطوة ١ (قرار المالك):
         الطفل في KG1 مش هيقرا «اسمع»، والزرار بيفضل موجود للتكرار. */
      try {
        /* بنشغّل الكليب كل مرة الخطوة تبان (بفاصل ٣ ثواني) — العلم القديم كان بيتظبط
           في أول رسم فالشاشة تفضل ساكتة لما الطفل يوصلها فعلًا. */
        var _posShown = !!(window.__posCard && window.__posCard.style.display !== 'none' && window.__posCard.offsetParent);
        if (_posShown && (!s.__posSaidAt || (Date.now() - s.__posSaidAt) > 3000)) {
          s.__posSaidAt = Date.now();
          /* الكليب المسجّل للخطوة: «الأَلِف أول حرف في حروفي. اسمه أَلِف، وصوته أَ.»
             (٨ ثواني، موجود على السيرفر) — الخطوة كانت صامتة تمامًا لأنها مكانتش بتطلبه. */
          var _pSay = null;
          try { _pSay = (ls.game && ls.game.find && ls.game.find.say_key) || null; } catch (ePSay) {}
          /* كائن الدرس اللي في goStep مش دايمًا شايل game — بنجيب الكليب من بيانات المنهج */
          if (!_pSay) {
            try {
              var _rawArr = window.AR_LESSONS_KG1 || [];
              var _rawL = (Array.isArray(_rawArr) ? _rawArr : []).filter(function (x) { return x && String(x.id) === String(ls.id); })[0];
              if (_rawL && _rawL.game && _rawL.game.find && _rawL.game.find.say_key) _pSay = _rawL.game.find.say_key;
            } catch (eRaw) {}
          }
          var _pLk = null; try { var _pL = lessonLetterOf(ls); _pLk = (_pL && Voice.letterKey) ? Voice.letterKey(_pL) : null; } catch (ePL) {}
          var _pWk = null; try { if (W && W.w && Voice.wordKey) _pWk = Voice.wordKey(W.w); } catch (ePW2) {}
          var _planP = _pSay ? [_pSay] : [_pLk, _pWk].filter(Boolean);
          audioLater(function () {
            try {
              if (_planP.length > 1 && Voice.seq) Voice.seq(_planP, {});
              else if (_planP.length) Voice.play(_planP[0], {});
            } catch (ePS) {}
          }, 450);
        }
      } catch (ePosSay) {}
      if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(i - 1);
      if (stepsWrap && stepsWrap.__show) stepsWrap.__show(i);
      /* لوحة الكتابة بتتركّب مخفية — أول ما خطوتها تبان بنعيد تهيئتها */
      try { var _pc = document.querySelector('.step-card .tp-canvas'); if (_pc && _pc.__tpSetup) _pc.__tpSetup(); } catch (ePC) {}
      /* من خطوة الكتابة ورايح: كارت الدرس الكبير بيتشال عشان اللعبة تلاقي مساحة.
         (كان بيزق صف الأشكال تحت «التالي» وأزرار الإجابات تحت الشاشة) */
      try { s.classList.toggle('late-step', i >= 4); } catch (eLS) {}
    }

    /* ---------- خطوة ١: اسمع ----------
       الحرف موجود في صورة الدرس اللي فوق، فمفيش كارت تاني بيعيده.
       الصوت بينطق لوحده أول ما الخطوة تفتح، والطفل بيتشجّع يقول وراه. */
    var step1 = el('div', 'step-card');
    step1.appendChild(el('div', 'step-h', '١) اسمع'));
    var nm = (ls.title || '').replace(/^حرف\s+/, '').replace(/^Letter\s+([A-Za-z]).*/, '$1');
    var sayAlong = el('div', 'say-along');
    /* صورة الدرس: التمهيدي بياخد صورته، وكيجي١/٢ بياخدوا صورة الحرف لو موجودة.
       الحرف اللي مالوش صورة بيعرض الحرف نفسه كبير في نفس الكادر (مفيش فراغ). */
    var picId = /^pre-/.test(String(ls.id || '')) ? String(ls.id) : LETTER_PIC_BY_CH[String(ch).trim()];
    if (picId) {
      var pic = preIll(ls, picId);
      pic.classList.add('sa-pic');
      /* لو فيه مشهد نضيف من غير حرف، هو اللي يظهر — والحرف في كارته */
      try {
        var _sc = window.sceneImg ? window.sceneImg(ch) : null;
        if (_sc) {
          var _si = pic.querySelector('img');
          if (_si) { _si.src = _sc; _si.className = 'scene-img'; }
        }
      } catch (eSC2) {}
      /* صورة مدمجة (الحرف جوّه المشهد): لو موجودة، هي الصورة الوحيدة في الكارت
         ومفيش لوحة حرف منفصلة ولا حرف ملزوق. مش موجودة؟ نكمل بالصورة الحالية زي ما هي. */
      try {
        var _scm = window.sceneImg ? window.sceneImg(ch) : '';
        /* الصور المدمجة موجودة في assets/letters/let-<name>-1200.webp
           — كان بيبني /letters/merged/let- والمجلد ده مش موجود خالص (404) */
        /* لو فيه طبقة حرف نصية كبيرة، الصورة تفضل من غير الحرف المدمج —
           وإلا الحرف يبان مرتين (عيب شاشة). */
        var _mp = _hasBigLetter ? '' : String(_scm || '').replace('/scenes/scene-', '/letters/let-');
        if (_mp) {
          var _mi = pic.querySelector('img');
          if (_mi) {
            var probe = new Image();
            probe.onload = function () {
              try {
                _mi.src = _mp; _mi.className = 'merged-img';
                sayAlong.classList.add('is-merged');
                sayAlong.setAttribute('data-merged', '1');
                /* v948: الصورة تاخد مقاس إطارها بالبكسل صريح، وتتشال سمات width/height */
                try {
                  /* v956: القياس والتنسيق بقوا في lesson-template.css —
                     الإطار ٤:٣ والصورة contain جواه، والحرف الكبير بياخد الباقي.
                     الدالة لسه موجودة (كل الهوكس تحتها بتنده عليها) لكن مش بتكتب
                     أي inline style، عشان الـCSS يبقى هو المصدر الوحيد للمقاسات. */
                  var _fitPic = function () {
                    try {
                      var _fig = sayAlong.querySelector('.sa-pic');
                      var _im = _fig ? _fig.querySelector('img') : null;
                      if (!_fig || !_im) return;
                      var _fb = _fig.getBoundingClientRect();
                      var _ib = _im.getBoundingClientRect();
                      window.__picFit = {
                        figW: Math.round(_fb.width), figH: Math.round(_fb.height),
                        imgW: Math.round(_ib.width), imgH: Math.round(_ib.height),
                        fit: getComputedStyle(_im).objectFit
                      };
                    } catch (e1) {}
                  };
                  _fitPic();
                  setTimeout(_fitPic, 60); setTimeout(_fitPic, 300); setTimeout(_fitPic, 900); setTimeout(_fitPic, 1600);
                  if (window.ResizeObserver && !sayAlong.__picRO) {
                    sayAlong.__picRO = new ResizeObserver(function () { _fitPic(); });
                    var _c9 = sayAlong.closest('.step-card');
                    if (_c9) sayAlong.__picRO.observe(_c9);
                    var _f9 = sayAlong.querySelector('.sa-pic');
                    if (_f9) sayAlong.__picRO.observe(_f9);
                  }
                  if (!window.__picFitHooked) {
                    window.__picFitHooked = 1;
                    window.addEventListener('resize', function () { setTimeout(_fitPic, 60); });
                    try { if (window.visualViewport) visualViewport.addEventListener('resize', function () { setTimeout(_fitPic, 60); }); } catch (e2) {}
                  }
                } catch (e3) {}
              } catch (eMg) {}
            };
            probe.src = _mp;
          }
        }
      } catch (eMG) {}
      /* العرض والارتفاع بيتحكموا من responsive.css — مفيش inline */
      sayAlong.appendChild(pic);
    } else {
      sayAlong.classList.add('sa-letteronly');
    }
    var saTxt = el('div', 'sa-txt');
    saTxt.appendChild(el('div', 'sa-h', 'قولها معايا'));
    var saChEl = el('div', 'sa-ch', ch);
    
    saTxt.appendChild(saChEl);
    /* الحرف في الصورة المختومة طالع تقيل ومش مقروء (حدود خارجية).
       بنحط حرف HTML بنفس مكوّن الكارت (نفس الخط والوزن واللون، من غير حدود) فوق مكانه بالظبط. */
    var stamped = picId ? sayAlong.querySelector('.pre-ill.has-letter-img') : null;
    if (stamped && !sayAlong.classList.contains('is-merged')) {
      /* كارت الحرف: كارت مستقل جنب كارت الصورة (مش فوقها) */
      saTxt.className = 'sa-letter-card';
      var over = el('div', 'sa-letter-over', String(ch));
      over.setAttribute('aria-hidden', 'true');
      /* v963: الحرف الكبير صورة PNG كمان في دروس pre-let-* (دروس الحروف الحقيقية)
         — نفس سبب v961: مقاييس الخط بتختلف على كل جهاز والحبر بيتقص. */
      var _letterEl = over;
      try {
        var _hx = [];
        var _cs0 = String(ch || '');
        for (var _ci0 = 0; _ci0 < _cs0.length; _ci0++) { _hx.push(_cs0.codePointAt(_ci0).toString(16)); }
        var _gimg2 = el('img', 'sa-letter-over sa-letter-img');
        _gimg2.alt = _cs0;
        _gimg2.setAttribute('decoding', 'sync');
        _gimg2.src = 'assets/letters/glyph/' + _hx.join('-') + '.png';
        _gimg2.onerror = function () {
          try { if (_gimg2.parentNode) { _gimg2.parentNode.replaceChild(over, _gimg2); } } catch (eG2) {}
        };
        _letterEl = _gimg2;
        try { window.__bigLetter = 'img:' + _gimg2.src.split('/').pop(); } catch (eBL2) {}
        /* v965: حرف واحد بس — نشيل النص من الكارت خالص لما الصورة موجودة */
        try {
          var _kill = saTxt.querySelectorAll('.sa-ch, .sa-h');
          for (var _ki = 0; _ki < _kill.length; _ki++) { if (_kill[_ki].parentNode) _kill[_ki].parentNode.removeChild(_kill[_ki]); }
        } catch (eKill) {}
      } catch (eGL) {}
      saTxt.insertBefore(_letterEl, saTxt.firstChild);
      sayAlong.insertBefore(saTxt, stamped);
      /* الحرف لازم يقعد جوه الكارت من غير ما يتقص: نقيس العرض الحقيقي ونصغّر لو محتاج */
      var fitLetter = function () {
        if (_letterEl && _letterEl.tagName === 'IMG') return;   /* v963: الصورة بتتمدد بالـCSS */
        var innerW = saTxt.clientWidth - 16;
        var innerH = saTxt.clientHeight - 16;
        if (!(innerW > 0) || !(innerH > 0)) return;
        over.style.removeProperty('font-size');
        var cs = getComputedStyle(over);
        var fs = parseFloat(cs.fontSize) || 64;
        var inkW = 0, inkH = 0;
        try {
          var cx = document.createElement('canvas').getContext('2d');
          cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
          var m = cx.measureText(String(ch));
          inkW = (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0) || m.width;
          inkH = (m.actualBoundingBoxAscent || fs * 0.7) + (m.actualBoundingBoxDescent || 0);
        } catch (e) { inkW = over.scrollWidth || fs; inkH = fs * 0.7; }
        if (!(inkW > 0)) inkW = fs;
        if (!(inkH > 0)) inkH = fs * 0.7;
        /* الحرف يملأ ٦٨٪ من ارتفاع الكارت و٨٦٪ من عرضه — ده أهم عنصر في الدرس */
        var k = Math.min((innerH * 0.60) / inkH, (innerW * 0.80) / inkW);
        var next = Math.max(28, Math.round(fs * k));
        over.style.setProperty('font-size', next + 'px', 'important');
        over.setAttribute('data-fit', Math.round(over.getBoundingClientRect().width) + 'x' + Math.round(over.getBoundingClientRect().height) + ' in ' + Math.round(innerW) + 'x' + Math.round(innerH) + ' fs ' + next);
      };
      requestAnimationFrame(fitLetter);
      setTimeout(fitLetter, 250);
    }
    sayAlong.appendChild(saTxt);
    step1.appendChild(sayAlong);
    /* صورة الدرس بتظهر مرة واحدة بس في رأس الشاشة (الهيرو) — كارت «اسمع» بيعرض
       الحرف/الرقم الكبير، عشان الصورة ما تتكررش مرتين على نفس الشاشة. */

    var _saRef = null;
    var listen = el('button', 'btn ghost sm say-again'); listen.innerHTML = '<svg class="sa-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg> اسمع تاني';
    listen.type = 'button';
    listen.style.display = 'none';
    var keys = [ls.id, 'dars-' + ls.id];
    var listenNote = el('div', 'step-note', 'اسمع من الكبير اللي جنبك');
    listenNote.style.display = 'none';
    /* في دروس الحروف الصورة المختومة بتقول كل حاجة — السطر التوضيحي كان بيتقطع تحت الزرار */
    /* الحرف جوّه صورة «اسمع» مرسوم صغير (شرطة في الركن) — الطفل لازم يشوفه كبير.
       طبقة حرف نصية كبيرة جنب الصورة، بنفس الحرف وبخط عربي واضح. */
    var _hasBigLetter = false;
    try {
      if (!/^pre-/.test(String(ls.id || '')) && ch && !sayAlong.classList.contains('sa-letteronly')) {
        /* v961: الحرف الكبير بقى صورة PNG — مش عقدة نص.
           السبب: مقاييس الخط مختلفة على كل جهاز، والحبر كان بيتقص على كروم أندرويد. */
        var _ch = String(ch || '');
        var _cp0 = _ch.codePointAt(0);
        var _hasGlyphPng = (_ch.length === 1 && _cp0 >= 0x0621 && _cp0 <= 0x064a);
        if (_hasGlyphPng) {
          var _gimg = el('img', 'sa-bigletter sa-bigletter-img');
          _gimg.alt = _ch;
          _gimg.setAttribute('decoding', 'sync');
          _gimg.src = 'assets/letters/glyph/' + _cp0.toString(16) + '.png';
          _gimg.onerror = function () {
            try {
              var _d = el('div', 'sa-bigletter', _ch);
              if (_gimg.parentNode) _gimg.parentNode.replaceChild(_d, _gimg);
            } catch (eGf) {}
          };
          sayAlong.appendChild(_gimg);
        } else {
          sayAlong.appendChild(el('div', 'sa-bigletter', _ch));
        }
        /* v965: حرف واحد بس — لو الحرف الكبير اتعمل، نشيل كارت الحرف الصغير */
        try {
          var _lc = sayAlong.querySelector('.sa-letter-card');
          if (_lc && _lc.parentNode) _lc.parentNode.removeChild(_lc);
        } catch (eLC) {}
        _hasBigLetter = true;
      }
    } catch (eBL) {}
    var hasStampedPic = !!(picId && sayAlong.querySelector('.pre-ill.has-letter-img'));
    if (hasStampedPic) { listenNote.style.display = 'none'; listenNote.setAttribute('aria-hidden', 'true'); }
    var hitKey = null, autoPlayed = false;

    var letterRetried = false;
    function playLetter(auto) {
      if (!hitKey || listen.disabled) return;
      listen.disabled = true;
      if (!auto) listen.innerHTML = '<svg class="sa-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg> اسمع تاني';
      if (window.Sound) Sound.unlock();
      /* شبكة أمان: إعادة محاولة صامتة مرة واحدة، وبعدها الخطوة تتفتح —
         مفيش أي نص خطأ بيظهر للطفل. */
      var audioDone = false;
      var guard = audioLater(function () {
        if (audioDone) return;
        listen.disabled = false;
        listen.innerHTML = '<svg class="sa-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg> اسمع تاني';
        if (!letterRetried) { letterRetried = true; playLetter(auto); return; }
        _doneNode(step1, auto);
      }, 6000);
      /* قناة واحدة: نسكّت أي صوت شغّال، وبعدها نداء واحد للحرف (نفسه فيه الكلمة) */
      var _played = false;
      try {
        _played = window.SayNow ? SayNow.sayNow(function () {
          Voice.play(hitKey, { onEnd: function () {
            audioDone = true; clearTimeout(guard);
            listen.disabled = false;
            listen.innerHTML = '<svg class="sa-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg> اسمع تاني';
            _doneNode(step1, auto);
            sayAlong.classList.add('is-now');
          } });
        }, { force: true }) : false;
      } catch (eSN) {}
      if (!_played) Voice.play(hitKey, { onEnd: function () {
        audioDone = true; clearTimeout(guard);
        listen.disabled = false;
        listen.innerHTML = '<svg class="sa-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg> اسمع تاني';
        _doneNode(step1, auto);   /* نجمة لو الطفل هو اللي داس */
        sayAlong.classList.add('is-now');
      } });
    }

    if (window.Voice) {
      /* الحروف الزيادة (٢٩–٣٣): كليب الحرف الأساسي بيقول كلمة حرف تاني
         («أَلِف . ا . أَسَد» في درس «أَلِف (ا)» وكلمته إِبْرِيق) — فبنقدّم كليب كلمة الدرس. */
      try {
        var _exM = /^kg1-ar-let-(29|30|31|32|33)$/.test(String(ls.id || ''));
        var _lw2 = (window.LETTER_WORDS || {})[ch] || null;
        var _w2 = (ls.blocks || []).map(function (b) {
          var m = b && b.t === 'p' ? /كلمة الدرس: (.+)$/.exec(String(b.x || '')) : null;
          return m ? m[1] : null;
        }).filter(Boolean)[0] || (_lw2 && _lw2.w);
        if (_exM && _w2 && Voice.wordKey) { var _wk = Voice.wordKey(_w2); if (_wk) keys.push(_wk); }
      } catch (eEx) {}
      var lk = Voice.letterKey(ch);
      if (lk) keys.push(lk);
      Voice.loadIndex().then(function (ix) {
        for (var i2 = 0; i2 < keys.length; i2++) { if (keys[i2] && ix[keys[i2]]) { hitKey = keys[i2]; break; } }
        if (!hitKey) {
          listenNote.textContent = 'اسمع من الكبير اللي جنبك الأول';
          if (!hasStampedPic) listenNote.style.display = '';
          if (stepsWrap && stepsWrap.__drop) stepsWrap.__drop(0);
          return;
        }
        listen.style.display = '';
        listen.innerHTML = '<svg class="sa-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg> اسمع تاني';
        listen.onclick = function (e) {
          e.preventDefault();
          playLetter(false);
          /* الدوسة نفسها فعل الطفل — النجمة عليها، مش على انتهاء الصوت */
          try { _doneNode(step1); } catch (e2) {}
        };
        /* النطق التلقائي: الحرف بيتقال لوحده أول ما الخطوة تفتح (من غير نجمة)،
           والنجمة على فعل الطفل لما يدوس «اسمع الحرف» */
        /* ممنوع نطق تلقائي عند فتح الخطوة — الصوت بس لما الطفل يدوس «اسمع الحرف» */
      }).catch(function () { if (!hasStampedPic) listenNote.style.display = ''; });
    } else if (!hasStampedPic) { listenNote.style.display = ''; }
    step1.appendChild(listen);
    step1.appendChild(listenNote);

    /* ---------- خطوة ٢: اكتب بإيدك ---------- */
    var step2 = el('div', 'step-card');
    step2.appendChild(el('div', 'step-h', '٢) اكتب'));
    /* الوضع المُوجَّه (زي شاطر) افتراضيًا، والرسم الحر بتاعنا جنبه بمفتاح */
    var _padWrap = el('div', 'write-wrap');
    step2.appendChild(_padWrap);
    var _tpSrc = null;
    try { _tpSrc = (window.letterImg ? window.letterImg(ch) : null) || (typeof letterSrc !== 'undefined' ? letterSrc : null) || null; } catch (eSrc) {}
    var _wonWrite = function () {
      /* مكان اللوحة في الـDOM مش رقم ثابت */
      var wi = -1;
      try { var _all = stepsWrap ? stepsWrap.querySelectorAll('.step-card') : []; wi = Array.prototype.indexOf.call(_all, step2); } catch (eI) {}
      if (wi < 0) wi = 2;
      try { if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(wi); } catch (eW) {}
      /* v1026: ح · س بيحققوا الفوز من غير ما ينادوا onDone، فالمدح والانتقال
         مايحصلوش والطفل يفضل واقف. لو لسه واقف بعد ١.٨ث نكمّل إحنا. */
      /* v1041: اتشال — كان بيقدّم كارت الكتابة لوحده بعد ١.٨ث + مدة المدح (≈٣ث)،
         ويرجع يشتغل تاني بعد «رجوع». التقديم بقى بدوسة الطفل بس. */
    };
    function mountFree() {
      _padWrap.innerHTML = '';
      if (!window.TracePad) return;
      _padWrap.appendChild(TracePad({ guide: ch, guideSrc: _tpSrc, title: '✍️ اكتب بإيدك', note: 'اكتب الحرف بإيدك',
        onWin: _wonWrite, onDone: function () {
          var wi = -1;
          try { var _a2 = stepsWrap ? stepsWrap.querySelectorAll('.step-card') : []; wi = Array.prototype.indexOf.call(_a2, step2); } catch (eI2) {}
          goStep(wi >= 0 ? wi + 1 : ((stepsWrap && stepsWrap.__cur) ? stepsWrap.__cur() + 1 : 1));
        } }));
    }
    /* أسماء ضربات الحرف: النص بيقول الضربة الناقصة بالتحديد («فاضل الهمزة») */
    /* الحروف بالهمزة (أ إ آ ئ ؤ): الحرف كله ضربة واحدة للطفل — مفيش «فاضل: العمود» */
    var _hamzaLetter = ('أإآئؤ').indexOf(String(ch)) >= 0;
    var _strokeNames = _hamzaLetter ? [] : ['الضربة الأولى', 'الضربة التانية', 'الضربة التالتة'];
    function _setTodo(i) {
      try {
        if (!step2 || !step2.dataset) return;
        if (i == null || i >= _strokeNames.length) { delete step2.dataset.todo; }
        else { step2.dataset.todo = _strokeNames[i]; }
        if (stepsWrap && stepsWrap.__refresh) stepsWrap.__refresh();
      } catch (eTd) {}
    }
    function mountGuided() {
      _padWrap.innerHTML = '';
      if (!window.GuidedTrace) return mountFree();
      _setTodo(0);
      _padWrap.appendChild(GuidedTrace({ guide: ch, title: 'علّم الحرف بإيدك',
        onStroke: function (si) { _setTodo(si); },
        onReset: function () { _setTodo(0); try { if (stepsWrap && stepsWrap.__undo) stepsWrap.__undo(2); } catch (eUR) {} try { if (step2 && step2.__pollReset) step2.__pollReset(); } catch (eUR3) {} try { if (stepsWrap && stepsWrap.__refresh) stepsWrap.__refresh(); } catch (eUR2) {} },
        onWon: function () { try { if (stepsWrap && stepsWrap.__refresh) stepsWrap.__refresh(); } catch (eW3) {} },
        onDone: function () {
          /* v1041: الحرف مكتوب = الخطوة خلصت و«التالي» اتفتح. مفيش تقديم تلقائي:
             أمين شاف الكارت بيتقدّم لوحده بعد ٤-٥ ثواني، وكل مرة يرجع بالـ«رجوع»
             التايمر بيرجع يشتغل تاني. التقديم بقى بيد الطفل وبس. */
          _setTodo(null); _wonWrite();
        } }));
    }
    /* v895: «التالي» مايبقاش زرار ميّت في خطوة الكتابة.
       الطفل اللي رسم ≥٦٠٪ الخطوة تتعلّم مكتملة لوحدها، واللي داس «التالي»
       بعد ما رسم ≥٤٠٪ الخطوة تكمّل — مش يفضل واقف مكانه. */
    try {
      var _cv895 = step2.querySelector('.tp-canvas, .gt-canvas, canvas');
      var _won895 = false;
      var _poll895 = null, _pollStart895 = 0;
      window.__pollLog = window.__pollLog || [];
      var _plog = function (ev, extra) {
        try {
          if (window.__pollLog.length > 500) window.__pollLog.shift();
          window.__pollLog.push({ t: Date.now(), ev: ev, step: (stepsWrap && stepsWrap.__cur) ? stepsWrap.__cur() : -1, won: _won895, extra: extra == null ? null : extra });
        } catch (ePl) {}
      };
      var _pct895 = function () { try { return +(_cv895 && _cv895.getAttribute('data-progress')) || 0; } catch (e) { return 0; } };
      var _fin895 = function () { if (_won895) return; _won895 = true; try { _wonWrite(); } catch (eF) {} };
      /* v1047: المؤقت ملك الخطوة — بيتقفل لما نسيبها وبيبدأ من جديد لما نرجع لها،
         وحالته (_won895) بتتصفّر مع كل دخول. قبل كده كان شغّال على طول وبيضرب
         كل ٣٠٠ms والطفل في خطوة تانية. */
      var _stopPoll895 = function (why) {
        if (_poll895) { clearInterval(_poll895); _poll895 = null; _plog('clear', why); }
      };
      var _startPoll895 = function (why) {
        _stopPoll895('restart');
        _plog('start', why || null);
        _pollStart895 = Date.now();
        _poll895 = setInterval(function () {
          _plog('tick');
          try {
            if (_won895) { _stopPoll895('won'); return; }
            if (!step2 || !step2.offsetParent || step2.getBoundingClientRect().height < 20) return;
            var c = step2.querySelector('.tp-canvas, .gt-canvas, canvas');
            var p = c ? (+c.getAttribute('data-progress') || 0) : 0;
            if (p >= 95) _fin895();   /* v1041: 40% كانت بتعتبر نص الحرف خلاص — الحرف لازم يتكتب */
          } catch (eP) {}
        }, 300);
      };
      /* الزرار ممكن يتعمل بعد الماونت، فبنسمع على المستند (capture) مش على عنصر بعينه */
      var _onDocClick895 = function (ev) {
        try {
          var t = ev.target && ev.target.closest ? ev.target.closest('.steps-foot button, .steps-foot .btn') : null;
          if (!t || _won895) return;
          if (!step2 || !step2.offsetParent || step2.getBoundingClientRect().height < 20) return;
          if (/اسمع/.test(t.textContent || '')) return;
          if (_pct895() >= 90) {
            _fin895();
            setTimeout(function () { try { if (!t.disabled) t.click(); } catch (eC) {} }, 90);
          }
        } catch (eCl) {}
      };
      document.addEventListener('click', _onDocClick895, true);
      /* خروج من الخطوة: المؤقت والمستمع بيتشالوا */
      step2.__dispose = function () {
        _stopPoll895('step-leave');
        try { document.removeEventListener('click', _onDocClick895, true); } catch (eD1) {}
      };
      /* دخول الخطوة: حالة المؤقت تتصفّر ويبدأ من جديد */
      step2.__resume = function () {
        _won895 = false;
        try { document.addEventListener('click', _onDocClick895, true); } catch (eR0) {}
        _startPoll895('enter');
      };
      /* «ابدأ من جديد»: نفس التصفير */
      step2.__pollReset = function () { _won895 = false; _startPoll895('reset'); };
    } catch (e895) {}
    var _hasGuided = false;
    try { var _tb = (window.LT_STROKES || (window.LetterTrace && window.LetterTrace.strokes) || {}); var _tk = (window.LetterTrace && LetterTrace.keyOf) ? LetterTrace.keyOf(ch) : ch; _hasGuided = !!_tb[_tk] || !!_tb[ch]; } catch (eHG) {}
    if (_hasGuided) mountGuided(); else mountFree();
    /* زر «ارسم لوحدي» اتشال: كان بيتقطع تحت شريط «التالي» ومش ليه لازمة في وضع التعلّم */
    /* أي رسم حقيقي بإيد الطفل بيفتح «التالي» — مش لازم يخلّص الخرز كله */
    try {
      var _tpCv = step2.querySelector('.tp-canvas');
      if (_tpCv) {
        var _moved = 0, _lastP = null;
        _tpCv.addEventListener('pointerdown', function (e0) { _moved = 0; _lastP = { x: e0.clientX, y: e0.clientY }; }, { passive: true });
        _tpCv.addEventListener('pointermove', function (e0) {
          if (!_lastP) return;
          _moved += Math.abs(e0.clientX - _lastP.x) + Math.abs(e0.clientY - _lastP.y);
          _lastP = { x: e0.clientX, y: e0.clientY };
        }, { passive: true });
        _tpCv.addEventListener('pointerup', function () {
          /* في الوضع المُوجَّه «التالي» ميقفلش غير لما كل الضربات تخلص —
             الحركة لوحدها مش إتمام (كان بيدي طريق للهروب من الهمزة عند ٥٠٪) */
          if (!_hasGuided && _moved > 40) { try { _doneNode(step2); } catch (e1) {} }
        }, { passive: true });
      }
    } catch (eTp) {}

    /* ---------- خطوة ٣: تدرّب + قول ---------- */
    var step3 = el('div', 'step-card');
    step3.appendChild(el('div', 'step-h', '٣) العب واتكلم'));
    /* الصورة الكبيرة في خطوة «انطق»: نفس كارت خطوة «اسمع»، مش thumbnail */
    if (picId) {
      var mp = preIll(ls, picId);
      mp.classList.add('mic-pic');
      step3.appendChild(mp);
    }
    if (W) {
      var train = el('div', 'train-card');
      train.appendChild(el('div', 'tr-title', 'تدرّب'));
      var row = el('div', 'tr-row');
      if (!picId) {
        var pic = el('div', 'tr-pic');
        if (W.svg) { pic.innerHTML = W.svg; } else { pic.textContent = W.e || ''; }
        row.appendChild(pic);
      }
      var w = W.w || '';
      var hl = el('div', 'tr-word');
      hl.innerHTML = '<span class="hl">' + w.charAt(0) + '</span>' + w.slice(1);
      row.appendChild(hl);
      train.appendChild(row);
      train.appendChild(el('div', 'tr-note', 'الحرف في أول الكلمة'));
      step3.appendChild(train);
    }
    var doneBtn = el('button', 'btn ' + (state.learned['dars_' + ls.id] ? 'ghost' : 'coral') + ' wide',
      state.learned['dars_' + ls.id] ? '✅ خلّصت الحرف' : '⭐ خلّصت الحرف');
    doneBtn.type = 'button';
    doneBtn.onclick = function (e) {
      e.preventDefault();
      awardLesson(ls, 'pre', doneBtn, hostSection || s, bookId, idx);
    };
    /* الطفل بيقول الكلمة («أسد») أو الحرف — والمطابقة بقت حقيقية، فالكلمة مش بتهرّب */
    var micTargets = [ch];
    try {
      /* كلمة الحرف: المفاتيح في LETTER_WORDS مكتوبة بالهمزة «ا» مش «أ» — لازم نوحّد قبل البحث */
      var LW = window.LETTER_WORDS || {};
      var _mk = ch;
      if (!LW[_mk]) { _mk = String(ch).replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
      var _mw = LW[_mk] || LW[String(ch)] || null;
      if (_mw && _mw.w) micTargets.push(_mw.w);
      /* الحروف الزيادة (٢٩–٣٣): كلمة الدرس الحقيقية من بياناته — LETTER_WORDS فيها
         «ا: أَسَد» فدرس «أَلِف (ا)» كان بيقول «قول أَسَد» وكلمته إِبْرِيق. */
      try {
        if (/^kg1-ar-let-(29|30|31|32|33)$/.test(String(ls.id || ''))) {
          var _bw = (ls.blocks || []).map(function (b) {
            var m = b && b.t === 'p' ? /كلمة الدرس: (.+)$/.exec(String(b.x || '')) : null;
            return m ? m[1] : null;
          }).filter(Boolean)[0];
          if (_bw) micTargets = [ch, _bw];
        }
      } catch (eBw) {}
    } catch (eMW) {}
    var _mLabel = micTargets.length > 1 ? micTargets[1] : 'الحرف';
    var micWrapL = micCard(micTargets, _mLabel, 'قول ' + _mLabel, function () { _doneNode(step3); },
      { say: function () { try { playLetter(true); } catch (eS0) {} },
        /* v1040: كليب الكلمة اللي الدرس بيلعبها = مرجع DTW على السيرفر.
           قبل كده كان المرجع بيتطلب بكلمة فـVoice.letterKey بترجع null،
           فالحكم السريع (٢٦٠ms) كان مابيتشغّلش خالص وكل محاولة تستنى whisper (١٣–٣٠ ثانية). */
        refKey: (ls && ls.id) ? (ls.id + '-word') : null });
    step3.appendChild(micWrapL);
    var skipWrapL = micSkipBtn(function () {
      /* «كمّل من غير مايك» بتعدّي خطوة النطق بس — قبل كده كانت بتنهي الدرس
         كله وتدّي نجمة، فالطفل يخلص وهو ماعملش التلوين ولا اللعب. */
      try { _doneNode(step3); } catch (eSC) {}
    });
    /* التخطي مخفي لحد ٣ محاولات مايك */
    skipWrapL.classList.add('mic-skip-sm');
    skipWrapL.classList.add('is-locked');
    window.__micSkipShow = function () { try { skipWrapL.classList.remove('is-locked'); skipWrapL.style.display = ''; } catch (e) {} };
    /* __show لازم تشيل is-locked — قبل كده كانت بتظهر النص والزرار يفضل
       مقاسه ٠×٠ (الكلاس بيخفيه)، فالطفل من غير مايك ماكانش يقدر يعدّي. */
    try {
      var _origSkipShow = skipWrapL.__show;
      skipWrapL.__show = function (msg) {
        if (typeof _origSkipShow === 'function') { try { _origSkipShow(msg); } catch (e9) {} }
        /* بعد الأصل: الأصل ممكن يخفي الزرار لو المحاولات أقل من ٣، وده اللي
           كان بيخليه ٠×٠ في حالة «مفيش مايك». */
        try {
          skipWrapL.classList.remove('is-locked'); skipWrapL.classList.remove('mic-skip-sm');
          skipWrapL.style.display = '';
          if (msg) skipWrapL.textContent = msg;
        } catch (e0) {}
      };
    } catch (eSS2) {}
    try { step3.insertBefore(skipWrapL, micWrapL.nextSibling); } catch (e) { step3.appendChild(skipWrapL); }
    var guideL = attachMicGuide(micWrapL, skipWrapL, ch, ls.id);
    /* المايك اتقفل أو مش موجود: الزرار يتفتح تلقائيًا بدل ما الطفل يقف مكانه */
    document.addEventListener('micblocked', function () {
      /* المايك مقفول: نفتح «كمّل» بس — مش ننهي الدرس. */
      /* __micSkipShow بتشيل is-locked بس، والكلاس التاني (mic-skip-sm) بيسيب
         الزرار ٠×٠ — فبننادي __show اللي بيشيل الاتنين وبيظهر الزرار فعلًا. */
      try {
        if (skipWrapL && typeof skipWrapL.__show === 'function') skipWrapL.__show('مفيش مايك — كمّل عادي');
        else if (window.__micSkipShow) window.__micSkipShow();
      } catch (eMB) {}
    });
    /* R5: إذن المايك — بنطلبه مرة واحدة. مرفوض = بنكمّل تلقائي،
       ولو المتصفح ما ردّش خلال ٢ ثانية بنظهر «كمّل من غير مايك» عشان مفيش طريق مسدود. */
    /* خطوة المايك مابتقفلش «التالي» أبدًا: الزرار شغال و«كمّل من غير مايك» ظاهر دايمًا */
    /* خطوة النطق مابتتعدّاش لوحدها: الطفل لازم ينطق الحرف صح (أو يقول «قلتها ✓»
       لو المايك مش متاح). «كمّل من غير مايك» بتظهر بس لما المايك يبقى مقفول/مش موجود. */
    setTimeout(function () {
      try {
        if (window.Mic && window.Mic.supported && !window.Mic.supported()) { skipWrapL.__show('مفيش مايك — كمّل عادي'); }
      } catch (e) {}
    }, 900);
    (function micPermissionPath() {
      /* العيب: لو المايك مش متاح كان بيقفل الدرس لوحده بعد ١٫٢ ثانية —
         الطفل بيشوف «برافو يا بَطَل» ونجمة من غير ما يعمل حاجة.
         دلوقتي بنعرض «كمّل من غير مايك» والطفل هو اللي يدوس. */
      /* v1040: ممنوع نطلب المايك من غير دوسة الطفل.
         كروم مابيعرضش نافذة الإذن لطلب من غير إيماءة، بيرفضه فورًا؛ والكود القديم
         كان بيحسب أي رفض «مش مسموح» ويخفي زرار المايك — فالطفل مايقدرش يطلب الإذن
         أبدًا والإذن بيفضل «اسأل». دلوقتي: بنقرا حالة الإذن بس. لو «مرفوض» بنقول
         للطفل يوصل للإعداد؛ لو «اسأل» بنسيب الزرار هو اللي يسأل وقت الدوس. */
      var showSkip = function (msg) { skipWrapL.__show(msg); };
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { showSkip('مفيش مايك — كمّل عادي'); return; }
      try {
        if (!(navigator.permissions && navigator.permissions.query)) return;   /* مش معروف: الزرار يسأل بنفسه */
        navigator.permissions.query({ name: 'microphone' }).then(function (st) {
          if (!st) return;
          var onState = function () {
            if (st.state === 'denied') showSkip('المايك مقفول للموقع ده — اسمح له من إعدادات المتصفح، أو دوس «قلتها»');
          };
          onState();
          try { st.onchange = onState; } catch (e0) {}
        }).catch(function () {});
      } catch (e) {}
    })();
    doneBtn.style.display = 'none';    /* النجمة والانتقال بيبدأوا بعد النطق أو «خلّص الدرس» */
    step3.appendChild(doneBtn);

    /* بلاش تعليمة تانية لنفس الحاجة — سطر واحد تحت المايك كفاية */

    /* خطوة لعبة حقيقية (المستوى الثاني بس دلوقتي): «اسمع والمس الهدف» من game-engine */
    var stepGame = null;
    var _withGame = /^kg[12]-ar-let-\d\d$/.test(String(ls.id || ''));
    /* دروس الحروف في التمهيدي: لعبتين من المحرك المسجّل (اسمع واختار + أول حرف) */
    var _preLet = /^pre-let-\d+$/.test(String(ls.id || '')) || /^en-l[12]-/.test(String(ls.id || '')) || /^kg[12]-ar-let-\d\d$/.test(String(ls.id || ''));
    if (_withGame && window.GameEngine && window.GameEngine.listenTarget) {
      stepGame = el('div', 'step-card');
      stepGame.appendChild(el('div', 'step-h', '٤) العب'));
      var gameHost = el('div', 'ge-host');
      stepGame.appendChild(gameHost);
      var mounted = false;
      stepGame.__mount = function () {
        if (mounted) return;
        mounted = true;
        try { window.__lessonGame = { data: { start: ls.id } }; } catch (e) {}
        var finishAll = function () { _doneNode(stepGame); };
        try {
          window.GameEngine.listenTarget(gameHost, function () {
            /* بعد جولة الحروف: جولة الصور في نفس المكان */
            if (window.GameEngine.listenPicture) { gameHost.innerHTML = ''; window.GameEngine.listenPicture(gameHost, finishAll); }
            else finishAll();
          });
        } catch (e) { finishAll(); }
      };
    }

    var preLetGames = [];
    if (_preLet && window.startGame) {
      (/^kg[12]-ar-let-\d\d$/.test(String(ls.id || '')) ? ['find'] : (/^en-l[12]-/.test(String(ls.id || '')) ? ['read', 'build'] : ['find', 'first'])).forEach(function (k) {
        var box = el('div', 'step-card');
        box.appendChild(el('div', 'step-h', (preLetGames.length ? '٥' : '٤') + ') العب'));
        var h = el('div', 'ge-host');
        box.appendChild(h);
        var mounted = false;
        box.__mount = function () {
          if (mounted) return;
          mounted = true;
          try {
            /* بيانات اللعبة من الدرس نفسه: عشان اللعبة تبقى عن حرف الدرس مش حرف عشوائي */
            if (k === 'find' && ls.game && ls.game.find) window.__lessonGame = { kind: 'find', data: ls.game.find, back: null };
            window.startGame(k, h, function () { _doneNode(box); });
          } catch (e) {}
        };
        preLetGames.push(box);
      });
    }
    if (window.LessonSteps) {
      /* الترتيب المعتمد للتمهيدي: ١ اسمع · ٢ انطق · ٣ اكتب · ٤ اختبر نفسك · ٥ العب */
      var isPre = /^pre-/.test(String(ls.id || '')) || /^kg[12]-ar-let-\d\d$/.test(String(ls.id || ''));
      var testBox = el('div', 'step-card');
      try { testBox.dataset.noAuto = '1'; } catch (eNA1) {}
      testBox.appendChild(el('div', 'step-h', '٤) اختبر نفسك'));
      testBox.__mount = function () {
        if (testBox.__built) return;
        testBox.__built = true;
        var qs = [];
        try { qs = (window.Tests && Tests.byLesson) ? Tests.byLesson(ls.id) : []; } catch (e0) {}
        qs = qs.filter(function (q) { return q && q.type === 'choice' && q.options && q.options.length && q.answer != null; });
        /* ممنوع نفس سؤال اللعبة يتكرر في المراجعة — نقص أي سؤال نصه زي نص سؤال اللعبة */
        try {
          var _gFind = ls.game && ls.game.find;
          if (_gFind && _gFind.answer) {
            var _gq = 'دوس على حرف «' + _gFind.answer + '»';
            var _gword = (window.LETTER_WORDS || {})[_gFind.answer];
            var _gq2 = _gword ? String(_gword.w) : '';
            var _kept = qs.filter(function (q) {
              var pr = String(q.prompt || q.q || '').replace(/\s+/g, ' ').trim();
              return pr !== _gq && (!_gq2 || pr !== _gq2);
            });
            if (_kept.length) qs = _kept;
          }
        } catch (eQF) {}
        /* ٣ أسئلة عشوائية من البنك كل محاولة — كان slice(0,3) بيدي نفس التلاتة
           بنفس الترتيب كل مرة، فالطفل اللي بيعيد الدرس يشوف نفس الأسئلة. */
        qs = (function (arr) {
          var a = arr.slice();
          for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
          return a.slice(0, Math.min(3, a.length));
        })(qs);
        var arN = function (n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); };
        /* عدّاد النجوم في الاختبار بيعرض نجوم الاختبار بس، وينتهي مساوي «جبت X من X» */
        var _tStars = 0;
        function _setCounter(n) { try { var _sc = document.getElementById('star-count'); if (_sc) { _sc.setAttribute('dir', 'ltr'); _sc.textContent = String(n); } } catch (eSC) {} }
        _setCounter(0);
        /* الزرار القديم بتاع الاختبار مالوش لازمة والأسئلة بقت جوه الخطوة */
        try { var _old = document.querySelector('.dh-test'); if (_old) _old.style.display = 'none'; } catch (e9) {}
        if (!qs.length) {
          /* مراجعة حقيقية: الحرف + كلمة + سؤال واحد + النجوم اللي كسبها */
          var _rvCh = (typeof lessonLetter === 'function' ? lessonLetter(ls) : null) || ch;
          var _rvName = { 'ا':'الألف','ب':'الباء','ت':'التاء','ث':'الثاء','ج':'الجيم','ح':'الحاء','خ':'الخاء','د':'الدال','ذ':'الذال',
            'ر':'الراء','ز':'الزاي','س':'السين','ش':'الشين','ص':'الصاد','ض':'الضاد','ط':'الطاء','ظ':'الظاء','ع':'العين',
            'غ':'الغين','ف':'الفاء','ق':'القاف','ك':'الكاف','ل':'اللام','م':'الميم','ن':'النون','ه':'الهاء','و':'الواو','ي':'الياء' }[_rvCh] || ('حرف ' + _rvCh);
          var rv = el('div', 'review');
          /* مفيش حرف شارد — الحرف جوه السؤال نفسه */
          var _rvW = (window.LETTER_WORDS || {})[_rvCh];
          if (_rvW && _rvW.w) rv.appendChild(el('div', 'rv-word', (_rvW.e ? _rvW.e + ' ' : '') + _rvW.w));
          rv.appendChild(el('div', 'rv-q', 'فين ' + _rvName + '؟'));
          var _rvOpts = [_rvCh];
          try {
            var _bkl = (typeof bk !== 'undefined' && bk && bk.lessons) ? bk.lessons : [];
            var _pool = _bkl.map(function (l2) { return (typeof lessonLetter === 'function' ? lessonLetter(l2) : null); })
              .filter(function (x2) { return x2 && x2 !== _rvCh; });
            for (var _oi = 0; _oi < _pool.length && _rvOpts.length < 3; _oi++) { if (_rvOpts.indexOf(_pool[_oi]) < 0) _rvOpts.push(_pool[_oi]); }
          } catch (eRv) {}
          while (_rvOpts.length < 3) { _rvOpts.push(['أ','ب','ت','م'][_rvOpts.length % 4]); }
          _rvOpts = _rvOpts.filter(function (x3, i3, arr) { return arr.indexOf(x3) === i3; }).slice(0, 3);
          _rvOpts.sort(function () { return Math.random() - 0.5; });
          var rvRow = el('div', 'rv-opts');
          var rvDone = false;
          _rvOpts.forEach(function (o2) {
            var ob = el('button', 'rv-opt', o2);
            ob.type = 'button';
            ob.onclick = function () {
              if (rvDone) return;
              if (o2 === _rvCh) {
                rvDone = true;
                ob.classList.add('is-ok');
                [].slice.call(rvRow.children).forEach(function (c2) { c2.disabled = true; });
                if (window.Sound) Sound.sfx.good();
                try { if (window.Celebrate) { Celebrate.burst(testBox); Celebrate.pulse(); } } catch (eCl) {}
                try { if (window.App && App.addStars) App.addStars(1); } catch (eCl2) {}
                if (window.Praise) Praise.show();
                rv.appendChild(el('div', 'rv-ok', 'شاطر! الحرف ده هو ' + _rvName));
                try { _doneCur(); } catch (eC4) {}
              } else {
                /* غلط: يبان غلط + الشريط يقول إيه اللي داس عليه وإيه الصح + التسلسل الصوتي */
                ob.classList.add('is-try');
                ob.classList.add('is-wrong');
                try { if (!/✗/.test(ob.textContent)) ob.textContent = '✗ ' + ob.textContent; } catch (eW1) {}
                try {
                  var _st = rv.querySelector('.rv-wrong');
                  if (!_st) { _st = el('div', 'rv-wrong'); rv.appendChild(_st); }
                  _st.textContent = (window.wrongStrip) ? window.wrongStrip(o2, _rvCh, true)
                    : ('غلط — ده «' + o2 + '»، وإحنا بندور على «' + _rvCh + '»');
                } catch (eW2) {}
                if (window.Sound) Sound.sfx.softWrong();
                try {
                  if (window.playWrong) window.playWrong((window.Tests && Tests.nameClip) ? Tests.nameClip(o2) : null, (window.Tests && Tests.nameClip) ? Tests.nameClip(_rvCh) : null, { letters: true });
                } catch (eW3) {}
              }
            };
            rvRow.appendChild(ob);
          });
          rv.appendChild(rvRow);
          var _stN = (window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars) || 0));
          var rvStars = el('div', 'rv-stars');
          for (var _si = 0; _si < Math.max(1, Math.min(10, _stN)); _si++) rvStars.appendChild(el('span', 'rv-star', '★'));
          rvStars.appendChild(el('span', 'rv-stars-n', 'نجومك: ' + ((window.App && App.arNum) ? App.arNum(_stN) : _stN)));
          rv.appendChild(rvStars);
          testBox.appendChild(rv);
          return;
        }

        var host = el('div', 'quiz-host');
        testBox.appendChild(host);
        var prog = el('div', 'quiz-prog', '');
        var startBtn = el('button', 'btn teal wide quiz-start', 'ابدأ الاختبار');
        startBtn.type = 'button';

        function showStart() {
          host.innerHTML = '';
          host.appendChild(startBtn);
          prog.textContent = '';
        }
        var okN = 0;
        var _firstOk = false;
        function doneAll() {
          host.innerHTML = '';
          prog.textContent = '';
          try {
            if (window.Celebrate) {
              /* سقف نجمة واحدة لسلسلة الألعاب كلها — كانت بتضيف عدد الجولات مرة واحدة */
              try { if (window.App && App.addStars && _tStars > 0) App.addStars(1); } catch (eAs2) {}
              _setCounter(_tStars);
              var _sum = function () {
                /* كارت فاضي بعد «كمّل» = فراغ ميت. ملخص الدرس: الحرف + النجوم + فعل واحد */
                try { _doneCur(); } catch (eC4b) {}
                try { _doneNode(stepGame); } catch (eC3b) {}
                try { var _ft = stepsWrap && stepsWrap.__foot; if (_ft) _ft.style.display = 'none'; } catch (eFt) {}
                /* كارت الاحتفال بيرجّع زرار الفوتر عند القفل — نأكّد الإخفاء بعده */
                setTimeout(function () {
                  try { var _ft2 = stepsWrap && stepsWrap.__foot; if (_ft2) _ft2.style.display = 'none'; } catch (eFt2) {}
                  try { var _nx2 = document.querySelector('.steps-foot .steps-next'); if (_nx2) _nx2.style.display = 'none'; } catch (eNx2) {}
                  try { var _lk2 = document.querySelector('.steps-lock'); if (_lk2) _lk2.style.display = 'none'; } catch (eLk2) {}
                }, 60);
                var _tot = (window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars) || 0));
                host.innerHTML = '';
                var sm = el('div', 'lesson-sum');
                sm.appendChild(el('div', 'sum-letter', String(ch)));
                sm.appendChild(el('div', 'sum-t', 'خلصت درس «' + (({ 'أ': 'الألف', 'ا': 'الألف' })[ch] || (window.letterName && window.letterName(ch)) || ch) + '»'));
                sm.appendChild(el('div', 'sum-stars', 'نجومك: ' + arN(_tot)));
                /* نهاية الدرس: كليب الانتقال المسجّل (كان موجود ومش مستخدم) */
                try { if (window.Voice && Voice.has && Voice.has('line-lessondone')) Voice.play('line-lessondone'); } catch (eLD) {}
                var goN = el('button', 'btn sun wide sum-go', 'كمّل للدرس اللي بعده');
                goN.type = 'button';
                goN.onclick = function (ev) {
                  ev.preventDefault();
                  /* الدرس اللي بعده من الراوت: #/dars/<book>/<idx> → idx+1.
                     آخر درس في المستوى مفيش بعده — كان بيرجع لقايمة الكتاب في صمت. */
                  var m = /^#\/dars\/([^\/]+)\/(\d+)/.exec(location.hash || '');
                  if (m && window.App && App.go) {
                    var _bId = m[1], _bIdx = parseInt(m[2], 10);
                    var _fb = null;
                    try { _fb = (window.__findBook ? window.__findBook(_bId) : null); } catch (eFb) { _fb = null; }
                    var _total = (_fb && _fb.book && _fb.book.lessons) ? _fb.book.lessons.length : 0;
                    if (_total && _bIdx + 1 >= _total) { window.__levelDone(host, _bId, _tot); return; }
                    App.go('#/dars/' + _bId + '/' + (_bIdx + 1));
                    return;
                  }
                  try { var _nx = document.querySelector('.steps-foot .steps-next'); if (_nx) _nx.click(); } catch (eNx) {}
                };
                sm.appendChild(goN);
                host.appendChild(sm);
                try { var _dot = document.querySelector('.step-dot.is-on'); if (_dot) _dot.classList.add('is-done'); } catch (eD) {}
              };
              Celebrate.win({ host: host, stars: ((window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars) || 0))), title: 'شاطر يا ' + ((window.KidName && window.KidName()) || 'بطل') + '!', sub: 'جبت ' + arN(okN) + ' من ' + arN(qs.length) + ' صح', onNext: function () { try { if (window.App && App.refreshStars) App.refreshStars(); } catch (eRS) {} _sum(); } });
              try { if (navigator.vibrate) navigator.vibrate(30); } catch (eV) {}
              return;
            }
          } catch (eCw) {}
          var fin = el('div', 'quiz-done');
          fin.appendChild(el('div', 'quiz-done-star', '⭐'));
          fin.appendChild(el('div', 'quiz-done-t', 'برافو! خلصت الاختبار'));
          fin.appendChild(el('div', 'quiz-done-s', 'جبت ' + arN(okN) + ' من ' + arN(qs.length) + ' صح'));
          var st = el('div', 'quiz-done-stars');
          for (var si = 0; si < qs.length; si++) st.appendChild(el('span', 'qz-star' + (si < okN ? ' on' : ''), si < okN ? '★' : '☆'));
          fin.appendChild(st);
          host.appendChild(fin);
          try { if (navigator.vibrate) navigator.vibrate(30); } catch (e1) {}
          try { if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good(); } catch (e2) {}
          _doneCur();
        }
        function showQ(i) {
          host.innerHTML = '';
          var q = qs[i];
          /* صوت السؤال لازم يتطلب في خطوة المراجعة زي أي خطوة */
          setTimeout(function () { try { window.__askClipFor(String(q.prompt || ''), ch); } catch (eQ) {} }, 300);
          prog.innerHTML = '<span class="qz-n">سؤال ' + arN(i + 1) + ' من ' + arN(qs.length) + '</span><span class="qz-dots">' +
            qs.map(function (_, k) { return '<i class="' + (k < i ? 'on' : (k === i ? 'cur' : '')) + '"></i>'; }).join('') + '</span>';
          var card = el('div', 'quiz-q');
          /* سؤال عن «اسم الحرف»: الحرف نفسه يبان كبير فوق السؤال */
          if (/اسم الحرف/.test(String(q.prompt || ''))) {
            card.appendChild(el('div', 'quiz-glyph', String(ch)));
          }
          card.appendChild(el('div', 'quiz-p', String(q.prompt || '')));
          try { card.setAttribute('data-answer', String(q.answer)); } catch (eA) {}
          var opts = el('div', 'quiz-opts');
          var answered = false;
          q.options.forEach(function (o, oi) {
            var b = el('button', 'quiz-o qcol-' + (oi % 3), String(o));
            b.type = 'button';
            b.onclick = function (e) {
              e.preventDefault();
              if (answered) return;
              if (String(o) === String(q.answer)) {
                answered = true;
                okN++;
                b.classList.add('is-ok');
                try { if (navigator.vibrate) navigator.vibrate(25); } catch (e1) {}
                try { if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good(); } catch (e2) {}
                /* نجمة بتطير للعدّاد + العدّاد ينبض */
                try { if (window.Celebrate) { Celebrate.flyStar(b); } } catch (eFs) {}
                _tStars++; _setCounter(_tStars);
                /* «خلّص الدرس» ميفتحش غير بعد آخر سؤال — الطفل مايتخطاش الاختبار */
                setTimeout(function () {
                  if (i + 1 < qs.length) { showQ(i + 1); }
                  else { try { _doneCur(); } catch (eQ4) {} doneAll(); }
                }, 620);
              } else {
                b.classList.add('is-try');
                setTimeout(function () { b.classList.remove('is-try'); }, 650);
              }
            };
            opts.appendChild(b);
          });
          card.appendChild(opts);
          host.appendChild(card);
        }
        startBtn.onclick = function (e) { e.preventDefault(); showQ(0); };
        /* المراجعة بتبدأ لوحدها: الحرف + كلمته + أول سؤال — مفيش زرار «ابدأ الاختبار» */
        showQ(0);
      };

      var playBox = el('div', 'step-card');
      try { playBox.dataset.noAuto = '1'; } catch (eNA2) {}
      playBox.appendChild(el('div', 'step-h', '٥) العب'));
      /* ---------- التمهيدي: ٣ ألعاب ورا بعض (توصيل · اختيار · بناء الكلمة) وبعدها نجمة ---------- */
      function prePairOf(chx) {
        try {
          if (typeof PRE_LETTERS !== 'undefined') {
            for (var pi = 0; pi < PRE_LETTERS.length; pi++) {
              if (PRE_LETTERS[pi][0] === chx) return { l: chx, w: preWordOf(PRE_LETTERS[pi][1]), e: PRE_LETTERS[pi][2] };
            }
          }
        } catch (eP) {}
        return { l: chx, w: '', e: '🔤' };
      }
      /* ===== لعبة ١: البالونات — يتعرّف على شكل الحرف ===== */
      function balloonGame(host, onDone) {
        host.innerHTML = '';
        window.__lessonGame = { kind: 'balloons', target: ch };
        var pool = [ch];
        try {
          /* المشتتات لازم تكون حروف مختلفة فعلاً عن الهدف — «ا» جنب «أ» بيبانوا نفس الحرف للطفل */
          var _bl = function (c) {
            try { if (typeof baseLetter === 'function') return baseLetter(c); } catch (eBL) {}
            return String(c || '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
          };
          (typeof PRE_LETTERS !== 'undefined' ? PRE_LETTERS : []).forEach(function (PL) {
            if (pool.length >= 3) return;
            if (_bl(PL[0]) !== _bl(ch) && pool.every(function (x) { return _bl(x) !== _bl(PL[0]); })) pool.push(PL[0]);
          });
        } catch (eP) {}
        var rounds = 3, r = 0;
        var head = el('div', 'balloon-head', '');
        var field = el('div', 'balloon-field');
        host.appendChild(head);
        /* نفس مكوّن الاستماع اللي في باقي الألعاب — البالونات كانت الوحيدة من غير زرار */
        try {
          var blLsn = window.GameListenBtn ? window.GameListenBtn() : null;
          if (blLsn) { blLsn.onclick = function () { sayLetter(); }; host.appendChild(blLsn); }
        } catch (eBLsn) {}
        host.appendChild(field);
        /* نفس ألوان الاختيارات في كل الألعاب — من متغيرات theme.css */
        var COLORS = ['var(--bal-a-fill)', 'var(--bal-b-fill)', 'var(--bal-c-fill)'];
        var LINES = ['var(--bal-a-line)', 'var(--bal-b-line)', 'var(--bal-c-line)'];
        var INKS = ['var(--bal-a-ink)', 'var(--bal-b-ink)', 'var(--bal-c-ink)'];

        function sayLetter() {
          try {
            var lk = (window.Voice && Voice.letterKey) ? Voice.letterKey(ch) : null;
            if (!lk) return;
            if (window.SayNow) SayNow.sayNow(function () { Voice.play(lk, {}); }, { force: true });
            else Voice.play(lk, {});
          } catch (eS) {}
        }

        /* الضغطة بره أي بالون: مفيش صوت ومفيش نص — الطفل يفتكر الشاشة مش شغالة.
           بنقول له يدوس على البالون، والنص بيرجع لوحده بعد ٢٫٢ ثانية. */
        var HINT_TXT = 'دوس على البالون اللي فيه «' + ch + '»';
        field.addEventListener('click', function (e) {
          try {
            if (e.target && e.target.closest && e.target.closest('.balloon')) return;
            head.textContent = HINT_TXT;
            head.classList.add('is-try');
            try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e1) {}
            setTimeout(function () {
              try { if (head.textContent === HINT_TXT) { head.classList.remove('is-try'); head.textContent = 'دوس على حرف «' + ch + '»'; } } catch (e2) {}
            }, 2200);
          } catch (e0) {}
        });
        function round() {
          if (r >= rounds) { window.__lessonGame = null; try { if (onDone) onDone(); } catch (e0) {} return; }
          r++;
          var n = (r === 1) ? 2 : 3;      /* أول جولة بالونتين، وبعدها ٣ */
          var opts = [ch];
          for (var i = 0; i < pool.length && opts.length < n; i++) if (opts.indexOf(pool[i]) < 0) opts.push(pool[i]);
          opts = opts.slice().sort(function () { return Math.random() - 0.5; });
          field.innerHTML = '';
          try { head.classList.remove('is-try'); } catch (eHt) {}
          head.textContent = 'دوس على حرف «' + ch + '»';
          opts.forEach(function (L, k) {
            var b = el('button', 'balloon'); b.setAttribute('data-letter', String(L)); b.setAttribute('aria-label', String(L)); b.appendChild(letterGlyph(String(L)));
            b.type = 'button';
            /* الحرف بلون الحبر الغامق مش أبيض — الأبيض على تلوين فاتح مش بيتقري */
            try {
              b.style.setProperty('background', COLORS[k % 3], 'important');
              b.style.setProperty('border-color', LINES[k % 3], 'important');
              b.style.setProperty('color', INKS[k % 3], 'important');
            } catch (eCol) {}
            b.style.animationDelay = (k * 0.4) + 's';
            b.onclick = function (e) {
              e.preventDefault();
              if (b.classList.contains('is-done')) return;
              if (L === ch) {
                /* صح: البالون ينتفخ + نجمة تطير للعدّاد + صوت فرح */
                b.classList.add('is-done', 'is-ok');
                /* صح = تعبئة خضراء واضحة (الأخضر هو لون الحالة الصح في التطبيق) */
                try {
                  b.style.setProperty('background', '#BFE8D8', 'important');
                  b.style.setProperty('border-color', '#0F766E', 'important');
                  b.style.setProperty('color', '#0F4D34', 'important');
                } catch (eGr) {}
                try { if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good(); } catch (e1) {}
                try { if (window.Celebrate) Celebrate.flyStar(b); } catch (eFs) {}
                head.classList.remove('is-try');
                head.textContent = 'برافو! ده حرف «' + ch + '»';
                setTimeout(round, 900);
              } else {
                /* غلط: رد فعل محسوس — صوت + تلوين كريمي + هزة + رسالة تفضل لحد الدوسة الجاية.
                   قبل كده كان نص العنوان بيتغيّر ١.١ ثانية وبس، فالطفل (والمراجع) ما شافوش حاجة. */
                try { if (window.Sound && Sound.sfx && Sound.sfx.bad) Sound.sfx.bad(); } catch (eBad) {}
                b.classList.add('is-shake');
                try {
                  b.style.setProperty('background', 'var(--err-bg)', 'important');
                  b.style.setProperty('border-color', 'var(--err-line)', 'important');
                  b.style.setProperty('color', 'var(--err-ink)', 'important');
                } catch (eErrCol) {}
                head.textContent = 'مش ده — دوّر على «' + ch + '»';
                head.classList.add('is-try');
                setTimeout(function () { b.classList.remove('is-shake'); }, 360);
                setTimeout(function () {
                  try {
                    b.style.setProperty('background', COLORS[k % 3], 'important');
                    b.style.setProperty('border-color', LINES[k % 3], 'important');
                    b.style.setProperty('color', INKS[k % 3], 'important');
                  } catch (eRestore) {}
                }, 900);
              }
            };
            field.appendChild(b);
          });
          sayLetter();
        }
        setTimeout(round, 250);
      }

      /* الحرف في البالون بيتـرسم بمسارات (SVG) مش بخط — الخط بيكسر «أ» */
      var BALLOON_PATHS = {
        '\u0623': ['M60 8 C46 6 40 14 52 18 L62 26', 'M52 34 L52 94']
      };
      function letterGlyph(ch) {
        /* الحرف في البالون يتكتب بخط التطبيق زي باقي الشاشة — الرسم اليدوي بـSVG
           طلع شكله «ـأ» ملزوق ومختلف عن الحروف التانية جنبه */
        return document.createTextNode(String(ch));
        var paths = BALLOON_PATHS[ch];
        if (!paths) return document.createTextNode(ch);
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('class', 'letter-svg');
        svg.setAttribute('aria-hidden', 'true');
        paths.forEach(function (d) {
          var pt = document.createElementNS(ns, 'path');
          pt.setAttribute('d', d);
          pt.setAttribute('fill', 'none');
          pt.setAttribute('stroke', 'currentColor');
          pt.setAttribute('stroke-width', '11');
          pt.setAttribute('stroke-linecap', 'round');
          pt.setAttribute('stroke-linejoin', 'round');
          svg.appendChild(pt);
        });
        return svg;
      }

      function matchGame(host, onDone) {
        host.innerHTML = '';   /* كل جولة بتبدأ نضيفة: السهم القديم بيتمسح مع الـDOM */
        var pairs = [prePairOf(ch)];
        var others = (ls.game && ls.game.find && ls.game.find.choices) || [];
        others.forEach(function (c2) {
          if (pairs.length >= 3 || c2 === ch) return;
          var p2 = prePairOf(c2);
          if (p2 && p2.w) pairs.push(p2);
        });
        /* الدرس الأول ملوش حروف سابقة: نكمّل من حروف التمهيدي عشان التوصيل يبقى ٣ أزواج */
        try {
          if (typeof PRE_LETTERS !== 'undefined') {
            for (var pi2 = 0; pi2 < PRE_LETTERS.length && pairs.length < 3; pi2++) {
              var chx = PRE_LETTERS[pi2][0];
              if (chx === ch) continue;
              var dup = false;
              pairs.forEach(function (q) { if (q.l === chx) dup = true; });
              if (dup) continue;
              var p3 = prePairOf(chx);
              if (p3 && p3.w) pairs.push(p3);
            }
          }
        } catch (eM) {}
        var top = el('div', 'play-top');
        top.appendChild(el('div', 'round', (window.SVGI ? SVGI('link', 16) : '') + ' وصّل الحرف بالكلمة'));
        host.appendChild(top);
        var grid = el('div', 'match-grid');
        var colL = el('div', 'match-col');
        var colW = el('div', 'match-col');
        grid.appendChild(colL); grid.appendChild(colW);
        host.appendChild(grid);
        /* طبقة السهم: SVG فوق اللعبة، مسارها من مستطيل العنصرين — فيت أي مقاس */
        var SVGNS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(SVGNS, 'svg');
        svg.setAttribute('class', 'match-arrow-layer');
        svg.setAttribute('aria-hidden', 'true');
        host.appendChild(svg);
        function clearArrow() { while (svg.firstChild) svg.removeChild(svg.firstChild); svg.setAttribute('data-arrows', '0'); }
        function drawArrow(fromEl, toEl) {
          try {
            var hr = host.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
            /* من نص الكارت لنص الكارت التاني — العمودين جنب بعض فالحافتين بيلزقوا في بعض */
            var x1 = a.left - hr.left + a.width / 2, y1 = a.top - hr.top + a.height / 2;
            var x2 = b.left - hr.left + b.width / 2, y2 = b.top - hr.top + b.height / 2;
            var mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 34;
            var d = 'M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2;
            var p = document.createElementNS(SVGNS, 'path');
            p.setAttribute('d', d);
            p.setAttribute('class', 'match-arrow');
            svg.appendChild(p);
            var len = 0;
            try { len = p.getTotalLength(); } catch (eL) { len = 200; }
            p.style.strokeDasharray = len + ' ' + len;
            p.style.strokeDashoffset = String(len);
            /* حركة رسم السهم */
            try {
              p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
            } catch (eA) { p.style.strokeDashoffset = '0'; }
            /* رأس السهم */
            var head = document.createElementNS(SVGNS, 'circle');
            head.setAttribute('cx', String(x2)); head.setAttribute('cy', String(y2)); head.setAttribute('r', '5');
            head.setAttribute('class', 'match-arrow-head');
            svg.appendChild(head);
            svg.setAttribute('data-arrows', String(svg.querySelectorAll('path').length));
          } catch (eD) {}
        }
        var need = pairs.length, got = 0, sel = null;
        var shuffled = pairs.slice().sort(function () { return Math.random() - 0.5; });
        pairs.forEach(function (p, k) {
          var b = el('button', 'match-tile match-letter', p.l);
          b.type = 'button';
          b.setAttribute('data-pair', String(k));
          b.onclick = function (e) {
            e.preventDefault();
            if (b.classList.contains('is-ok')) return;
            [].slice.call(colL.children).forEach(function (x) { x.classList.remove('is-sel'); });
            b.classList.add('is-sel');
            sel = b;
            try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e1) {}
          };
          colL.appendChild(b);
        });
        shuffled.forEach(function (p) {
          var idx = pairs.indexOf(p);
          var b = el('button', 'match-tile match-word');
          b.type = 'button';
          /* صورة الكلمة الحقيقية بدل الإيموجي — مفيش إيموجي في أي خيار لعبة */
          var _lc = String(p.l || '').trim().replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A');
          var _wk = (window.WORD_KEY_BY_CH || {})[_lc] || (window.WORD_KEY_BY_CH || {})[String(p.l || '').trim()] || null;
          var _wi = _wk ? ('assets/img/word-' + _wk + '-600.webp') : '';
          b.innerHTML = (_wi ? '<img class="mw-pic" src="' + _wi + '" alt="">' : '<span class="mw-e">' + (p.e || '') + '</span>')
            + '<span class="mw-w">' + (p.w || '') + '</span>';
          b.setAttribute('data-pair', String(idx));
          b.onclick = function (e) {
            e.preventDefault();
            if (b.classList.contains('is-ok') || !sel) return;
            if (sel.getAttribute('data-pair') === b.getAttribute('data-pair')) {
              sel.classList.remove('is-sel');
              sel.classList.add('is-ok');
              b.classList.add('is-ok');
              drawArrow(sel, b);
              /* المكافأة الصوتية بعد السهم: الحرف مرة واحدة من القناة الواحدة */
              try {
                var _pi = +b.getAttribute('data-pair');
                var _pr = pairs[_pi] || pairs[0] || {};
                var _lk2 = (window.Voice && Voice.letterKey) ? Voice.letterKey(_pr.l || ch) : null;
                if (_lk2 && window.SayNow) SayNow.sayNow(function () { Voice.play(_lk2, {}); }, { force: true });
              } catch (eSay2) {}
              sel = null; got++;
              try { if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good(); } catch (e2) {}
              if (got >= need) setTimeout(onDone, 650);
            } else {
              /* غلط: رجّة خفيفة بس — مفيش سهم ومفيش صوت فشل */
              b.classList.add('is-try');
              sel.classList.add('is-try');
              setTimeout(function () {
                b.classList.remove('is-try');
                if (sel) sel.classList.remove('is-try');
                [].slice.call(colL.children).forEach(function (x) { x.classList.remove('is-sel'); });
                sel = null;
              }, 600);
            }
          };
          colW.appendChild(b);
        });
      }
      /* السحب في لعبة التوصيل بيكمّل المطابقة زي الدوسة */
      try {
        var _dragSrc = null, _liveSvg = null, _livePath = null, _liveHead = null;
        var SVGNS2 = 'http://www.w3.org/2000/svg';
        function _liveLayer() {
          if (_liveSvg && _liveSvg.parentNode) return _liveSvg;
          _liveSvg = document.createElementNS(SVGNS2, 'svg');
          _liveSvg.setAttribute('class', 'match-arrow-layer match-live');
          _liveSvg.setAttribute('aria-hidden', 'true');
          playBox.appendChild(_liveSvg);
          _livePath = document.createElementNS(SVGNS2, 'path');
          _livePath.setAttribute('class', 'match-arrow match-arrow-live');
          _liveSvg.appendChild(_livePath);
          _liveHead = document.createElementNS(SVGNS2, 'circle');
          _liveHead.setAttribute('r', '6');
          _liveHead.setAttribute('class', 'match-arrow-head');
          _liveSvg.appendChild(_liveHead);
          return _liveSvg;
        }
        function _liveDraw(x, y) {
          if (!_dragSrc) return;
          _liveLayer();
          var hr = playBox.getBoundingClientRect(), a = _dragSrc.getBoundingClientRect();
          var x1 = a.left - hr.left + a.width / 2, y1 = a.top - hr.top + a.height / 2;
          var x2 = x - hr.left, y2 = y - hr.top;
          var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.min(40, Math.abs(y1 - y2) * 0.3 + 16);
          _livePath.setAttribute('d', 'M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2);
          _liveHead.setAttribute('cx', String(x2)); _liveHead.setAttribute('cy', String(y2));
          _liveSvg.setAttribute('data-drag', '1');
        }
        function _liveEnd() {
          try { if (_liveSvg && _liveSvg.parentNode) _liveSvg.parentNode.removeChild(_liveSvg); } catch (eL0) {}
          _liveSvg = null; _livePath = null; _liveHead = null;
        }
        playBox.addEventListener('pointerdown', function (e) {
          var b = e.target && e.target.closest ? e.target.closest('.match-letter') : null;
          _dragSrc = b || null;
          if (_dragSrc) { try { _dragSrc.classList.add('is-sel'); } catch (eD0) {} _liveDraw(e.clientX, e.clientY); }
        });
        document.addEventListener('pointermove', function (e) {
          if (!_dragSrc) return;
          _liveDraw(e.clientX, e.clientY);
          try {
            var under = document.elementFromPoint(e.clientX, e.clientY);
            var over = under && under.closest ? under.closest('.match-word') : null;
            [].slice.call(playBox.querySelectorAll('.match-word')).forEach(function (w2) {
              w2.classList.toggle('is-over', w2 === over);
            });
          } catch (eMv) {}
        }, { passive: true });
        document.addEventListener('pointerup', function (e) {
          if (!_dragSrc) return;
          var el2 = document.elementFromPoint(e.clientX, e.clientY);
          var w = el2 && el2.closest ? el2.closest('.match-word') : null;
          var src = _dragSrc;
          _liveEnd();
          try { src.classList.remove('is-sel'); } catch (eD1) {}
          [].slice.call(playBox.querySelectorAll('.match-word')).forEach(function (w3) { w3.classList.remove('is-over'); });
          _dragSrc = null;
          if (w) { try { src.click(); w.click(); } catch (e3) {} }
        });
        document.addEventListener('pointercancel', function () {
          _liveEnd();
          if (_dragSrc) { try { _dragSrc.classList.remove('is-sel'); } catch (eD2) {} }
          _dragSrc = null;
        });
      } catch (eDrag) {}
      /* ترتيب الصعوبة: تعرّف على الحرف (بالونات) ← وصل الحرف بالكلمة ← الباقي */
      /* التمهيدي: تعرّف على الحرف بس — مفيش بناء كلمة ولا تهجئة ولا عمودين */
      var preSeq = ['balloons', 'find'];
      playBox.__mount = function () {
        if (playBox.__seq) return;
        playBox.__seq = true;
        window.__playSeq = true;   /* نتيجة اللعبة: زرار واحد بس في سلسلة الدرس */
        var prog = el('div', 'play-seq', '');
        var host = el('div', 'ge-host');
        var starRow = el('div', 'play-star', '');
        starRow.style.display = 'none';
        playBox.appendChild(prog);
        playBox.appendChild(host);
        playBox.appendChild(starRow);
        var idxG = 0;
        function runOne() {
          if (idxG >= preSeq.length) {
            prog.textContent = '';
            host.innerHTML = '';
            var _stars = (window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars) || 0));
            starRow.innerHTML = '';
            /* لو Celebrate موجود، الملخص بيظهر في الأوفيرلاي — فممنوع نسيب شريط
               النجوم فاضي وظاهر في الكارت (كان بيبان كشريط أبيض فاضي) */
            try {
              if (window.Celebrate) {
                starRow.style.display = 'none';
                try { if (stepsWrap) stepsWrap.classList.add('is-starred'); } catch (eSt2) {}
                Celebrate.win({ host: playBox, title: 'شاطر يا ' + ((window.KidName && window.KidName()) || 'بطل') + '!', sub: 'خلصت الألعاب · نجومك: ' + ((window.App && App.arNum) ? App.arNum(_stars) : _stars), onNext: function () {
                  /* بعد ما الأوفيرلاي يتقفل، الكارت مايفضلش فاضي: ملخص ثابت جواه */
                  try {
                    starRow.innerHTML = '<div class="play-star-t">خلصت الألعاب</div>' +
                      (function(){ var _n=(window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars)||0)); return _n>0 ? ('<div class="play-star-n">نجومك: ' + ((window.App && App.arNum) ? App.arNum(_n) : _n) + '</div>') : ''; })();
                    starRow.style.display = '';
                  } catch (eFill) {}
                  _doneCur();
                } });
                window.__playSeq = false;
                return;
              }
            } catch (eCg) {}
            starRow.style.display = '';
            starRow.innerHTML = '<div class="play-star-big">' + (window.SVGI ? SVGI('star', 40) : '') + '</div>' +
              '<div class="play-star-t">خلصت الألعاب</div>' +
              (function(){ var _n=(window.App && App.stars ? App.stars() : ((window.App && App.state && App.state.stars)||0)); return _n>0 ? ('<div class="play-star-n">نجومك: ' + ((window.App && App.arNum) ? App.arNum(_n) : _n) + '</div>') : ''; })();
            try { var _sw = playBox.closest ? playBox.closest('.steps') : null; if (_sw) _sw.classList.add('is-starred'); } catch (eSt) {}
            window.__playSeq = false;
            _doneCur();
            return;
          }
          var key = preSeq[idxG];
          /* لو اللعبة ما ركّبتش (ملف ناقص/جهاز بطيء) ممنوع كارت فاضي: رسالة وطريق للتالي */
          try {
            setTimeout(function () {
              try {
                if (!host || host.children.length) return;
                host.innerHTML = '';
                var errBox = el('div', 'game-fail');
                errBox.appendChild(el('div', 'gf-t', 'اللعبة مش راضية تفتح'));
                errBox.appendChild(el('div', 'gf-s', 'جرّب تدوس «كمّل» ونكمّل الدرس.'));
                var gfGo = el('button', 'btn sun wide gf-go', 'كمّل ←');
                gfGo.type = 'button';
                gfGo.onclick = function (ev) { ev.preventDefault(); try { nextOne(); } catch (eGF) {} };
                errBox.appendChild(gfGo);
                host.appendChild(errBox);
              } catch (eGF2) {}
            }, 2500);
          } catch (eGF3) {}
          /* هوك للاختبار: نقفز للعبة معينة من غير ما نلعب اللي قبلها */
          try { playBox.__jump = function (n) { idxG = Math.max(0, Math.min(preSeq.length - 1, +n || 0)); host.innerHTML = ''; runOne(); }; } catch (eJp) {}
          prog.textContent = 'لعبة ' + (App.arNum ? App.arNum(idxG + 1) : String(idxG + 1)) + ' من ' + (App.arNum ? App.arNum(preSeq.length) : '3');
          /* سطر «فاضل: …» لازم يقول اللعبة اللي الطفل فيها دلوقتي، مش «العب اللعبتين» وهو في التانية */
          try {
            playBox.dataset.todo = (idxG === 0) ? 'العب اللعبتين' : ('خلّص اللعبة ' + (App.arNum ? App.arNum(idxG + 1) : String(idxG + 1)));
            if (stepsWrap && stepsWrap.__refresh) stepsWrap.__refresh();
          } catch (eTd) {}
          host.innerHTML = '';
          var pending = false;
          var nextOne = function () {
            if (pending) return;
            pending = true;
            idxG++;
            setTimeout(function () { pending = false; runOne(); }, 450);
          };
          /* شاشة نتيجة اللعبة: زرار «كمّل» للّعبة اللي بعدها + كمّل لوحده بعد شوية
             (قبل كده كانت اللعبة بتقف عند شاشة النتيجة ومفيش طريق للتانية) */
          var watch = function () {
            var n = 0;
            var iv = setInterval(function () {
              n++;
              var res = host.querySelector('.result');
              if (res && !res.querySelector('.play-cont')) {
                /* ممنوع صفر في وش الطفل: لو النتيجة «جبت ٠ من ٠» بنقول خلصت اللعبة،
                   والنجوم بتتعلّم على أساس الجولات اللي خلّصها */
                var cnt = res.querySelector('p');
                if (cnt && /٠/.test(cnt.textContent)) {
                  cnt.textContent = 'خلصت اللعبة كلها';
                  [].slice.call(res.querySelectorAll('.rstar')).forEach(function (st) {
                    st.classList.add('on'); st.textContent = '★';
                  });
                }
                var go = el('button', 'btn sun wide play-cont', 'كمّل ←');
                go.type = 'button';
                go.onclick = function (e) { e.preventDefault(); nextOne(); };
                res.appendChild(go);
                clearInterval(iv);
                setTimeout(function () { if (host.querySelector('.result')) nextOne(); }, 2400);
              }
              if (n > 160) clearInterval(iv);
            }, 300);
          };
          try {
            if (key === 'balloons') { balloonGame(host, nextOne); watch(); return; }
            if (key === 'match') { matchGame(host, nextOne); watch(); return; }
            if (key === 'find') {
              /* جولات الصور: كلمة كل حرف + إيموجي — من نفس الكتاب */
              var aw = [];
              try {
                var selfPair = prePairOf(ch);
                if (selfPair && selfPair.w) aw.push({ ch: ch, w: selfPair.w, e: selfPair.e });
                (typeof PRE_LETTERS !== 'undefined' ? PRE_LETTERS : []).forEach(function (PL) {
                  if (aw.length >= 4 || PL[0] === ch) return;
                  var wd = preWordOf(PL[1]);
                  if (wd) aw.push({ ch: PL[0], w: wd, e: PL[2] });
                });
              } catch (eAW) {}
              window.__lessonGame = { kind: 'find', data: (ls.game && ls.game.find) || null, altWords: aw, back: null };
              window.startGame('find', host, nextOne); watch(); return;
            }
            window.__lessonGame = { kind: 'build', data: (ls.game && ls.game.build) || null, back: null };
            window.startGame('build', host, nextOne); watch(); return;
          } catch (eG) { nextOne(); }
        }
        runOne();
      };
      if (!isPre) {
        var onlyPlay = stepGame;
        playBox.__mount = function () { if (onlyPlay && onlyPlay.__mount) { try { onlyPlay.__mount(); } catch (e) {} } };
        if (onlyPlay) playBox.appendChild(onlyPlay);
      }
      /* قفل/فتح خطوة النطق: أي إشارة نجاح من كارت المايك تخلّي الخطوة done */
      try {
        var _sayDone = false;
        var _sayUnlock = function (why) {
          if (_sayDone) return; _sayDone = true;
          /* v1027: كان بيعلّم «الخطوة المعروضة» — وإشارة المايك بتوصل متأخرة
             أحيانًا بعد ما الطفل يكون في خطوة الكتابة، فبتعلّم الكتابة بدل النطق
             (ح: الكتابة تتقفل من غير مدح ولا انتقال). بقى بيعلم كارت النطق نفسه. */
          try { _doneNode(step3); } catch (eSU) {}
          try { console.log('[mic] step unlocked: ' + why); } catch (eSU2) {}
        };
        var _sayWatch = setInterval(function () {
          try {
            if (document.querySelector('.mic-round.is-ok') || document.querySelector('.letter-page.is-mic-ok')) { clearInterval(_sayWatch); _sayUnlock('asr-ok'); return; }
            var h = document.querySelector('.mic-hint');
            if (h && /تمام|برافو/.test(h.textContent || '')) { clearInterval(_sayWatch); _sayUnlock('said'); return; }
          } catch (eSW) {}
        }, 400);
        document.addEventListener('click', function (ev) {
          try { if (ev.target && ev.target.closest && ev.target.closest('.mic-said')) _sayUnlock('said-click'); } catch (eSC) {}
        }, true);
        /* المايك ميزة مش بوابة: لو التعرّف اتأخر ٦ ثواني، الخطوة تتفتح فورًا
           (قبل كده كان ٢٥ ثانية والخدمة بتاخد لحد ٢٤ — الطفل كان بيستنى ويقفل التطبيق) */
        /* v1042: ٦ ثواني كانت بتفتح «التالي» قبل ما الطفل ينطق أصلًا (أمين شافها بنفسه).
           السبب الأصلي إن التعرّف كان بياخد ٢٤ ثانية؛ بعد ما اتوصل الحكم السريع (DTW ≈ ٠.٣ث)
           مفيش داعي للشبكة دي بدري. بقت ٢٠ ثانية كطريق نجاة بس. */
        setTimeout(function () { try { clearInterval(_sayWatch); } catch (eSW2) {} _sayUnlock('safety-20s'); }, 20000);
      } catch (eSay) {}
      var stepList = isPre
        ? [
            { node: step1, todo: 'اسمع الحرف' },
            /* المايك ما يتخطّاش (قاعدة أمين): «التالي» مقفول لحد ما ASR يقبل الكلمة
               أو الطفل يدوس «قلتها ✓». في شبكة أمان بعد ٢٥ ثانية عشان مفيش طريق مسدود. */
            { node: step3, todo: 'انطق الحرف بصوتك' },
            { node: step2, todo: 'اكتب الحرف بإيدك' }
            /* قرار أمين (٢١/١٢): خطوة «العب» خرجت من الدرس بالكامل — مش خطوة ومش في العدّاد.
               الألعاب مكانها تاب الألعاب. والاختبار شاشته بعد البطاقة الفاصلة #/bridge. */
          ]
        : [
            { node: step1, todo: 'اسمع الحرف' },
            { node: step2, todo: 'اكتب الحرف بإيدك' },
            { node: step3, done: !stepGame && !preLetGames.length }
          ];
      if (!isPre) {
        if (stepGame) stepList.push({ node: stepGame, done: true });
        preLetGames.forEach(function (b) { stepList.push({ node: b, done: true }); });
      }
      if (isPre) {
        /* v1017: العلم ده معناه «التمهيدي ٥ خطوات معتمدة، مفيش خطوات زيادة».
           كان بيتحط لدروس KG1 كمان (isPre بتشمل kg1/kg2-ar-let-NN)، فـpre-bookpage
           كانت بتوقف عند الـguard وماتضيفش صفحة الكتاب لـKG1. */
        window.__preFiveSteps = /^pre-/.test(String(ls.id || ''));
        /* ترقيم وعناوين الخطوات بالترتيب الجديد */
        var _h3 = step3.querySelector('.step-h'); if (_h3) _h3.textContent = '٢) انطق الحرف';
        var _h2 = step2.querySelector('.step-h'); if (_h2) _h2.textContent = '٣) اكتب';
        var _ht = testBox.querySelector('.step-h'); if (_ht) _ht.textContent = 'اختبار النجوم';
        try {
          var _sub = testBox.querySelector('.test-sub');
          if (!_sub) {
            /* العدد من الاختبار نفسه — ممنوع «٣ أسئلة» وفعليًا ٢ */
            var _qn = (qs && qs.length) ? ((window.App && App.arNum) ? App.arNum(qs.length) : String(qs.length)) : '٣';
            _sub = el('div', 'test-sub', 'جاوب ' + _qn + ' أسئلة وخد نجومك');
            testBox.insertBefore(_sub, testBox.querySelector('.step-h').nextSibling);
          }
        } catch (eSub) {}
        var _hs = playBox.querySelectorAll('.step-h');
        for (var _hi = _hs.length - 1; _hi > 0; _hi--) { if (_hs[_hi].parentNode) _hs[_hi].parentNode.removeChild(_hs[_hi]); }
      }
      /* أصوات الخطوات الناقصة (قرار أمين ٢١/١٢): خطوة النطق وخطوة الكتابة كانوا صامتين.
         بنستخدم كليبات موجودة فعلًا في assets/sounds/index.json — مفيش أي تسجيل جديد:
         النطق  = pre-mic-guide ثم كليب الحرف (letter-*) — الطفل يسمع التعليمات والحرف اللي هيقوله.
         الكتابة = pre-trace-letter ثم كليب الحرف — يسمع إزاي يكتب الحرف. */
      var _paLast = { i: -1, t: 0 };
      function preStepAudio(i, isMicCard, isWriteCard) {
        if (!isPre || !window.Voice || !Voice.seq) return;
        var now = Date.now();
        if (_paLast.i === i && (now - _paLast.t) < 6000) return;   /* نفس الخطوة اتعاد رسمها */
        var lkey = null;
        try { var _L = lessonLetterOf(ls); lkey = (_L && Voice.letterKey) ? Voice.letterKey(_L) : null; } catch (eL) {}
        /* v1010: التمهيدي كليب حرفه هو pre-let-N — كان بينطق letter-alef كمان
           فالسطر كان بيشغّل ٤ أصوات في ثانية (حرف مرتين + كلمة + تعليمات المايك).
           التمهيدي: pre-let-N · KG1: letter-* — واحد بس، مش الاتنين. */
        try {
          if (/^pre-let-\d+$/.test(String(ls.id || '')) && window.Voice && Voice.has && Voice.has(ls.id)) lkey = String(ls.id);
        } catch (eLk2) {}
        var wkey = null;
        try { if (typeof _mw !== 'undefined' && _mw && _mw.w && Voice.wordKey) wkey = Voice.wordKey(_mw.w); } catch (eW) {}
        var plan = null;
        /* الحرف الأول في الترتيب: أهم حاجة الطفل يسمعها. التعليمات بعدها —
           ولو كليب التعليمات اتقطع مفيش خسارة في الحرف. */
        /* v1018: بالنوع مش بالرقم — كان بيموت أول ما ترتيب الخطوات يتغير */
        if (isMicCard) plan = [lkey, wkey];
        else if (isWriteCard) plan = [lkey, wkey, 'pre-trace-letter'];
        if (!plan) return;
        _paLast.i = i; _paLast.t = now;
        try { Voice.seq(plan, {}); } catch (eSeq) {}
      }

      /* البداية من أول خطوة مضمونة جوّه LessonSteps نفسها (startAt = 0) —
         مؤقّت هنا كان بيرجّع الطفل لأول خطوة بعد ما يكون اتنقل، فمنع الألعاب من الظهور. */
      stepsWrap = LessonSteps({ steps: stepList,
        /* الهيدر بيقول حرف الدرس الحالي — مش صيغة غريبة */
        label: (function () {
          try {
            /* عنوان الدرس نفسه أولًا: «حرف أَلِف (ا)» بيبان «حرف الألف» لو حسبناه
               من الحرف، فيبقى نفس عنوان درس «حرف الألف» في راس الشاشة. */
            if (ls && ls.title && /^\s*حرف\s/.test(String(ls.title))) return String(ls.title).replace(/\s+/g, ' ').trim();
            var L = lessonLetterOf(ls); if (!L) return '';
            var nm = (window.letterName && window.letterName(L)) || '';
            return nm ? ('حرف ' + nm) : ('حرف ' + L);
          } catch (eLb) { return ''; }
        })(),
        /* التمهيدي: خطوتين (كلمة+صورة وصفحة الكتاب) بيتضافوا بعد البناء —
           بنحجز مكانهم في المؤشر عشان يبان ٧ من أول فريم */
        extraDots: 0,
        storeKey: (window.stepsKey ? window.stepsKey(ls.id) : ('rodaty_steps_' + ls.id)),
        doneUpTo: (function () { try { return +((window.stepsGet ? window.stepsGet(ls.id) : localStorage.getItem('rodaty_steps_' + ls.id)) || 0); } catch (e) { return 0; } })(),
        onStep: function (i) {
          /* v1018: نوع الخطوة بيتعرف من الكارت نفسه، مش من رقمها.
             كل العيوب اللي طلعت من إضافة خطوتين كانت من أرقام ثابتة (i === 1/2/3). */
          /* v1018: الكارت رقم i في الـDOM هو اللي __show بيعرضه — مش stepList[i]
             (stepList اتبنى قبل ما __addStep تضيف خطوات، فالترتيبين مختلفين). */
          var _nodeNow0 = (function () {
            try { var _c = document.querySelectorAll('.steps-body .step-card'); if (_c && _c[i]) return _c[i]; } catch (e0) {}
            return stepList[i] && stepList[i].node;
          })();
          var _isMicCard0 = !!(_nodeNow0 && _nodeNow0.querySelector && _nodeNow0.querySelector('.mic-wrap'));
          var _isWriteCard0 = !!(_nodeNow0 && _nodeNow0.querySelector && _nodeNow0.querySelector('.gt-canvas, .tp-canvas, .write-wrap'));
          /* تلميح «دوس تاني عشان تسمع» لخطوة السماع بس — أي خطوة تانية بتشيله فورًا */
          try {
            if (i !== 0) {
              var _hh = document.querySelectorAll('.say-hint');
              for (var _hk = 0; _hk < _hh.length; _hk++) { if (_hh[_hk].parentNode) _hh[_hk].parentNode.removeChild(_hh[_hk]); }
            }
          } catch (eHint2) {}
          /* v1016: «١) اسمع» لازم تسمّع. قبل كده كان ممنوع نطق تلقائي عند فتح الخطوة،
             فأول مرة الطفل يسمع الحرف كانت لازم يدوس «اسمع تاني» — وزرار بيقول
             «تاني» قبل ما يسمّع حاجة. بنسمّع مرة واحدة عند فتح الخطوة، من غير نجمة. */
          try {
            if (_nodeNow0 === step1 && typeof playLetter === 'function') {
              var _asNow = Date.now();
              if (!window.__autoSayAt || (_asNow - window.__autoSayAt) > 2500) {
                window.__autoSayAt = _asNow;
                audioLater(function () { try { playLetter(true); } catch (eAS) {} }, 420);
              }
            }
          } catch (eAS0) {}
          /* خطوة المايك مابتنطقش حاجة خالص — التسجيل هو الفعل */
          try { if (_isMicCard0 && window.SayNow) SayNow.stopAll(); } catch (eHS) {}
          /* أي تنقّل: نقفل المايك فورًا */
          try { if (i !== 1 && micWrapL && micWrapL.__closeMic) micWrapL.__closeMic(); } catch (eCM) {}
          try { preStepAudio(i, _isMicCard0, _isWriteCard0); } catch (ePA) {}
          /* خطوة ٤ «شوف الحرف في الكلمات»: الكليب المسجّل بيتنطق لما تفتح —
             كان في goStep وبيتخطى لأن التنقّل بيدخل من هنا مش من goStep. */
          try {
            /* مفيش رقم ثابت للخطوة: كارت «شوف الحرف في الكلمات» بيتضاف في الآخر،
               فبنعرفها من إنها هي الظاهرة دلوقتي. */
            if (window.__posCard && window.__posCard.style.display !== 'none') {
              var _pk3 = null;
              try { if (ls && ls.game && ls.game.find && ls.game.find.say_key) _pk3 = ls.game.find.say_key; } catch (e30) {}
              if (!_pk3) {
                try {
                  var _arr3 = window.AR_LESSONS_KG1 || [];
                  var _r3 = (Array.isArray(_arr3) ? _arr3 : []).filter(function (x) { return x && String(x.id) === String(ls.id); })[0];
                  if (_r3 && _r3.game && _r3.game.find && _r3.game.find.say_key) _pk3 = _r3.game.find.say_key;
                } catch (e31) {}
              }
              if (_pk3) {
                var _n3 = Date.now();
                if (!window.__posAt || (_n3 - window.__posAt) > 3000) {
                  window.__posAt = _n3;
                  audioLater(function () { try { if (window.Voice && Voice.play) Voice.play(_pk3, {}); } catch (e32) {} }, 450);
                }
              }
            }
          } catch (ePos3) {}
          var _nodeNow = stepList[i] && stepList[i].node;
          window.__inTestStep = (_nodeNow === testBox);
          if (_nodeNow === testBox) { try { testBox.__mount(); } catch (e) {} }
          if (_nodeNow === stepGame && stepGame && stepGame.__mount) stepGame.__mount();
          try { var _sw2 = stepsWrap && stepsWrap.querySelector ? stepsWrap : null; if (_sw2 && _nodeNow !== stepGame) _sw2.classList.remove('is-starred'); } catch (eSw2) {}
          var _nd = stepList[i] && stepList[i].node;
          if (_nd && _nd.__mount) _nd.__mount();
          if (guideL) guideL.arm();
          /* آخر خطوة (اللعب والكلام): نخفي صورة الدرس الكبيرة عشان المايك والتخطي يبانوا فوق الزرار */
          try {
            var _ill = (hostSection && hostSection.querySelector) ? hostSection.querySelector('.pre-ill') : null;
            /* v1017: كان مربوط برقم الخطوة (i === 1) — أول ما اتضافت خطوتين قبله
               (كلمة + صفحة كتاب) رقمه بقى ٢، فالصورة الكبيرة فضلت ظاهرة والكارت
               طلع ٣٥٣px تحت الشاشة. بندوّر على المايك نفسه مش على الرقم. */
            var _isMicCard = !!(_nodeNow && _nodeNow.querySelector && _nodeNow.querySelector('.mic-wrap'));
            if (_ill) _ill.style.display = (_isMicCard || _nodeNow === testBox) ? 'none' : '';
            /* v1017: لما الصورة الكبيرة اتخفت، زرار «المايك مش مسموح» كان بيتمدّد
               لـ٤٦١px وبيطلع ٣٥٣px تحت الشاشة (flex:1 جوّه كارت بقى فيه فراغ).
               مقاسه يتثبّت — زرار مش لوحة. */
            try {
              if (_isMicCard) {
                var _sk = _nodeNow.querySelector('.mic-skip');
                if (_sk) { _sk.style.setProperty('max-height','48px','important'); _sk.style.setProperty('flex','0 0 auto','important'); _sk.style.setProperty('min-height','0','important'); }
              }
            } catch (eSk) {}
            /* خطوة الكتابة: صورة أصغر + زرار تحت الكانفس مش فوقه */
            if (hostSection && hostSection.classList) {
              hostSection.classList.toggle('writing-step', _isWriteCard0);
              hostSection.classList.toggle('listen-step', _nodeNow0 === step1);
              /* «اسمع تاني» و«التالي» في شريط واحد تحت — مفيش تراكب */
              try {
                /* v1009: المراجع كان على window — بيفضل من الدرس اللي قبله، فزرار
                   «اسمع تاني» القديم كان بيرجع يترمي في الشريط ومعاه الجديد (زرارين
                   فوق بعض) لما الطفل يفتح درس ورا درس. بقى مرجع محلي للدرس ده. */
                if (!_saRef) _saRef = step1.querySelector('.say-again');
                var saB = _saRef;
                var slotB = stepsWrap && stepsWrap.__extra;
                if (saB && slotB) {
                  if (_nodeNow0 === step1) { if (saB.parentNode !== slotB) slotB.appendChild(saB); }
                  else if (saB.parentNode !== step1) step1.appendChild(saB);
                }
              } catch (eSaB) {}
              hostSection.classList.toggle('mic-step', _isMicCard0);
              hostSection.classList.toggle('play-step', _nodeNow === stepGame);
              if (_isMicCard0) setTimeout(function () { pinNext(hostSection, 5); }, 80);
          /* خطوة الكتابة: الكانفس لازم يتقاس بعد ما يبقى ظاهر (وإلا ارتفاعه صفر) */
          if (_isWriteCard0) {
            /* v1026: شبكة أمان عامة — لو الخطوة اكتملت (الزرار مفتوح) والطفل لسه
               واقف عليها بعد ٢.٦ث، نكمّل. ح · س كانوا بيقفلوا هنا. */
            (function (card0) {
              setTimeout(function () {
                try {
                  if (!stepsWrap || !card0) return;
                  /* المقارنة بالكارت نفسه مش بالرقم: رقم onStep مش رقم الكارت في الـDOM */
                  var vis0 = [].slice.call(stepsWrap.querySelectorAll('.step-card')).filter(function (x) { return x.offsetParent; })[0];
                  if (vis0 !== card0) return;
                  var nx0 = stepsWrap.querySelector('.steps-next');
                  if (!nx0 || nx0.disabled) return;
                  var domIdx = [].slice.call(stepsWrap.querySelectorAll('.step-card')).indexOf(card0);
                  var _go2 = function () { try { goStep(domIdx + 1); } catch (eG3) {} };
                  if (window.Praise && Praise.after) Praise.after(_go2, 2400); else _go2();
                } catch (eWD) {}
              }, 2600);
            })(_nodeNow0);
            var _fit = function () { try { var tp = step2.querySelector('.tp-card'); if (tp && tp.__fit) tp.__fit(); } catch (eFit) {} };
            requestAnimationFrame(_fit); setTimeout(_fit, 120); setTimeout(_fit, 420);
          }
            }
          } catch (e) {}
          /* آخر خطوة: الألعاب تطلع فوق الزرار — الطفل يشوف اللي المفروض يعمله قبل الزرار المقفول */
          try {
            var g = (hostSection && hostSection.querySelector) ? hostSection.querySelector('.lesson-games') : null;
            var nx = stepsWrap ? stepsWrap.querySelector('.steps-next') : null;
            if (g && nx) {
              if (_nodeNow === stepGame && g.parentNode !== stepsWrap) stepsWrap.insertBefore(g, nx);
              else if (_nodeNow !== stepGame && g.parentNode === stepsWrap) hostSection.appendChild(g);
            }
          } catch (e) {}
        },
        onLast: function () {
          /* آخر خطوة: الدرس يتعلّم كمكتمل، وبعدها نرجع للرئيسية (مش للدرس اللي بعده) */
          window.__letterGoHome = true;
          /* مودال الاحتفال يتشال قبل شاشة النهاية */
          try { var _ovl = document.querySelectorAll('.cel-overlay'); for (var _j = 0; _j < _ovl.length; _j++) _ovl[_j].remove(); } catch (eOv2) {}
          /* v972: الزرار ده بيبقى disabled (بوابة الخطوات بتقفله) فالدوسة
             كانت بتضيع: الدرس مايتعلّمش ولا نجمة تطلع. بنفتحه قبل الدوس. */
          try { doneBtn.disabled = false; } catch (eDB) {}
          doneBtn.click();
          /* حالة «خلصت ✓» ظاهرة قبل الرجوع للرئيسية */
          try {
            var nb = stepsWrap && stepsWrap.querySelector ? stepsWrap.querySelector('.steps-next') : null;
            if (nb) { nb.textContent = 'خلصت ✓'; nb.disabled = true; nb.classList.add('is-done'); }
          } catch (e1) {}
          setTimeout(function () {
            window.__letterGoHome = false;
            try {
              window.__doneInfo = {
                book: bookId, idx: +idx,
                next: (function () { try { return nextInLevel(levelId, bookId, +idx); } catch (e0) { return null; } })(),
                stars: +(window.__lessonStars || 0)
              };
              /* الوجهة بعد آخر خطوة تعلّم: البطاقة الفاصلة (مش #/done).
                 __doneInfo زي ما هو، وراوت #/done لسه موجود كشبكة أمان. */
              var _lid = null;
              try {
                var _fb = findBook(bookId);
                var _ls2 = _fb && _fb.book && _fb.book.lessons ? _fb.book.lessons[+idx] : null;
                _lid = _ls2 && _ls2.id;
              } catch (eL) {}
              App.go(_lid ? ('#/bridge/' + _lid) : '#/done');
            } catch (e) { try { App.go('#/home'); } catch (e2) {} }
          }, 1200);
        } });
      s.appendChild(stepsWrap);
      s.__stepsWrap = stepsWrap;
      /* خطوة «شوف الحرف في الكلمات» — بلوك المواضع (أول/وسط/آخر) موجود في بيانات
         الدرس من زمان بس الدرس ٣ خطوات (اسمع · انطق · اكتب) وكان مابيتعرضش خالص،
         فتصحيح كلمات المواضع كان بيعدّي على الداتا والطفل مش شايفها.
         بتتضاف في الآخر عشان مؤشرات الخطوات التانية (المايك = ١) تفضل زي ما هي. */
      try {
        /* قرار المالك ٢٢/١٢: بلوك الكلمات (word-chips + عنوان «في الأول/الوسط/الآخر»)
           بيتشال بالكامل من خطوة «شوف الحرف» على كل الحروف. الفلتر ده هو المكان
           الوحيد اللي بيبني الكارت ده — blockEl('words') في سطر ٨٠٤ هو اللي بيرسمه. */
        var _isPosWords = function (b) {
          if (!b || b.t !== 'words') return false;
          var t = String(b.title || '');
          if (/في أول الكلمة|في الكلمة/.test(t)) return true;
          var it = (b.items || []).join('|');
          return /^\s*في (الأول|الوسط|الآخر)\s*[:：]/.test(it);
        };
        var _posBlocks = (ls.blocks || []).filter(function (b) {
          if (!b) return false;
          if (_isPosWords(b)) return false;   /* بلوك المواضع اتشال */
          /* قرار المالك: الشاشة تفضل التعليمات + الحرف الكبير — مفيش بلاطات كلمات خالص */
          if (b.t === 'words') return false;
          return (b.t === 'p' || b.t === 'lines');
        });
        if (_posBlocks.length && stepsWrap && stepsWrap.__addStep) {
          var _posCard = el('div', 'step-card step-pos');
          _posCard.appendChild(el('div', 'step-h', 'شوف الحرف في الكلمات'));
          /* زرار «اسمع تاني» — الطفل في KG1 مش هيقرا، والخطوة كانت من غير أي زرار سماع */
          try {
            var _posSay = (ls.game && ls.game.find && ls.game.find.say_key) || null;
            /* v1008: دروس التمهيدي مالهاش say_key، فخطوة «شوف الحرف في الكلمات» كانت
               من غير أي زرار إعادة (الصوت بينطق مرة واحدة وخلاص). بناخد كليب الدرس نفسه. */
            if (!_posSay) {
              try {
                var _cand = [String(ls.id || '')];
                var _lkl = (window.Voice && Voice.letterKey) ? Voice.letterKey(ls.letter) : null;
                if (_lkl) _cand.push(_lkl);
                for (var _ci2 = 0; _ci2 < _cand.length; _ci2++) {
                  if (_cand[_ci2] && window.Voice && Voice.has && Voice.has(_cand[_ci2])) { _posSay = _cand[_ci2]; break; }
                }
              } catch (ePS2) {}
            }
            if (_posSay) {
              var _hearPos = el('button', 'btn ghost wide step-hear', '🔊 اسمع تاني');
              _hearPos.type = 'button';
              try { _hearPos.setAttribute('data-say', String(_posSay)); } catch (eDS) {}
              _hearPos.onclick = function (ev) {
                try { ev.preventDefault(); } catch (e0) {}
                try { if (window.Voice && Voice.play) Voice.play(_posSay, {}); } catch (e1) {}
              };
              _posCard.appendChild(_hearPos);
          try { window.__posCard = _posCard; } catch (ePosRef) {}

            }
          } catch (eHearPos) {}
          /* الترتيب: الصور الأول (الطفل مش بيقرأ)، وبعدها بقية بلوكات الدرس.
             البلوكات نفسها ما اتشالتش — بس اتحركت تحت البطاقة. */
          var _posWordsBlk = null;
          _posBlocks.forEach(function (b) {
            if (!_posWordsBlk && b && b.t === 'words' && /في\s*الأول\s*[:：]/.test(String((b.items || []).join('|')))) _posWordsBlk = b;
          });
          _posBlocks.forEach(function (b) {
            try {
              if (b === _posWordsBlk) return;
              /* v998: الشرح المكتوب مش جزء من الخطوة دي — الصوت والحرف الكبير
                 بيغطّوه، وهو اللي كان بيزقّ اللعبة لتحت فالكارت بيقصّها. */
              if (b && b.t === 'p') return;
              _posCard.appendChild(blockEl(b));
            } catch (eB) {}
          });
          /* v845: خطوة «شوف الحرف» بقت لعبة «دوّر على الحرف» — كروت كلمات،
             والطفل يدوس على الحرف جوّه الكلمة. مفيش بلاطات كلمات ولا كارت فاضي. */
          try {
            var _words = (window.LETTER_WORDS && window.LETTER_WORDS[ls.id]) || [];
            /* الأهم: مطابقة بالحرف نفسه (المعرّف بيختلف بين كتاب الحروف وملف الإضافي) */
            var _bare = function (x) {
              return String(x || '').replace(/[\u064B-\u0652]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627');
            };
            if (!_words.length && window.LETTER_BY_LETTER) {
              var _wantL = _bare(ls.letter);
              Object.keys(window.LETTER_BY_LETTER).some(function (k) {
                if (_bare(k) === _wantL) { _words = window.LETTER_BY_LETTER[k] || []; return true; }
                return false;
              });
            }
            if (!_words.length && ls.pos) {
              _words = [ls.pos.first, ls.pos.middle, ls.pos.last].filter(Boolean);
            }
            if (!_words.length) {
              var _f = [ls.first, ls.mid, ls.last].filter(Boolean);
              if (_f.length) _words = _f;
            }
            if (!_words.length && window.LETTER_WORDS) {
              var _want = String(ls.letter || '').replace(/[\u064B-\u0652]/g, '');
              Object.keys(window.LETTER_WORDS).some(function (k) {
                var arr = window.LETTER_WORDS[k] || [];
                /* v1006: بعض المفاتيح في LETTER_WORDS مش مصفوفة (نص/كائن)، وarr.some
                   كانت بترمي استثناء بيوقف بناء خطوة «شوف الحرف» كلها قبل FindLetter.mount
                   — فالدروس دي كانت بتطلع من غير لعبة خالص (ذ · ز · ر). */
                if (!Array.isArray(arr)) return false;
                if (arr.some(function (w) { return String(w).replace(/[\u064B-\u0652]/g, '').indexOf(_want) >= 0; })) { _words = arr; return true; }
                return false;
              });
            }
            if (!_words.length && _posWordsBlk) {
              _words = (_posWordsBlk.items || []).map(function (x) {
                return String(x).replace(/^في\s*(الأول|الوسط|الآخر)\s*[:：]\s*/, '');
              });
            }
            /* v1025: كلمة الدرس نفسها لازم تكون الإجابة — كانت بتضيع لو بنك الكلمات
               عنده صف للحرف بكلمة تانية (ذ: الدرس «ذُرَة» واللعبة «ذِئْب»). */
            var _lessonWord = null;
            try { _lessonWord = (ls.game && ls.game.build && ls.game.build.word) || null; } catch (eLW) {}
            var _wordPic = null;
            try { _wordPic = window.letterImg ? window.letterImg(String(ls.letter || '').trim()) : null; } catch (eWP) {}
            if (window.FindLetter) FindLetter.mount(_posCard, { letter: ls.letter, words: _words, word: _lessonWord, wordPic: _wordPic });
            try { _posCard.dataset.todo = '٣ كلمات'; } catch (eTd) {}
            /* v847: اللعبة هي محتوى الخطوة — بلوك الحرف الكبير وشريط «كلمة الدرس»
               بيتشالوا من الشاشة دي بس (محتواهم موجود في خطوات الدرس التانية). */
            try {
              var _sw0 = _posCard.parentNode;
              if (_sw0 && _sw0.querySelectorAll) {
                Array.prototype.slice.call(_sw0.querySelectorAll('.step-card')).forEach(function (sc) {
                  if (!sc || sc === _posCard) return;
                  if (sc.querySelector('.fl-game')) return;
                  var hasBlocks = !!(sc.querySelector('.blk-lines') || sc.querySelector('.blk-words'));
                  var t = sc.textContent || '';
                  if (hasBlocks || /كلمة الدرس/.test(t)) sc.style.display = 'none';
                });
              }
            } catch (eHide0) {}
            try {
              var _root = _posCard.parentNode || _posCard;
              var _hideThese = _root.querySelectorAll('.blk-lines, .blk-words');
              Array.prototype.slice.call(_hideThese).forEach(function (b) {
                var card = b.closest ? b.closest('.step-card') : null;
                if (!card) { b.style.display = 'none'; return; }
                if (card.querySelector('.fl-game')) { b.style.display = 'none'; return; }
                var others = Array.prototype.slice.call(card.children).filter(function (ch) {
                  if (!ch || !ch.classList) return false;
                  if (ch.classList.contains('blk-lines') || ch.classList.contains('blk-words')) return false;
                  if (ch.classList.contains('step-h')) return false;
                  return (ch.textContent || '').trim().length > 0 || ch.querySelector('img,svg,button');
                });
                if (!others.length) card.style.display = 'none';
                else b.style.display = 'none';
              });
            } catch (eHide) {}
          } catch (eFL) {}
          stepsWrap.__addStep(_posCard);
          try {
            var _cards = stepsWrap.querySelectorAll('.step-card');
            /* v1034: _AR كان ٧ عناصر — أي درس فيه أكتر من ٧ كروت كان عنوانه بيطلع
               «undefined) اتكلم». الأرقام بتتولّد بدل ما تتكتب في مصفوفة. */
            for (var _ci = 0; _ci < _cards.length; _ci++) {
              var _h = _cards[_ci].querySelector('.step-h'); if (!_h) continue;
              var _t = String(_h.textContent || '').replace(/^\s*[٠-٩0-9]+\s*[\)\.]\s*/, '');
              _h.textContent = String(_ci + 1).replace(/[0-9]/g, function (dd) { return '٠١٢٣٤٥٦٧٨٩'[+dd]; }) + ') ' + _t;
            }
          } catch (eRn) {}
        }
      } catch (ePos) {}   /* عشان نلاقي مكان الزرار من برّه */
    } else {
      s.appendChild(step1); s.appendChild(step2); s.appendChild(step3);
    }
    /* v1005: بعد ما كل الكروت اتبنت — لو الدرس مطلعش أي كارت لعبة، خطوة
       «شوف الحرف في الكلمات» بتاخد لعبة مصغّرة (٣ مربعات حروف + سؤال + ✓). */
    try {
      if (stepsWrap && !stepsWrap.querySelector('.ge-host') && !stepsWrap.querySelector('.fl-cards') && !stepsWrap.querySelector('.fl-game')) {
        var _posEl = (typeof _posCard !== 'undefined' && _posCard) ? _posCard : document.querySelector('.step-card.step-pos');
        if (_posEl && !_posEl.querySelector('.pos-mini')) {
          var _L = null;
          try { _L = lessonLetterOf(ls); } catch (eL0) {}
          if (_L) {
            var _mini = el('div', 'pos-mini');
            _mini.appendChild(el('div', 'pos-mini-q', 'فين حرف «' + _L + '»؟'));
            var _tiles = el('div', 'pos-mini-tiles');
            var _pool = [];
            try {
              (window.AR_LESSONS_KG1 || []).forEach(function (L2) {
                var ch = L2 && L2.letter ? String(L2.letter) : '';
                if (ch && ch !== _L && _pool.indexOf(ch) < 0) _pool.push(ch);
              });
            } catch (ePool) {}
            var _opts = [_L];
            for (var _pi = 0; _pi < _pool.length && _opts.length < 3; _pi++) _opts.push(_pool[_pi]);
            for (var _sj = _opts.length - 1; _sj > 0; _sj--) {
              var _kk = Math.floor(Math.random() * (_sj + 1));
              var _tp = _opts[_sj]; _opts[_sj] = _opts[_kk]; _opts[_kk] = _tp;
            }
            _opts.forEach(function (ch2) {
              var b2 = el('button', 'pos-mini-tile', ch2);
              b2.type = 'button';
              b2.onclick = function (ev) {
                try { ev.preventDefault(); } catch (e00) {}
                if (ch2 === _L) {
                  b2.classList.add('is-ok');
                  var okEl = _mini.querySelector('.pos-mini-ok');
                  if (okEl) okEl.style.display = 'block';
                  _mini.classList.add('is-done');
                  try { if (window.Voice && Voice.play) Voice.play('ui-correct', {}); } catch (eOK) {}
                  try {
                    var _cardsX = [].slice.call(document.querySelectorAll('.step-card'));
                    var _ixX = _cardsX.indexOf(_posEl);
                    if (_ixX >= 0 && stepsWrap && stepsWrap.__complete) stepsWrap.__complete(_ixX);
                  } catch (eCX) {}
                } else {
                  b2.classList.add('is-no');
                  try { if (window.Voice && Voice.play) Voice.play('ui-wrong', {}); } catch (eNO) {}
                  setTimeout(function () { b2.classList.remove('is-no'); }, 700);
                }
              };
              _tiles.appendChild(b2);
            });
            _mini.appendChild(_tiles);
            var _okMark = el('div', 'pos-mini-ok', '✓');
            _okMark.style.display = 'none';
            _mini.appendChild(_okMark);
            _posEl.appendChild(_mini);
          }
        }
      }
    } catch (eMini) {}
    return s;
  }

  /* ---------- بطاقة «شوف الحرف في الكلمات»: صور + دوس تسمع + الحرف ملوّن ----------
     أمين ٢٢/١٢: البطاقة كانت صفحة نص لطفل مش بيقرأ. المواضع بقت تتشاف من
     تلوين الحرف + نقطة الموضع، والكلمة تتسمع لما الطفل يدوس عليها.
     الصوت كليب مسجّل بس — مفيش TTS، والكلمة اللي ملهاش كليب مكان الزرار فاضي. */
  function _posEsc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function posTilesEl(items, letter) {
    /* قرار المالك ٢٢/١٢ (٢:٠٢): بطاقة المواضع تتشال بالكامل من خطوة «شوف الحرف»
       على كل الحروف — تفضل التعليمات + الحرف الكبير وبس، ومفيش كارت بديل. */
    if (window.POS_CARD_OFF !== false) { var _off = el('div', 'pos3 is-off'); return _off; }
    var wrap = el('div', 'pos3');
    var POS = { 'الأول': 0, 'الوسط': 1, 'الآخر': 2 };
    (items || []).forEach(function (raw) {
      var m = /^\s*في\s*(الأول|الوسط|الآخر)\s*[:：]\s*(.+?)\s*$/.exec(String(raw || ''));
      if (!m) return;
      var word = m[2], pos = POS[m[1]];
      var pic = (window.WORD_PIC && window.WORD_PIC[word]) || '';
      var btn = el('button', 'pos-tile');
      btn.type = 'button';
      var picEl = el('span', 'pos-pic');
      if (/^\s*</.test(pic)) { try { picEl.innerHTML = pic; } catch (eP) { picEl.textContent = '🔤'; } }
      else picEl.textContent = pic || '🔤';
      btn.appendChild(picEl);
      var wEl = el('span', 'pos-word');
      var i = (letter && word) ? word.indexOf(letter) : -1;
      if (i >= 0) {
        var j = i + letter.length;
        while (j < word.length && /[\u064B-\u0652\u0670]/.test(word.charAt(j))) j++;
        wEl.innerHTML = _posEsc(word.slice(0, i)) + '<b class="pos-hl">' + _posEsc(word.slice(i, j)) + '</b>' + _posEsc(word.slice(j));
      } else { wEl.textContent = word; }
      btn.appendChild(wEl);
      /* النقط التلاتة اتشالت (قرار المالك ٢٢/١٢): لون الحرف هو دليل الموضع */
      btn.appendChild(el('span', 'pos-spk', '🔊'));
      btn.setAttribute('data-word', word);
      btn.onclick = function (ev) {
        try { ev.preventDefault(); } catch (e0) {}
        if (window.Voice) {
          if (btn.__clip) { try { Voice.play(btn.__clip, {}); } catch (e1) {} }
          else if (Voice.wordKey) { try { Voice.play(Voice.wordKey(word), { silent: true }); } catch (e1b) {} }
        }
        btn.classList.remove('is-on');
        void btn.offsetWidth;
        btn.classList.add('is-on');
        setTimeout(function () { btn.classList.remove('is-on'); }, 700);
      };
      wrap.appendChild(btn);
    });
    function resolve() {
      Array.prototype.forEach.call(wrap.querySelectorAll('.pos-tile'), function (b) {
        var w = b.getAttribute('data-word') || '';
        var k = null;
        try { if (window.__SMAP && window.__SMAP[w]) k = window.__SMAP[w]; } catch (e2) {}
        try { if (!k && window.Voice && Voice.wordKey) { var wk = Voice.wordKey(w); if (Voice.has && Voice.has(wk)) k = wk; } } catch (e3) {}
        b.__clip = k || null;
        if (!k) b.classList.add('no-audio'); else b.classList.remove('no-audio');
      });
    }
    resolve();
    try { if (window.__SMAP_P && window.__SMAP_P.then) window.__SMAP_P.then(function () { resolve(); }); } catch (e4) {}
    try { if (window.Voice && Voice.loadIndex) Voice.loadIndex().then(function () { resolve(); }); } catch (e5) {}
    return wrap;
  }

  S.micBtn = micBtn;

  /* R11: نجوم الدرس — بنعدّ النجوم اللي طلعت في الدرس ده من أول ما فتح */
  function lessonStarHook() {
    window.__lessonStars = 0;
    if (window.__lessonStarHook) return;
    window.__lessonStarHook = true;
    var orig = App.addStars;
    App.addStars = function (n) {
      var _add = (+n || 0);
      /* حارس المكافآت: نجمة واحدة لكل (طفل، درس) — مش نجمة لكل خطوة، ومش
         نجمة تانية لو الدرس اتعاد. المفتاح بيتكتب قبل المنح. */
      try {
        /* v972: مفتاح واحد لكل درس (dars:<lessonId>) — مش مربوط بالمسار،
           عشان الجسر والدرس مايدّوش نجمتين ولا يمنعوا النجمة. */
        var _lk = (window.__lsKeys && window.__lsKeys[0]) ? ('dars:' + window.__lsKeys[0]) : ((location.hash || '').replace(/^#\//, '').replace(/[\/#]/g, ':')) || (function () {
          /* مفيش درس نشط (لعبة/مراجعة/شاشة حرف): مفتاح النشاط من الـroute نفسه،
             عشان كل نشاط يبقى ليه مفتاحه بدل ما يتشاركوا مفتاح واحد. */
          var h = location.hash || '';
          return h ? h.replace(/^#\//, '').replace(/[\/#]/g, ':') : '';
        })();
        var _sc = (typeof childScope === 'function') ? childScope() : null;
        if (_lk && _sc) {
          var _key = 'rodaty_lstar_' + _sc + '__' + _lk;
          if (localStorage.getItem(_key) === '1') _add = 0;
        } else if (_add > 1) { _add = 1; }
      } catch (e5) {}
      try { window.__lessonStars = (window.__lessonStars || 0) + _add; } catch (e) {}
      if (!_add) return;
      /* المفتاح بيتكتب بعد المنح بس — قبل كده كان بيتحرق لو المنح ماحصلش. */
      var _res = orig.call(App, _add);
      try { if (_key) localStorage.setItem(_key, '1'); } catch (e4) {}
      return _res;
    };
  }

  S.dars = function (bookId, idx) {
    try { lessonStarHook(); window.__lessonDone = false; } catch (e) {}
    var f = findBook(bookId);
    var s = el('section', 'screen');
    if (!f || !(f.book.lessons || []).length) return S.home();
    var bk = f.book, ls = bk.lessons[+idx];
    if (!ls) return S.book(bookId);
    state.lastBook = bookId;
    state.lastLesson = { book: bookId, idx: +idx };
    window.__lsKeys = [ls.id, 'dars-' + ls.id];
    App.save();

    /* مسار واحد بس — الطفل مش محتاج شجرة تنقّل.
       v974: اسم الكتاب مش اسم المادة — الطفل جوه الدرس محتاج يعرف هو في أنهي
       كتاب، والمستوى جزء من اسم الكتاب («حروفي الجميلة — المستوى الأول»). */
    s.appendChild(crumbs([{ label: (f.book && f.book.name) || f.subject.name }]));

    /* صورة الدرس التمهيدي: بتظهر مع درسها بالظبط، فوق الشرح */
    if (/^pre-/.test(ls.id) && !lessonLetter(ls)) s.appendChild(preIll(ls));   /* دروس الحروف: الصورة جوه خطوة اسمع */

    /* درس حرف؟ صفحة الحرف ليها تخطيطها الخاص: الحرف → اسمع → قول → تدرّب */
    var _lch = lessonLetter(ls);
    if (_lch) {
      var lp = letterLessonPage(ls, _lch, bookId, idx, s);
      Array.prototype.slice.call(lp.childNodes).forEach(function (n) { s.appendChild(n); });
      s.classList.add('letter-page');   /* الكلاس لازم يكون على الشاشة نفسها */
      /* درس الحرف بيرجع هنا قبل الهيدر، فزرار الاختبار بيتحط هنا */
      /* التدفق تلقائي: تعلّم ← العب ← اختبر. مفيش زرار تاني جنب «كمّل» —
         كان فيه «اختبر نفسك» جانب «خلّص الدرس» والطفل يقف يسأل. الاختبار
         واللعبة جوه خطوات الدرس نفسها. */
      /* شاشة الدرس ٣ حاجات بس: الحرف · المايك · زرار واحد. الألعاب مكانها تاب «ألعاب» */
      return s;
    }

    /* صورة الدرس: بتظهر بس لو الملف موجود فعلاً في assets/img/kg1/<id>.webp */
    var lessonPic = null;
    if (ls.id && window.IMG_IDS && IMG_IDS[ls.id]) {
      lessonPic = document.createElement('img');
      lessonPic.className = 'lesson-pic';
      lessonPic.alt = '';
      lessonPic.setAttribute('loading', 'lazy');
      lessonPic.src = 'assets/img/kg1/' + ls.id + '.webp';
      lessonPic.onerror = function () { if (this.parentNode) this.parentNode.removeChild(this); };
    }

    var head = el('div', 'dars-head ' + ls.color);
    if (lessonPic) head.appendChild(lessonPic);
    head.appendChild(el('div', 'dh-e', ls.emoji));
    head.appendChild(el('div', 'dh-t', ls.title));
    head.appendChild(el('div', 'dh-k', ls.kind));
    /* زرار سمع ثابت في رأس الدرس: خطوة «اسمع» بتتقدّم لوحدها، فمن غير الزرار ده
       الطفل ميفضلش عنده طريقة يسمع الدرس تاني */
    var dhListen = el('button', 'btn dh-listen', '🔊 اسمع الدرس');
    dhListen.type = 'button';
    dhListen.setAttribute('aria-label', 'اسمع شرح الدرس');
    if (window.Voice) { Voice.bind(dhListen, [ls.id, 'dars-' + ls.id]); } else { dhListen.style.display = 'none'; }
    head.appendChild(dhListen);
    /* اختبار الدرس: بيظهر بس لو الدرس ليه أسئلة في البنك */
    try {
      var dhTools = null;
      function tools() { if (!dhTools) { dhTools = el('div', 'dh-tools'); head.appendChild(dhTools); } return dhTools; }
      if (window.Tests && Tests.has(ls.id)) {
        var dhTest = el('button', 'btn teal dh-test', (window.SVGI ? SVGI('test', 17) : '') + 'اختبر نفسك');
        dhTest.style.display = 'none';   /* بيظهر بعد ما يخلّص خطوات الدرس */
        dhTest.type = 'button';
        dhTest.setAttribute('aria-label', 'اختبر نفسك في الدرس');
        dhTest.onclick = function () { window.__lastBook = bookId; window.__lastIdx = idx; window.__quickTest = 3; App.go('#/test/' + ls.id); };
        tools().appendChild(dhTest);
      }
      /* درس سورة: زرار يفتح صفحة السورة (سماع وترديد آية آية) */
      if (ls.surah_number) {
        var dhSura = el('button', 'btn teal dh-sura', (window.SVGI ? SVGI('sura', 17) : '') + 'افتح السورة');
        dhSura.type = 'button';
        dhSura.setAttribute('aria-label', 'افتح صفحة السورة');
        dhSura.onclick = function () { App.go('#/sura/' + ls.surah_number); };
        tools().appendChild(dhSura);
      }
    } catch (e) {}
    s.appendChild(head);

    s.classList.add('dars-num');   /* درس رقم/حكاية: تخطيط مضغوط، صفر سكرول */
    /* ---------- خطوات الدرس: ١ اسمع · ٢ افهم · ٣ اكتب · ٤ العب واتكلم ---------- */
    var stepsWrap = null;
    /* v1021: نفس مساعدات المسار التاني — مفيش __complete برقم في أي مكان */
    function _idxOf(node) {
      try { if (!stepsWrap || !node) return -1; var all = stepsWrap.querySelectorAll('.step-card'); return Array.prototype.indexOf.call(all, node); } catch (e) { return -1; }
    }
    function _doneNode(node, auto) {
      try { var i = _idxOf(node); if (i >= 0 && stepsWrap && stepsWrap.__complete) stepsWrap.__complete(i, auto); } catch (e) {}
    }
    function _doneCur(auto) {
      try { var c = (stepsWrap && stepsWrap.__cur) ? stepsWrap.__cur() : -1; if (c >= 0 && stepsWrap && stepsWrap.__complete) stepsWrap.__complete(c, auto); } catch (e) {}
    }
    function goStep(i) {
      clearAudioTimers();
      if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(i - 1);
      if (stepsWrap && stepsWrap.__show) stepsWrap.__show(i);
      /* لوحة الكتابة بتتركّب مخفية — أول ما خطوتها تبان بنعيد تهيئتها */
      try { var _pc = document.querySelector('.step-card .tp-canvas'); if (_pc && _pc.__tpSetup) _pc.__tpSetup(); } catch (ePC) {}
    }
    /* v1002: KEY_AR كان ٥ عناصر بس، فأي درس أكتر من ٥ خطوات كان رقمه بيطلع
       لاتيني («6) اتكلم» في دروس المهارات) لأن App.arNum بتحوّل عربي←لاتيني مش العكس. */
    var KEY_AR = ['\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669', '\u0661\u0660'];
    /* أسماء الخطوات حسب فئة الدرس — «شوف الكلمة وقولها» مش منطقية في درس سورة أو مهارة */
    var _catId = String(ls.id || '');
    var _cat = /^pre-num-/.test(_catId) ? 'num' : /^pre-col-/.test(_catId) ? 'col' :
               /^pre-shp-/.test(_catId) ? 'shp' : /^pre-skl-/.test(_catId) ? 'skl' :
               /^pre-sur-/.test(_catId) ? 'sur' : '';
    var _LBL = {
      num: { 'اسمع': 'اسمع الرقم', 'افهم': 'عُدّ معايا', 'اكتب': 'اكتبه' },
      col: { 'اسمع': 'شوف اللون', 'افهم': 'افهم اللون', 'اكتب': 'اكتبه' },
      shp: { 'اسمع': 'شوف الشكل', 'افهم': 'افهم الشكل', 'اكتب': 'اكتبه' },
      skl: { 'اسمع': 'شوف الحركة', 'افهم': 'افهم الحركة' },
      sur: { 'اسمع': 'اسمع السورة', 'افهم': 'افهم معناها' }
    };
    function _lbl(nm) { try { var m = _LBL[_cat]; if (m && m[nm]) return m[nm]; } catch (eL) {} return nm; }
    try { window.__preCat = _cat; } catch (ePC2) {}

    /* ١) اسمع — بس لو فيه مقطع مسجّل للدرس */
    var stepListen = el('div', 'step-card step-listen');
    /* الصورة بطل الخطوة: كبيرة في النص، وتحتها العنوان والزرار —
       كانت الصورة ٧٤px في ركن الهيدر و٤٠٠px فراغ تحت (ملاحظة المالك ٢٢/١٢). */
    if (lessonPic) {
      try {
        var bigPic = lessonPic.cloneNode();
        bigPic.className = 'step-pic';
        bigPic.removeAttribute('loading');
        /* المقاس inline: فيه قاعدة قديمة بتقصّ ارتفاع الصور جوه الخطوات لـ١١٠px */
        var _sz = (window.innerWidth >= 600) ? 240 : (window.innerWidth <= 430 ? 180 : 200);
        bigPic.style.width = _sz + 'px';
        bigPic.style.height = _sz + 'px';
        bigPic.style.maxHeight = 'none';
        bigPic.alt = '';
        stepListen.appendChild(bigPic);
        stepListen.appendChild(el('div', 'step-pic-title', ls.title || ''));
      } catch (eBP) {}
    }
    /* درس مفيهوش صورة: شخصية المرحلة هي البطل بدل الفراغ (ملاحظة المالك ٢٢/١٢) */
    if (!lessonPic) {
      try {
        var _sp = (window.LevelKid && LevelKid.sprite) ? LevelKid.sprite() : '';
        if (_sp) {
          var kidPic = document.createElement('img');
          kidPic.className = 'step-pic step-kid';
          kidPic.alt = '';
          kidPic.setAttribute('aria-hidden', 'true');
          kidPic.src = _sp;
          var _kz = (window.innerWidth >= 600) ? 240 : (window.innerWidth <= 430 ? 180 : 200);
          kidPic.style.width = _kz + 'px';
          kidPic.style.height = _kz + 'px';
          kidPic.style.maxHeight = 'none';
          stepListen.appendChild(kidPic);
          stepListen.appendChild(el('div', 'step-pic-title', ls.title || ''));
        }
      } catch (eKP) {}
    }
    var all = el('button', 'btn teal wide', '🔊 دوس واسمع');
    all.type = 'button';
    stepListen.appendChild(all);
    var listenNote = el('div', 'step-note', 'اسمع من الكبير اللي جنبك');
    listenNote.style.display = 'none';
    stepListen.appendChild(listenNote);
    var hasAudio = !!window.Voice, autoSpoken = false;
    if (window.Voice) {
      /* الكليبات أحيانًا متسجّلة باسم مختصر من غير بادئة المستوى (adab-nazafa بدل kg2-adab-nazafa) */
      /* كليبات التمهيدي الجديدة (Achernar): <id>-intro / -word / -tip */
      var lk = [ls.id, 'dars-' + ls.id, ls.id + '-intro', ls.id + '-word', 'dars-' + ls.id + '-intro'];
      var shortId = String(ls.id).replace(/^kg[0-9]+-/, '');
      if (shortId && shortId !== ls.id) { lk.push(shortId, 'dars-' + shortId); }
      /* دروس الأرقام: الكليب متسجّل باسم ar-num-l01 (بحرف l) مش ar-num-01 */
      var _mn = /(?:^|-)num-(\d\d)$/.exec(String(ls.id));
      if (_mn) { lk.push('ar-num-l' + _mn[1], 'dars-ar-num-l' + _mn[1]); }
      /* حارس خطوة السماع — عشان الطفل مايقفش في أول خطوة لو الصوت مش شغال:
         الخطوة بتكمّل على نهاية الصوت أو وقوعه، وأي حالة تانية بتكمّل بعد ٨ ثواني. */
      function _listenStuck() {
        return !stepsWrap || !stepsWrap.__done || !stepsWrap.__done(0);
      }
      /* خطوة «اسمع» ما تقفلش على الطفل أبدًا: أي دوسة بتسيب حارس ٨ ثواني،
         والصوت لو خلص أو وقع الخطوة بتكمّل على طول. */
      var _playedOnce = false;
      function _listenDone(why) {
        if (!_listenStuck()) return;
        /* ممنوع تعدية خطوة السماع من غير ما الصوت يتشغّل فعلاً — فتح الدرس
           مش فعل، والمؤقّت مش دليل. */
        /* الصوت فشل أو علّق: ممنوع طريق مسدود — الخطوة تتفتح، بس من غير
           أي نجمة (النجمة مصدرها نهاية الدرس بفعل الطفل). */
        if (!_playedOnce && why !== 'no-clip' && why !== 'no-voice' &&
            why !== 'error' && why !== 'play-failed' && why !== 'tap-8s') return;
        try { console.log('listen_done', ls.id, why); } catch (e) {}
        /* الزر اللي مش بيعمل حاجة: بعد فشلين بيقول الحقيقة وبيعدّي */
        try {
          if (why === 'error' || why === 'play-failed' || why === 'tap-8s' || why === 'no-clip') {
            window.__listenFails = (window.__listenFails || 0) + 1;
            if (window.__listenFails >= 2 && all && all.textContent.indexOf('تخطي') < 0) all.textContent = '⏭ تخطي السماع';
          }
        } catch (eLF) {}
        /* بنفتح «التالي» بس — ممنوع نقدّم الخطوة لوحدنا. قبل كده كان
           goStep(1) بينقل الطفل لخطوة ٢ من غير ما يسمع حاجة. */
        try {
          if (stepsWrap && stepsWrap.__complete) { _doneNode(step1, true); return; }
        } catch (eLC) {}
        goStep(1);
      }
      /* مفيش مؤقّت عند الـmount: الخطوة تتحرك بفعل الطفل أو بنهاية الصوت بس. */
      var _lgStart = null;
      var _lgStall = null;
      function _pickKey(ix) {
        for (var i = 0; i < lk.length; i++) { if (ix[lk[i]]) return lk[i]; }
        return null;
      }
      all.addEventListener('click', function () {
        if (_lgStart) { clearTimeout(_lgStart); _lgStart = null; }
        if (_lgStall) { clearTimeout(_lgStall); _lgStall = null; }
        /* حارس نهائي: ٨ ثواني من الدوسة والخطوة تكمّل، مهما حصل في الصوت */
        /* ٣ ثواني مش ٨: الصوت اللي مابدأش بسرعة = نت وحش، مش ذنب الطفل */
        _lgStall = setTimeout(function () { _listenDone('tap-8s'); }, 3000);
        if (!window.Voice) { _listenDone('no-voice'); return; }
        Voice.loadIndex().then(function (ix) {
          var key = _pickKey(ix);
          if (!key) { _listenDone('no-clip'); return; }
          var p = Voice.play(key, { onStart: function () { _playedOnce = true; }, onEnd: function () { _listenDone('ended'); } });
          if (p && p.catch) p.catch(function () { _listenDone('play-failed'); });
          if (p && p.then) p.then(function (ok) { if (ok === false) _listenDone('play-failed'); });
        }).catch(function () { _listenDone('index-error'); });
      });
      Voice.loadIndex().then(function (ix) {
        if (!(lk.some(function (k) { return ix[k]; }))) {
          /* مفيش كليب للدرس: الخطوة ما تتقفلش في وش الطفل — بنكمّلها على طول.
             (كانت بتشيل الزرار وتسيب الخطوة مقفولة، فدرس رقم ٣ ما كانش بيتكمّل خالص) */
          all.style.display = 'none';
          if (stepsWrap && stepsWrap.__drop) stepsWrap.__drop(0);
          try { goStep(1); } catch (eNoClip) {}
        } else if (!autoSpoken) {
          /* نطق تلقائي أول ما الدرس يفتح — الطفل مايحتاجش يدوس عشان يسمع */
          autoSpoken = true;
          setTimeout(function () { try { all.click(); } catch (e) {} }, 450);
        }
      }).catch(function () {});
    } else { all.style.display = 'none'; }

    /* ٢) افهم — الآيات آيتين في كل خطوة (نص كبير، من غير سكرول) */
    var stepUnderstand = null, verseSteps = [];
    if ((ls.blocks || []).length) {
      var vIdx = {};
      var mainCard = null;
      ls.blocks.forEach(function (b) {
        var aud = null;
        if (b.t === 'verse' && window.SURAHS) {
          var nm = String(b.ref || '').replace(/^سورة\s+/, '').trim();
          var sd = window.SURAHS[nm];
          if (sd && sd.n) {
            /* رقم الآية الحقيقي من المرجع (١٧:١٠٢ مش ١) — الأرقام في المرجع عربية */
            var _start = null;
            var _m = /(?:الآيات|الآية|آية)\s*([٠-٩]+)/.exec(String(b.ref || ''));
            if (_m) {
              var _ar = '٠١٢٣٤٥٦٧٨٩';
              _start = 0;
              for (var _c = 0; _c < _m[1].length; _c++) _start = _start * 10 + _ar.indexOf(_m[1].charAt(_c));
            }
            if (_start) vIdx[sd.n] = _start - 1;
            vIdx[sd.n] = (vIdx[sd.n] || 0) + 1;
            aud = { sura: sd.n, ayah: vIdx[sd.n] };
          }
        }
        if (b.t === 'verse' && !b.noChunk && /\uFD3F/.test(String(b.x || ''))) {
          /* دروس السور: ٣ آيات في الكارت بدل ٢ — كارت ٢ آيات كان ١٧٦px في حاوية
             ٤٤٦px (فراغ ١٣١/١٣٩). باقي الدروس على ٢. */
          var _per = /quran/.test(String(ls.id || '')) ? 5 : 2;
          ayahChunks(String(b.x), _per).forEach(function (chunk) {
            var card = el('div', 'step-card step-verse');
            card.appendChild(blockEl({ t: 'verse', ref: b.ref, noRef: true, x: chunk }, aud));
            /* v1034: نص الآية أكبر — الكارت كان ١٥٧px في حاوية ٤٤٦px (فراغ ١٤١/١٤٩)
               وده كمان أوضح لطفل ٣–٤ سنين */
            try {
              var _vt = card.querySelector('.blk-txt');
              if (_vt) { _vt.style.setProperty('font-size', '24px', 'important'); _vt.style.setProperty('line-height', '2.2', 'important'); }
            } catch (eVT) {}
            verseSteps.push(card);
          });
          return;
        }
        if (!mainCard) mainCard = el('div', 'step-card');
        /* v1029: كل كارت آية بياخد «سورة X» فوقه — الاسم ظاهر مرة واحدة في الهيدر.
           (كان بيتكرر على كل كارت ويحوّل خطوة «افهم معناها» لكارت أطول من الشاشة) */
        mainCard.appendChild(blockEl(b.t === 'verse' ? Object.assign({}, b, { noRef: true }) : b, aud));
      });
      if (mainCard) {
        /* v1030: خطوة «افهم معناها» كانت بتكدّس كل الآيات في كارت واحد (٨٤٦px في
           الفاتحة على شاشة ٨٤٤) فآخر آية كانت بتتقص تحت «التالي» ومفيش سكرول.
           الحل: الكارت ياخد سقف ارتفاع من الشاشة الحقيقية ويتسكرول جوّاه،
           من غير ما نغيّر عدد الخطوات ولا ترتيب المقدمة. */
        var _vblks = mainCard.querySelectorAll('.blk-verse');
        /* v1031: سورة كاملة في كارت واحد (التمهيدي) — النص نفسه هو اللي بيسكرول،
           فالآيات كلها موجودة والكارت مش بيطلع بره الشاشة. */
        /* v1034: كارت الآيات كان ١٥٧px في حاوية ٤٤٦px (فراغ ١٤١/١٤٩). نص الآية
           بيتكبّر شوية عشان الكارت يمتلي ويبقى أوضح لطفل ٣–٤ سنين. */
        try {
          Array.prototype.forEach.call(_vblks, function (vb) {
            var _t2 = vb.querySelector('.blk-txt');
            if (_t2 && (_t2.textContent || '').split('\u06DD').length > 1) {
              _t2.style.setProperty('font-size', '19px', 'important');
              _t2.style.setProperty('line-height', '2.1', 'important');
            }
          });
        } catch (eFS) {}
        var _longVerse = false;
        Array.prototype.forEach.call(_vblks, function (vb) {
          var _t = vb.querySelector('.blk-txt');
          /* العلامة بتتطلع كنص «۝ + الرقم» مش <span class="ayah-num">، فبنعدّ ۝ نفسه */
          if (_t && ((_t.textContent || '').split('\u06DD').length - 1) > 2) _longVerse = true;
        });
        /* الكارت كله هو اللي بيسكرول (المقدمة والآيات والتنبيه) — مش النص لوحده،
           عشان مقدمة الدرس ما تتدفنش تحت هيدر الخطوة. */
        if (_longVerse) {
          /* الحاوية نفسها هي اللي بتسكرول. قبل كده الكارت (٨٤٦px) كان أطول من
             حاوية الخطوة (٣٠٨px) والتمركز بيقصّ من فوق: هيدر الخطوة والمقدمة
             كانوا مختفيين. السكرول على الحاوية بيحل الاتجاهين. */
          var _scrollHost = function () {
            try {
              var h = mainCard.parentElement;
              if (!h) return;
              h.style.setProperty('overflow-y', 'auto', 'important');
              /* التمركز الرأسي مع محتوى أطول من الحاوية بيقصّ من فوق ومش بيتسكرول */
              h.style.setProperty('align-items', 'flex-start', 'important');
              h.style.setProperty('justify-content', 'flex-start', 'important');
              h.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
            } catch (eH) {}
          };
          _scrollHost(); setTimeout(_scrollHost, 100); setTimeout(_scrollHost, 600); setTimeout(_scrollHost, 1500);
        }
        if (_vblks.length > 2) {
          mainCard.style.setProperty('max-height', 'calc(100vh - 250px)', 'important');
          mainCard.style.setProperty('overflow-y', 'auto', 'important');
          mainCard.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
        }
        stepUnderstand = mainCard;
      }
    }

    /* ٣) اكتب — اللوحة */
    /* نقطة بداية النجوم لكل درس — كانت بتتاخد في دروس الحروف بس، فباقي
       الأنواع كانت بتقارن بقيمة قديمة متسابة من درس حروف (أو null). */
    lessonStarsSnapshot();
    var stepWrite = null;
    /* نهاية الرسم كانت بتنادي goStep(3) — رقم من تخطيط قديم بخمس خطوات.
       بعد ما الدرس بقى ٨ خطوات، ده كان بيرجّع الطفل من خطوة ٥ لخطوة ٤.
       دلوقتي بنجيب مكان اللوحة من الخطة الحقيقية. */
    function _cardIndex(card) {
      /* فضاء الأرقام اللي __show بيستخدمه = ترتيب .step-card في الـDOM.
         مش رقم ثابت ومش ترتيب plan (الاتنين اختلفوا بعد ما الدرس بقى ٨ خطوات). */
      var i = -1;
      try { var all = stepsWrap ? stepsWrap.querySelectorAll('.step-card') : []; i = Array.prototype.indexOf.call(all, card); } catch (e) {}
      if (i < 0) { try { for (var k = 0; k < plan.length; k++) { if (plan[k][1] === card) { i = k; break; } } } catch (e2) {} }
      return i;
    }
    function _padDone(card) {
      var i = _cardIndex(card);
      try { console.log('pad_done', i); } catch (e) {}
      /* مدح قبل الانتقال: كان بيعدّي على طول لخطوة اللعب فالطفل مايشوفش
         «برافو». بنشغّل نفس مدح دروس الحروف (Praise الموجود) ونستنى لحظة. */
      /* الانتقال بيستنى نهاية صوت المدح الفعلية — كان مؤقّت ١١٠٠ms بيقطع «برافو» */
      var _goNext = function () { goStep(i >= 0 ? i + 1 : ((stepsWrap && stepsWrap.__cur) ? stepsWrap.__cur() + 1 : 1)); };
      try {
        if (window.Praise && Praise.after) { Praise.after(_goNext); }
        else { if (window.Praise && Praise.show) Praise.show(); setTimeout(_goNext, 1100); }
      } catch (ePr) { setTimeout(_goNext, 1100); }
    }
    if (window.TracePad && f.level.id === 'pre' && ls.kind === 'رقم') {
      var nm2 = /^رقم\s+(\S+)/.exec(ls.title || '');
      var dig = nm2 ? arNum(parseInt(nm2[1], 10) || nm2[1]) : '';
      stepWrite = el('div', 'step-card');
      stepWrite.appendChild(TracePad({ guide: dig, title: '✍️ اكتب الرقم بإيدك', note: 'اكتب الرقم بإيدك', onDone: function () { _padDone(stepWrite); } }));
    } else if (window.TracePad && f.level.id === 'pre' && ls.kind === 'مهارة يد') {
      /* مهارات اليد كتابة حرة: مفيش شبح نصي خالص.
         قبل كده كان بيتبعت 'free' كنص، فالكلمة الإنجليزية «free» كانت
         بتترسم كالشكل اللي الطفل بيتتبعه وتظهر في المدح. */
      stepWrite = el('div', 'step-card');
      stepWrite.appendChild(TracePad({ free: true, title: '✍️ جرّبها بإيدك', note: 'ارسم على الشاشة بإصبعك', onDone: function () { _padDone(stepWrite); } }));
    }

    /* ٤) العب واتكلم — المايك والنجمة */
    var stepPlay = el('div', 'step-card');
    var rt = repeatTarget(ls);
    var micWrapG = null, skipWrapG = null, guideG = null;
    /* بوابة خطوة «اتكلم ولوّن»: النشاطين الموجودين بس هما اللي بيتحققوا.
       درس فيه مايك ولون = الاتنين. درس فيه واحد بس = هو. */
    var playGate = { mic: false, pad: false, hasMic: false, hasPad: false };
    var gateTry = function () {
      try {
        if (playGate.hasMic && !playGate.mic) return;
        if (playGate.hasPad && !playGate.pad) return;
        if (!playGate.hasMic && !playGate.hasPad) return;
        var _c = stepsWrap && stepsWrap.__cur ? stepsWrap.__cur() : 0;
        if (stepsWrap && stepsWrap.__complete) stepsWrap.__complete(_c);
      } catch (eGT) {}
    };
    if (rt) {
      playGate.hasMic = true;
      /* «قلتها» بتسجّل إن الطفل قال بس — مش بتنهي الدرس. قبل كده كانت
         بتنادي doneBtn.click() فالطفل يخلص الدرس بتلوين ناقص. */
      micWrapG = micCard(rt.targets, rt.label, rt.aria, function () {
        playGate.mic = true; gateTry();
      });
      stepPlay.appendChild(micWrapG);
      skipWrapG = micSkipBtn(function () {
        /* تعدية خطوة النطق بس — مش إنهاء الدرس.
           ومينفعش تعلّق الطفل: «كمّل من غير مايك» بيعتبر شرط الكلام متحقق،
           واللون لسه مطلوب. */
        playGate.mic = true;
        try { _doneCur(); } catch (eMS) {}
        gateTry();
      });
      stepPlay.appendChild(skipWrapG);
      guideG = attachMicGuide(micWrapG, skipWrapG, (rt.targets && rt.targets[0]) || ls.title, ls.id);
      /* مفيش مايك أو إذن مرفوض: لازم يبقى فيه طريق يعدّي بدل ما الدرس يقف */
      /* نفس إصلاح التمهيدي: مفيش مايك = «كمّل من غير مايك» ظاهر، ومفيش إتمام لوحده */
      /* hard = true: المايك نفسه مش متاح (مش موجود أو الإذن مرفوض) — الشرط
         الصوتي بيسقط لوحده، مش محتاج دوسة من الطفل.
         hard = false: المايك سليم بس بطيء — الزرار يظهر بس، والطفل يقرر. */
      function autoSkip(msg, hard) {
        if (hard) { playGate.mic = true; gateTry(); }
        skipWrapG.__show(msg);
      }
      if (!micUsable()) {
        autoSkip('مفيش مايك — بنكمّل عادي', true);
      } else {
        var settled = false;
        var tmo = setTimeout(function () {
          if (settled) return;
          settled = true;
          autoSkip('المايك مش مسموح — بنكمّل عادي', false);   /* بطيء مش مرفوض */
        }, 1500);
        try {
          navigator.mediaDevices.getUserMedia({ audio: true }).then(function () {
            settled = true; clearTimeout(tmo);
          }).catch(function () {
            /* ممنوع نستنى settled هنا: لو المؤقّت سبق (إذن بطيء) كان الرفض
               بيترمي والخطوة تفضل مقفولة. الرفض = المايك مش متاح، خلاص.
               autoSkip(true) آمنة لو اتنادت أكتر من مرة. */
            settled = true; clearTimeout(tmo);
            autoSkip('المايك مش مسموح — بنكمّل عادي', true);
          });
        } catch (e) { settled = true; clearTimeout(tmo); autoSkip('مش قادر أفتح المايك — بنكمّل عادي', true); }
      }
    }

    /* بطاقة تلوين لكل دروس «ألوان وأشكال حوالينا» (١٠ دروس) */
    if (window.ColorPad && (ls.kind === 'لون' || ls.kind === 'شكل')) {
      var tgt = null, shp = 'star';
      var mc = /^لون\s+(.+)$/.exec(ls.title || '');
      if (mc) {
        tgt = mc[1].trim();
        var order = ['apple', 'drop', 'star', 'leaf', 'heart', 'fish'];
        shp = order[(+idx) % order.length] || 'apple';
      }
      var ms = /^شكل\s+(.+)$/.exec(ls.title || '');
      if (ms) {
        var nmS = ms[1].trim();
        shp = /دَايْرَة/.test(nmS) ? 'circle' : /مُرَبَّع/.test(nmS) ? 'square' : /مُثَلَّث/.test(nmS) ? 'triangle' : 'star';
      }
      var _padEl = ColorPad({ target: tgt, shape: shp });
      stepPlay.insertBefore(_padEl, stepPlay.firstChild);
      try {
        playGate.hasPad = true;
        _padEl.addEventListener('colorpad:ok', function () { playGate.pad = true; gateTry(); });
        /* «امسح» بيرجّع satisfied — والبوابة بترجع معاه */
        _padEl.addEventListener('colorpad:clear', function () { playGate.pad = false; });
        if (_padEl.dataset && _padEl.dataset.satisfied === '1') playGate.pad = true;
      } catch (ePG) {}
    }

    var key = 'dars_' + ls.id;
    var doneBtn = el('button', 'btn ' + (state.learned[key] ? 'ghost' : 'coral') + ' wide', '');
    doneBtn.type = 'button';
    doneBtn.textContent = state.learned[key] ? '✅ خلّصت الدرس' : '⭐ خلّصت الدرس — خد نجمة';
    doneBtn.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      awardLesson(ls, f.level.id, doneBtn, s, bookId, idx);
    };
    doneBtn.style.display = 'none';    /* النجمة والانتقال بيبدأوا بعد النطق أو «التالي» */
    stepPlay.appendChild(doneBtn);

    /* تركيب الخطوات وترقيمها بالترتيب الحقيقي */
    var plan = [];
    if (verseSteps.length && s.classList) s.classList.add('has-verse');
    if (hasAudio) plan.push([_lbl('اسمع'), stepListen]);
    verseSteps.forEach(function (vc) { plan.push([_lbl('افهم'), vc]); });
    if (stepUnderstand) plan.push([_lbl('افهم'), stepUnderstand]);
    if (stepWrite) plan.push([_lbl('اكتب'), stepWrite]);
    /* خطوتين لعب لدروس التمهيدي — من نفس محرك الألعاب المسجّل (startGame) */
    var preGames = [];
    /* إتمام خطوة اللعبة: بنقرا حاوية الخطوات الحالية من الـDOM وقت الإتمام.
       كان الـclosure بيمسك stepsWrap وقت البناء — ولو الشاشة اتعملها render تاني
       الـwrap القديم بيبقى مفصول، فـ__complete بيروح على حاجة مش في الصفحة
       والخطوة تفضل مقفولة بعد ما اللعبة تخلص. */
    function finishCard(box) {
      try {
        var w = document.querySelector('.steps');
        if (!w || !w.__complete) return;
        var i = [].slice.call(document.querySelectorAll('.step-card')).indexOf(box);
        if (i >= 0) w.__complete(i);
      } catch (eFC) {}
    }

    /* مفاتيح اللعبة: من ls.games، ولو فاضي ومن ls.game (دروس الحروف كلها
       عندها game:{trace,find,build} ومفيش games — فكانت بتطلع من غير لعبة). */
    var _gameKeys = [], _gameDerived = false;
    if (Array.isArray(ls.games) && ls.games.length) {
      ls.games.slice(0, 2).forEach(function (gm) { if (gm && gm.key) _gameKeys.push(gm.key); });
    } else if (ls.game && typeof ls.game === 'object') {
      ['find', 'build'].forEach(function (k) { if (ls.game[k]) _gameKeys.push(k); });   /* trace مش لعبة startGame */
      _gameDerived = true;
    }
    if (_gameKeys.length && window.startGame) {
      _gameKeys.forEach(function (_gk) {
        var gm = { key: _gk };
        if (!gm || !gm.key) return;
        if (gm.key === 'countTap') return;   /* لعبة العدّ ليها خطوتها الخاصة تحت */
        var box = el('div', 'step-card');
        var h = el('div', 'ge-host');
        box.appendChild(h);
        var mounted = false;
        try { if (_gameDerived && !box.querySelector('.step-h')) { var _gh = el('div', 'step-h', 'العب'); box.insertBefore(_gh, box.firstChild); } } catch (eGH) {}
        box.__mount = function () {
          if (mounted) return;
          mounted = true;
          /* الألعاب اللي بتحتاج بيانات الدرس (كلمات السورة للذاكرة) كانت بتاخدها من
             زرار اللعبة بس — من مسار الخطوات ماكانش فيه __lessonGame، فذاكرة السورة
             كانت بترجع لكروت الحروف. بنحطها هنا قبل التشغيل. */
          try {
            if (gm.key === 'memWords' && ls.game && ls.game.verse) window.__lessonGame = { kind: 'verse', data: ls.game.verse };
            /* لعبة الحرف: بياناتها من الدرس نفسه (حرفه/كلمته) مش حرف عشوائي */
            if (gm.key === 'find' && ls.game && ls.game.find) window.__lessonGame = { kind: 'find', data: ls.game.find, back: null };
            if (gm.key === 'build' && ls.game && ls.game.build) window.__lessonGame = { kind: 'build', data: ls.game.build };
          } catch (eLG) {}
          try { window.startGame(gm.key, h, function () { finishCard(box); }); } catch (e) {}
        };
        box.__mountKey = gm.key;
        preGames.push(box);
      });
    }

    /* خطوة لعبة حقيقية لدروس الأرقام: «عُدّ واضغط الرقم» من game-engine */
    var numGame = null;
    if (/^kg[12]-ar-num-\d\d$/.test(String(ls.id || '')) && window.GameEngine && window.GameEngine.countTap) {
      numGame = el('div', 'step-card');
      var numHost = el('div', 'ge-host');
      numGame.appendChild(numHost);
      var nmounted = false;
      numGame.__mount = function () {
        if (nmounted) return;
        nmounted = true;
        try { window.__lessonGame = { data: { start: ls.id } }; } catch (e) {}
        try { window.GameEngine.countTap(numHost, function () { finishCard(numGame); }); } catch (e) {}
      };
      plan.push(['العب', numGame]);
    }
    preGames.forEach(function (box) { plan.push(['العب', box]); });
    plan.push([(numGame || preGames.length) ? 'اتكلم' : 'العب واتكلم', stepPlay]);
    plan.forEach(function (pp, i) {
      var kn = KEY_AR[i] || String(i + 1);
      pp[1].insertBefore(el('div', 'step-h', kn + ') ' + pp[0]), pp[1].firstChild);
    });
    /* اللعبة بتبني أول ما خطوتها تبان — مش بالاعتماد على نداء الخطوة */
    var lazyMount = preGames.slice();
    if (numGame) lazyMount.push(numGame);
    if (lazyMount.length) {
      try {
        var _io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting && e.target && e.target.__mount) e.target.__mount(); });
        }, { threshold: 0.15 });
        lazyMount.forEach(function (n) { _io.observe(n); });
      } catch (e) {}
    }
    if (window.LessonSteps) {
      stepsWrap = LessonSteps({ steps: plan.map(function (pp) { return { node: pp[1] }; }), extraDots: /^pre-/.test(String(ls.id || '')) ? 2 : 0,
        onStep: function (i) {
          /* من خطوة الكتابة ورايح: صورة الدرس وسطر الهدف بيتشالوا عشان اللعبة تلاقي مساحة.
             لازم هنا مش في goStep — «التالي» بينادي show() جوّه steps.js ومش بيعدّي على
             goStep، فكان الكلاس مايتحطش خالص واللعبة تفضل مضغوطة تحت «التالي». */
          try { s.classList.toggle('late-step', i >= 4); } catch (eLS) {}
          if (numGame && plan[i] && plan[i][1] === numGame && numGame.__mount) numGame.__mount();
          if (plan[i] && plan[i][1] && plan[i][1].__mount) plan[i][1].__mount();
          if (guideG) guideG.arm();
        },
        onLast: function () {
          /* الدرس خلص: مودال الاحتفال بيتشال — كان بيفضل فوق شاشة النهاية */
          try { var _ovs = document.querySelectorAll('.cel-overlay'); for (var _i = 0; _i < _ovs.length; _i++) _ovs[_i].remove(); } catch (eOv) {}
          /* v972: الزرار ده بيبقى disabled (بوابة الخطوات بتقفله) فالدوسة
             كانت بتضيع: الدرس مايتعلّمش ولا نجمة تطلع. بنفتحه قبل الدوس. */
          try { doneBtn.disabled = false; } catch (eDB) {}
          doneBtn.click();
          /* «خلّص الدرس» لازم يوصّل مكان حتى لو المايك مقفول (مفيش انتقال تلقائي ساعتها) */
          var nx1 = nextInLevel(f.level.id, bookId, +idx);
          if (nx1 && window.__micBlocked) setTimeout(function () { App.go('#/dars/' + nx1.book + '/' + nx1.idx); }, 700);
        } });
      s.appendChild(stepsWrap);
    } else {
      plan.forEach(function (pp) { s.appendChild(pp[1]); });
    }
    /* أزرار ألعاب الدرس — كانت للحروف بس؛ الأرقام محتاجة «اتتبّع» زيها */
    s.appendChild(lessonGames(ls, bookId, idx));
    /* السبورة: درس حرف عربي → «اكتب الحرف» بصباعه */
    (function () {
      var m = String(ls.title || '').trim().match(/^حرف\s*([\u0621-\u064A])/);
      if (!m) return;
      if (!window.LetterTrace || !LetterTrace.strokes[LetterTrace.keyOf(m[1])]) return;
      var a = el('a', 'btn teal wide write-cta', '✍️ اكتب الحرف «' + m[1] + '» بصباعك');
      a.href = '#/write/' + encodeURIComponent(m[1]);
      a.style.marginTop = '12px';
      a.style.display = 'block';
      a.style.textAlign = 'center';
      s.appendChild(a);
    })();
    return s;
  };

  /* ---------- الرئيسية: المستوى ← المادة ← الكتاب ---------- */
  /* الدرس الجاي للطفل: أول درس مفتوح مش خلصه، وإلا أول لعبة مفتوحة */
  function nextThing() {
    var best = null;
    CURRICULUM.forEach(function (lv) {
      if (window.Unlock && !Unlock.canSeeLevel(lv.id)) return;
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          var les = bk.lessons || [];
          for (var i = 0; i < les.length; i++) {
            var ls = les[i];
            if (state.learned['dars_' + ls.id]) continue;
            var lock = (window.Unlock && Unlock.lessonLock) ? Unlock.lessonLock({ lessons: les, subjectId: su.id }, i) : null;
            if (!lock && !best) {
              best = {
                kind: 'درسك الجاي', title: ls.title, emoji: ls.emoji || '📖',
                sub: 'اضغط وابدأ الدرس', color: ls.color || 'coral',
                href: '#/dars/' + bk.id + '/' + i
              };
            }
            break;
          }
        });
      });
    });
    if (best) return best;
    /* مفيش دروس فاضلة: أول لعبة مفتوحة */
    var gl = (typeof GAME_LIST !== 'undefined' ? GAME_LIST : []);
    for (var k = 0; k < gl.length; k++) {
      if (window.Unlock && !Unlock.isOpen(gl[k].key)) continue;
      return { kind: 'العب دلوقتي', title: gl[k].name, emoji: gl[k].emoji || '🎮',
               sub: gl[k].desc || 'لعبة', color: gl[k].color || 'teal', href: '#/game/' + gl[k].key };
    }
    return { kind: 'ابدأ من هنا', title: 'حروفي', emoji: '🔤', sub: 'اختار درس', color: 'coral', href: '#/ar' };
  }

  /* مسرح الشخصيات 3D (حمزة وتسنيم) + بالونات كلام */
  function heroStage(h, balloons) {
    var d = el('div', 'hero-stage');
    d.setAttribute('data-hero3d', '1');
    /* ارتفاع المشهد نسبي لشاشة الجهاز — يملأ الشاشة بدل ما يتكدس في النص */
    var vh = window.innerHeight || 800;
    /* شاشات الموبايل القصيرة: المسرح ياخد اللي فاضل بس، مش نسبة ثابتة */
    var hh = Math.max(92, Math.min(252, Math.round(vh < 700 ? 240 : (vh <= 780 ? vh - 548 : vh * 0.285))));
    d.setAttribute("data-h", String(hh));
    d.setAttribute('data-chars', JSON.stringify(['hamza','sagda','tasneem']));
    d.setAttribute('data-balloons', JSON.stringify(balloons || [
      { side: 'l', text: 'أَنَا حَمْزَة، كِيجِي تُو!' },
      { side: 'c', text: 'أَنَا سَاجْدَة، تَمْهِيدِي!' },
      { side: 'r', text: 'أَنَا سِيما، كِيجِي وَنْ!' }
    ]));
    if (window.HeroStage) setTimeout(function () { window.HeroStage.autoMount(); }, 0);
    return d;
  }
  window.heroStageEl = heroStage;

  S.home = function () {
    var s = el('section', 'screen home');
    /* لسه مفيش طفل: شاشة ترحيب نضيفة من غير أي محتوى */
    if (!App.profiles().length) {
      var w = el('div', 'welcome');
      w.appendChild(el('h1', 'wc-title', 'أَهْلًا بِيك فِي عَالَم حَمْزَة'));
      w.appendChild(el('p', 'wc-sub', 'ألعاب وحروف وأرقام لكل الأطفال — من غير حساب ومن غير إعلانات'));
      w.appendChild(heroStage());
      var playBtn = el('button', 'btn coral wide wc-play', 'يلا نلعب ▶');
      playBtn.type = 'button';
      playBtn.setAttribute('aria-label', 'ابدأ اللعب على طول من غير تسجيل');
      playBtn.onclick = function () {
        if (window.Sound) Sound.sfx.pop();
        App.addProfile({ name: 'بَطَل', avatar: '\uD83E\uDD81', color: 'coral', grade: null });
        if (window.Students && Students.skipAsk) Students.skipAsk();
        App.render();
      };
      w.appendChild(playBtn);
      /* «مين بيلعب؟» اتشال من الترحيب — الاختيار بقى من شاشة «مين في الحلقة دي» جوه الألعاب */

      s.appendChild(w);
      return s;
    }
    /* الاسم والنجوم فوق — للعرض بس، مش زرار، عشان أول حاجة تتضغط تبقى الدرس */
    var hero = el('div', 'hero');
    var hello = state.name ? 'أَهْلًا يَا ' + state.name + '!' : ((window.PlayerVoice && PlayerVoice.girl()) ? 'أَهْلًا يَا بَطَلَة!' : 'أَهْلًا يَا بَطَل!');
    hero.appendChild(el('div', 'hero-inner', '<h2>' + hello + '</h2><p>يلا نكمّل من حيث ما وقفنا</p>'));
    hero.appendChild(heroStage(280));
    hero.appendChild(el('div', 'mascot', App.mascotSVG(104)));
    s.appendChild(hero);

    /* ---------- أول حاجة: زرار واحد كبير بياخده على الدرس الجاي ---------- */
    var next = nextThing();
    var big = el('a', 'play-now ' + (next.color || 'coral'));
    big.href = next.href;
    big.innerHTML =
      '<span class="pn-emoji">' + next.emoji + '</span>' +
      '<span class="pn-main">' +
        '<span class="pn-k">' + next.kind + '</span>' +
        '<span class="pn-t">' + next.title + '</span>' +
        '<span class="pn-sub">' + next.sub + '</span>' +
      '</span>' +
      '<span class="pn-go">▶</span>';
    big.onclick = function () { if (window.Sound) Sound.sfx.tap(); };
    s.appendChild(big);

    /* صف واحد صغير: ألعاب · فيديوهات · لوحة الشطار */
    var quick = el('div', 'home-quick');
    [{ h: '#/sections', e: '🧩', t: 'الأقسام' },
     { h: '#/level/' + (state.curLevel || 'kg1'), e: '📚', t: 'الكتب' },
     { h: next.href, e: '✏️', t: 'الدروس' },
     { h: '#/videos', e: '🎬', t: 'فيديوهات' }].forEach(function (q) {
      var a = el('a', 'hq', '<span class="hq-e">' + q.e + '</span><span class="hq-t">' + q.t + '</span>');
      a.href = q.h;
      quick.appendChild(a);
    });
    s.appendChild(quick);

    /* شريحة «مين بيلعب» فوق خالص — قبل واجب النهاردة، ونسخة واحدة بس */
    try {
      var dup = document.querySelectorAll('.who');
      for (var di = 0; di < dup.length; di++) if (dup[di].parentNode) dup[di].parentNode.removeChild(dup[di]);
    } catch (e) {}
    var whoEl = whoChip();
    if (s.firstChild && s.firstChild.nextSibling) s.insertBefore(whoEl, s.firstChild.nextSibling);
    else s.appendChild(whoEl);

    /* المستويات اتشالت من الرئيسية: الرئيسية = التلاتة + الدرس + البلاطات بس.
       المراحل ليها صفحة من «الأقسام → المراحل». */
    /* tree مش بتترسم هنا — بتترسم في صفحة المراحل */
    return s;
  };

  /* ---------- المستوى ---------- */

  /* كل دروس المستوى وعدد اللي خلصهم الطفل */
  function levelProgress(lv) {
    var total = 0, done = 0, first = null;
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        var les = bk.lessons || [];
        total += les.length;
        les.forEach(function (ls, i) {
          if (!first) first = { book: bk.id, idx: i, title: ls.title };
          if (state.learned['dars_' + ls.id]) done++;
        });
      });
    });
    return { total: total, done: done, first: first };
  }

  function progressCards(lv) {
    var wrap = el('div', 'prog-wrap');
    var pr = levelProgress(lv);

    var card = el('div', 'prog-card');
    var top = el('div', 'prog-top');
    top.appendChild(el('div', 'prog-t', 'تقدّمك في ' + lv.short));
    top.appendChild(el('div', 'prog-n', arNum(pr.done) + ' من ' + arNum(pr.total) + ' درس'));
    card.appendChild(top);
    var bar = el('div', 'prog-bar');
    var fill = el('div', 'prog-fill');
    fill.style.width = (pr.total ? Math.round((pr.done / pr.total) * 100) : 0) + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    wrap.appendChild(card);

    /* كمّل من حيث ما وقفت */
    var last = state.lastLesson;
    var go = null, label = '';
    if (last && last.book) {
      var f = findBook(last.book);
      if (f && (f.book.lessons || [])[last.idx]) {
        go = '#/dars/' + last.book + '/' + last.idx;
        label = 'آخر درس فتحته: ' + f.book.lessons[last.idx].title;
      }
    }
    if (!go && pr.first) { go = '#/dars/' + pr.first.book + '/' + pr.first.idx; label = 'أول درس: ' + pr.first.title; }
    if (go) {
      var a = el('a', 'cont-card');
      a.href = go;
      a.appendChild(el('div', 'cc-e', '▶️'));
      var m = el('div', 'cc-main');
      m.appendChild(el('div', 'cc-t', last ? 'كمّل من حيث ما وقفت' : 'ابدأ أول درس'));
      m.appendChild(el('div', 'cc-s', label));
      a.appendChild(m);
      a.appendChild(el('div', 'cc-go', '➜'));
      wrap.appendChild(a);
    }
    return wrap;
  }


  /* ---------- شيت مبدّل المستوى (بعد بوابة الأهل) ---------- */
  function levelSheet(current) {
    function show() {
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'بنتعلم في أنهي مستوى؟'));
      CURRICULUM.forEach(function (lv) {
        /* الأهل محتاجين يعرفوا الدروس مش عدد الكتب */
        var subs = (lv.subjects || []).length, lessons = 0;
        (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (bk) { lessons += (bk.lessons || []).length; }); });
        var b = el('button', 'lv-opt' + (lv.id === current ? ' on' : ''));
        b.type = 'button';
        b.innerHTML = '<b>' + (lv.short || lv.name) + '</b><small class="lv-count">' + arNum(subs) + ' مواد · ' + arNum(lessons) + ' درس</small>' + (lv.id === current ? '<span class="lvo-tick">✓</span>' : '');
        b.onclick = function () {
          if (lv.id !== current) {
            state.curLevel = lv.id;
            App.save();
            if (window.Sound && Sound.sfx && Sound.sfx.tap) { try { Sound.sfx.tap(); } catch (e) {} }
          }
          sheet.remove();
          App.go('#/level/' + lv.id);
        };
        panel.appendChild(b);
      });
      var cancel = el('button', 'hw-btn alt', 'إلغاء');
      cancel.onclick = function () { sheet.remove(); };
      panel.appendChild(cancel);
      sheet.appendChild(panel);
      sheet.onclick = function (e) { if (e.target === sheet) sheet.remove(); };
      document.body.appendChild(sheet);
    }
    if (window.ParentGate && ParentGate.ask && !(ParentGate.isUnlocked && ParentGate.isUnlocked())) {
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'تغيير المستوى — للأهل'));
      panel.appendChild(el('div', 'hw-note', 'جاوب السؤال عشان تفتح اختيار المستوى.'));
      panel.appendChild(ParentGate.ask(function () { sheet.remove(); show(); }));
      var c2 = el('button', 'hw-btn alt', 'إلغاء');
      c2.onclick = function () { sheet.remove(); };
      panel.appendChild(c2);
      sheet.appendChild(panel);
      document.body.appendChild(sheet);
      return;
    }
    show();
  }

  S.level = function (id) {
    if (window.Unlock && !Unlock.canSeeLevel(id)) {
      if (App.toast) App.toast('المستوى ده فوق صف ' + (Unlock.gradeName() || 'الطفل'));
      return S.home();
    }
    var lv = levelById(id);
    var s = el('section', 'screen');
    /* هوية المرحلة لصاحبها */
    var OWN = { pre: { name: 'عالم سجدة', img: 'img/sagda.png', line: 'مرحلة سجدة — الأصغر في البيت' },
                kg1: { name: 'عالم تسنيم', img: 'img/tasneem.png', line: 'مرحلة تسنيم — KG1' },
                kg2: { name: 'عالم حمزة', img: 'img/hamza.png', line: 'مرحلة حمزة — KG2' } }[lv.id] || null;
    s.appendChild(crumbs([{ label: 'عالم حمزة', href: '#/home' }, { label: OWN ? OWN.name : lv.name }]));
    if (OWN) {
      var ownerBox = el('div', 'lv-owner');
      ownerBox.innerHTML = '<img src="' + OWN.img + '" alt="" width="52" height="52" loading="lazy">' +
        '<span class="lvo-t"><b>' + OWN.name + '</b><small>' + OWN.line + '</small></span>';
      s.appendChild(ownerBox);
    }
    /* مبدّل المستوى: ظاهر للأهل، مقفول ببوابة، وبيتخزن في ملف الطفل */
    var lvSwitch = el('button', 'lv-switch');
    lvSwitch.type = 'button';
    lvSwitch.innerHTML = '<span class="lvs-k">بنتعلم في</span><b>' + lv.short + '</b><span class="lvs-c">تغيير ⌄</span>';
    lvSwitch.onclick = function () { levelSheet(lv.id); };
    s.appendChild(lvSwitch);
    s.appendChild(el('h1', 'page-title', lv.emoji + ' ' + lv.name));
    s.appendChild(el('p', 'sub', lv.tagline));
    s.appendChild(progressCards(lv));
    s.appendChild(el('h2', 'section-title', '📚 مواد ' + lv.short));
    s.appendChild(subjectGrid(lv));
    var lg = levelGames(lv);
    if (lg.length) {
      s.appendChild(el('h2', 'section-title', '🎮 ألعاب ' + lv.short));
      var gg = el('div', 'game-grid');
      lg.forEach(function (gm) {
        var a = el('a', 'game-card ' + gm.color,
          '<span class="g-emoji">' + (window.gameIcon ? gameIcon(gm.key) : '') + '</span><span class="g-name">' + gm.name +
          '</span><span class="g-desc">' + gm.desc + '</span>');
        a.href = '#/game/' + gm.key;
        gg.appendChild(a);
      });
      s.appendChild(gg);
    }
    return s;
  };

  /* ألعاب كل مستوى لوحده */
  function levelGames(lv) {
    var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
    if (lv.id === 'kg1') return all.filter(function (g) { return g.group === 'letters'; });
    if (lv.id === 'kg2') return all.slice();
    return [];
  }

  /* ---------- المادة ---------- */
  S.subject = function (levelId, subjectId) {
    var lv = levelById(levelId);
    var su = subjectById(lv, subjectId);
    var s = el('section', 'screen');
    if (!su) return S.level(levelId);
    s.appendChild(crumbs([
      { label: 'عالم حمزة', href: '#/home' },
      { label: lv.name, href: '#/level/' + lv.id },
      { label: su.name }
    ]));
    s.appendChild(el('h1', 'page-title', su.emoji + ' ' + su.name));
    s.appendChild(el('p', 'sub', lv.name + ' · اختار الكتاب'));
    s.appendChild(bookList(lv, su));
    var legacy = { 'ar-letters': ['#/ar', '🔤 افتح كل الحروف'], 'ar-numbers': ['#/num', '🔢 افتح الأرقام'],
                   'en-letters': ['#/en', '🔠 Open the letters'], 'en-numbers': ['#/en', '🔠 Open the letters'] }[su.id];
    if (legacy) {
      var lb = el('a', 'btn teal wide', legacy[1]);
      lb.href = legacy[0];
      lb.style.marginTop = '14px';
      lb.style.display = 'block';
      lb.style.textAlign = 'center';
      s.appendChild(lb);
    }
    var slg = subjectLevelGames(lv, su);
    if (slg.length) {
      s.appendChild(el('h2', 'section-title', '🎮 ألعاب ' + su.name));
      s.appendChild(gameCards2(slg));
    }
    var extra = (su.extraGames || []).map(function (k) {
      var all = (typeof GAME_LIST !== 'undefined' && GAME_LIST) ? GAME_LIST : [];
      return all.filter(function (g) { return g.key === k; })[0];
    }).filter(Boolean);
    if (extra.length) {
      s.appendChild(el('h2', 'section-title', '➕ ألعاب إضافية'));
      var eg = el('div', 'game-grid');
      extra.forEach(function (gm) {
        var a = el('a', 'game-card ' + gm.color,
          '<span class="g-emoji">' + (window.gameIcon ? gameIcon(gm.key) : '') + '</span><span class="g-name">' + gm.name +
          '</span><span class="g-desc">' + gm.desc + '</span>');
        a.href = '#/game/' + gm.key;
        eg.appendChild(a);
      });
      s.appendChild(eg);
    }
    return s;
  };

  /* ---------- الكتاب ---------- */
  S.book = function (bookId) {
    var f = findBook(bookId);
    var s = el('section', 'screen');
    if (!f) return S.home();
    state.lastBook = bookId;
    App.save();
    var bk = f.book, games = gamesOf(bk);
    s.appendChild(crumbs([
      { label: 'عالم حمزة', href: '#/home' },
      { label: f.level.short, href: '#/level/' + f.level.id },
      { label: f.subject.name, href: '#/subject/' + f.level.id + '/' + f.subject.id },
      { label: bk.name }
    ]));
    var head = el('div', 'book-head ' + bk.color);
    head.appendChild(el('div', 'bh-cover', bk.emoji));
    var main = el('div', 'bh-main');
    main.appendChild(el('div', 'bh-name', bk.name));
    main.appendChild(el('div', 'bh-meta', bk.author + ' · ' + bk.term));
    if (bk.orderNote) main.appendChild(el('div', 'bh-note', bk.orderNote));
    head.appendChild(main);
    var les = (bk.lessons || []).length;
    head.appendChild(el('div', 'bh-badge',
      (bk.surahs && bk.surahs.length) ? arNum(bk.surahs.length) + ' سورة'
        : (les ? (window.App && App.lessonCount ? App.lessonCount(les) : arNum(les) + ' درس') : (games.length ? 'أنشطة · ' + plays(games.length) : 'قريبًا'))));
    s.appendChild(head);

    if (bk.surahs && bk.surahs.length) {
      s.appendChild(surahList(bk));
    } else if (les) {
      s.appendChild(el('h2', 'section-title', '📚 الدروس'));
      s.appendChild(lessonList(bk, f.subject ? f.subject.id : null));
      if (games.length) { s.appendChild(el('h2', 'section-title', '🎮 الألعاب')); s.appendChild(gamesGrid(bk)); }
    } else if (games.length) {
      /* كتاب أنشطة: مفيش دروس بالتصميم، والألعاب هي المحتوى */
      s.appendChild(el('h2', 'section-title', 'أنشطة الكتاب'));
      s.appendChild(el('p', 'sub', 'كتاب أنشطة — كل اللي هنا ألعاب، مفيش دروس تحفظ.'));
      s.appendChild(gamesGrid(bk));
    } else {
      var soon = el('div', 'soon-card');
      soon.appendChild(el('div', 'big', bk.emoji));
      soon.appendChild(el('h3', null, bk.name + ' — قريبًا'));
      soon.appendChild(el('p', null, 'الكتاب متسجل في المنهج، ومكانه محجوز. أول ما ألعابه تتضاف هتظهر هنا لوحدها.'));
      s.appendChild(soon);
    }
    return s;
  };


  /* ---------------- بروفايلات الأطفال ---------------- */
  var AV = App.AVATARS, COL = App.COLORS;

  function closeModal(wrap) {
    wrap.classList.remove('show');
    setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 220);
  }

  /* مين بيلعب؟ */
  function picker(mode) {
    if (document.getElementById('name-modal')) return;
    var wrap = el('div', 'name-modal');
    wrap.id = 'name-modal';
    var card = el('div', 'nm-card wide');
    card.appendChild(el('h2', null, 'مين بيلعب؟'));
    card.appendChild(el('p', null, 'اختار اسمك، أو ضيف طفل جديد'));

    var list = App.profiles();
    if (list.length) {
      var grid = el('div', 'pf-grid');
      list.forEach(function (pf) {
        var b = el('button', 'pf ' + pf.color + (pf.id === App.currentProfileId() ? ' on' : ''));
        b.type = 'button';
        b.innerHTML = '<span class="pf-av">' + pf.avatar + '</span>' +
                      '<span class="pf-nm">' + pf.name + '</span>' +
                      '<span class="pf-st">' + (pf.stars ? App.arNum(pf.stars) + ' \u2B50' : 'لسه جديد') + '</span>';
        b.onclick = function () {
          App.switchProfile(pf.id);
          if (window.Sound) Sound.sfx.pop();
          closeModal(wrap);
          App.render();
        };
        grid.appendChild(b);
      });
      card.appendChild(grid);
    }
    var add = el('button', 'btn teal wide', '+ طفل جديد');
    add.type = 'button';
    add.onclick = function () { closeModal(wrap); addChild(); };
    card.appendChild(add);
    if (mode !== 'first') {
      var later = el('button', 'btn ghost', 'بعدين');
      later.type = 'button';
      later.onclick = function () { closeModal(wrap); };
      card.appendChild(later);
    }
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
  }

  /* إضافة طفل */
  function addChild() {
    var wrap = el('div', 'name-modal');
    wrap.id = 'name-modal';
    var card = el('div', 'nm-card');
    card.appendChild(el('div', 'nm-mascot', App.mascotSVG(84)));
    card.appendChild(el('h2', null, 'اسم الطفل إيه؟'));
    card.appendChild(el('p', null, 'اكتب الاسم واختار شكله'));

    var inp = document.createElement('input');
    inp.id = 'nm-input';
    inp.className = 'nm-input';
    inp.type = 'text';
    inp.maxLength = 20;
    inp.placeholder = 'اكتب الاسم هنا';
    card.appendChild(inp);

    var chosen = { avatar: AV[Math.floor(Math.random() * AV.length)], color: COL[Math.floor(Math.random() * COL.length)] };
    var avRow = el('div', 'av-row');
    AV.forEach(function (a) {
      var b = el('button', 'av' + (a === chosen.avatar ? ' on' : ''), a);
      b.type = 'button';
      b.onclick = function () {
        chosen.avatar = a;
        Array.prototype.forEach.call(avRow.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      };
      avRow.appendChild(b);
    });
    card.appendChild(avRow);

    /* الصف — الطفل بيشوف صفه وكل اللي قبله */
    card.appendChild(el('div', 'nm-label', 'صف الطفل'));
    var grade = { v: null };
    var gRow = el('div', 'pill-row nm-grades');
    [{ v: '', t: 'الكل' }].concat(CURRICULUM.map(function (lv) { return { v: lv.id, t: lv.short }; })).forEach(function (o) {
      var b = el('button', 'pill' + (o.v === '' ? ' on' : ''), o.t);
      b.type = 'button';
      b.onclick = function () {
        grade.v = o.v || null;
        Array.prototype.forEach.call(gRow.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      };
      gRow.appendChild(b);
    });
    card.appendChild(gRow);
    card.appendChild(el('div', 'nm-hint', 'اختار صف الطفل — التطبيق بيفتح صفه وكل اللي قبله. «الكل» = كل المستويات.'));

    var ok = el('button', 'btn coral wide', 'يلا نبدأ');
    ok.type = 'button';
    ok.onclick = function () {
      var v = (inp.value || '').trim();
      if (!v) {
        inp.focus();
        inp.classList.add('shake');
        setTimeout(function () { inp.classList.remove('shake'); }, 420);
        return;
      }
      App.addProfile({ name: v, avatar: chosen.avatar, color: chosen.color, grade: grade.v });
      if (window.Sound) Sound.sfx.pop();
      closeModal(wrap);
      App.render();
    };
    var back = el('button', 'btn ghost', 'رجوع');
    back.type = 'button';
    back.onclick = function () {
      closeModal(wrap);
      picker(App.profiles().length ? 'switch' : 'first');
    };
    card.appendChild(ok);
    card.appendChild(back);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 260);
  }

  /* شريحة «مين بيلعب» في الرئيسية */
  function whoChip() {
    var a = el('button', 'who ' + (state.color || 'coral'));
    a.type = 'button';
    a.innerHTML = '<span class="who-av">' + (state.avatar || '\uD83E\uDD81') + '</span>' +
      '<span class="who-txt"><b>' + (state.name || 'بَطَل') + '</b><i>تغيير الطفل</i></span>' +
      '<span class="who-stars">⭐ ' + arNum(state.stars || 0) + '</span>' +
      '<span class="who-sw">\u21C4</span>';
    a.onclick = function () { if (window.Sound) Sound.sfx.tap(); picker('switch'); };
    return a;
  }

  /* ---------------- تصدير واستيراد بروفايل (كله على الجهاز) ---------------- */
  function downloadJSON(filename, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }
  function exportChild(pf) {
    var data = App.exportProfile(pf.id);
    if (!data) return;
    downloadJSON('rodaty-' + (pf.name || 'child') + '.json', data);
    App.toast('اتحفظ ملف ' + pf.name);
  }
  function importChild() {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var res = App.importProfile(JSON.parse(r.result));
          App.toast('اتضاف ' + res.name);
          App.render();
        } catch (e) { App.toast('الملف مش مقروء'); }
      };
      r.readAsText(f);
    };
    document.body.appendChild(inp);
    inp.click();
    setTimeout(function () { inp.remove(); }, 60000);
  }

  /* إدارة البروفايلات في لوحة الأبوين */
  var origParents = S.parents;
  S.parents = function () {
    var s = origParents ? origParents() : el('section', 'screen');
    var card = el('div', 'list-card');
    var list = App.profiles();
    list.forEach(function (pf) {
      var row = el('div', 'row');
      row.appendChild(el('div', 'r-emoji', pf.avatar));
      var main = el('div', 'r-main');
      /* الاسم من غير تشكيل في العرض — بعض الخطوط بتشوّه الحركات على الأحجام الصغيرة */
      main.appendChild(el('div', 'r-title', String(pf.name || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') + (pf.id === App.currentProfileId() ? ' — بيلعب دلوقتي' : '')));
      main.appendChild(el('div', 'r-sub', App.arNum(pf.stars) + ' نجمة'));
      row.appendChild(main);
      if (pf.id !== App.currentProfileId()) {
        var sw2 = el('button', 'btn sm teal', 'تبديل');
        sw2.type = 'button';
        sw2.onclick = function () { App.switchProfile(pf.id); App.render(); };
        row.appendChild(sw2);
      }
      var ex = el('button', 'btn sm sun', 'تصدير');
      ex.type = 'button';
      ex.onclick = function () { exportChild(pf); };
      row.appendChild(ex);
      var del = el('button', 'btn sm ghost', 'حذف');
      del.type = 'button';
      del.onclick = function () {
        if (!window.confirm('متأكد إنك عايز تحذف «' + pf.name + '»؟ كل نجومه وتقدمه هيتمسحوا.')) return;
        App.deleteProfile(pf.id);
        App.render();
      };
      row.appendChild(del);
      card.appendChild(row);
    });
    var addRow = el('div', 'row');
    addRow.appendChild(el('div', 'r-emoji', '\u2795'));
    var m2 = el('div', 'r-main');
    m2.appendChild(el('div', 'r-title', 'إضافة طفل جديد'));
    m2.appendChild(el('div', 'r-sub', list.length ? 'كل طفل ليه نجومه وتقدمه لوحده' : 'لسه مفيش أطفال'));
    addRow.appendChild(m2);
    var addBtn = el('button', 'btn sm teal', 'إضافة');
    addBtn.type = 'button';
    addBtn.onclick = function () { addChild(); };
    addRow.appendChild(addBtn);
    card.appendChild(addRow);

    var impRow = el('div', 'row');
    impRow.appendChild(el('div', 'r-emoji', '\uD83D\uDCE5'));
    var m3 = el('div', 'r-main');
    m3.appendChild(el('div', 'r-title', 'استيراد ملف طفل'));
    m3.appendChild(el('div', 'r-sub', 'ملف اتصدّر من جهاز تاني'));
    impRow.appendChild(m3);
    var impBtn = el('button', 'btn sm teal', 'استيراد');
    impBtn.type = 'button';
    impBtn.onclick = function () { importChild(); };
    impRow.appendChild(impBtn);
    card.appendChild(impRow);
    s.insertBefore(card, s.children[1] || null);
    return s;
  };


  /* طباعة / حفظ PDF للشهادة */
  var origCert = S.cert;
  if (origCert) {
    S.cert = function () {
      var s = origCert.apply(null, arguments);
      var lvl = levelById(state.curLevel || 'kg2');
      var h2 = s.querySelector('.cert h2');
      if (h2) h2.textContent = 'عالم حمزة — ' + lvl.name;
      var actions = s.querySelector('.actions');
      if (actions && actions.parentNode) {
        var pr = el('button', 'btn ghost wide', '\uD83D\uDDA8\uFE0F طباعة أو حفظ PDF');
        pr.type = 'button';
        pr.style.marginTop = '10px';
        pr.onclick = function () { window.print(); };
        actions.parentNode.insertBefore(pr, actions.nextSibling);
      }
      return s;
    };
  }

  /* ---------------- حلقة اليوتيوب جوه التطبيق ---------------- */
  function episodeFor(bookId, key) {
    var f = findBook(bookId);
    if (!f) return null;
    var eps = f.book.episodes || {};
    return eps[key] || eps['*'] || null;
  }
  function openEpisode(videoId, title) {
    if (!navigator.onLine) {
      App.toast('محتاج نت عشان تشوف الحلقة');
      return;
    }
    var wrap = el('div', 'ep-sheet');
    var head = el('div', 'ep-head');
    head.appendChild(el('span', 'ep-title', title || 'الحلقة'));
    var close = el('button', 'ep-close', '\u2715');
    close.type = 'button';
    head.appendChild(close);
    wrap.appendChild(head);
    var frame = el('div', 'ep-frame');
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + videoId +
      '?rel=0&modestbranding=1&playsinline=1&fs=1';
    ifr.setAttribute('allow', 'encrypted-media; fullscreen; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('frameborder', '0');
    frame.appendChild(ifr);
    wrap.appendChild(frame);
    var note = el('div', 'ep-note', 'الحلقة من عالم حمزة — اقفلها ترجع لنفس المكان');
    wrap.appendChild(note);
    close.onclick = function () {
      wrap.classList.remove('show');
      ifr.src = 'about:blank';
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 200);
    };
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });
  }
  function episodeAny(key) {
    for (var i = 0; i < CURRICULUM.length; i++) {
      var lv = CURRICULUM[i];
      for (var j = 0; j < lv.subjects.length; j++) {
        var bs = lv.subjects[j].books || [];
        for (var k = 0; k < bs.length; k++) {
          var eps = bs[k].episodes || {};
          if (eps[key]) return { id: eps[key], book: bs[k] };
        }
      }
    }
    return null;
  }
  function episodeButton(bookId, key, title) {
    var id = episodeFor(bookId, key);
    if (!id) { var any = episodeAny(key); if (any) id = any.id; }
    if (!id) return null;
    var b = el('button', 'btn sun wide ep-btn', '\u25B6\uFE0F اتفرج على الحلقة');
    b.type = 'button';
    b.onclick = function () { openEpisode(id, title); };
    return b;
  }

  /* زر الحلقة في شاشة اللعبة/الدرس */
  var origGame = S.game;
  if (origGame) {
    S.game = function (key) {
      var s = origGame.apply(null, arguments);
      var btn = episodeButton(state.lastBook, key, null);
      if (btn) {
        btn.style.margin = '0 0 12px';
        var host = s.querySelector('.play');
        if (host && host.parentNode) host.parentNode.insertBefore(btn, host);
        else s.appendChild(btn);
      }
      return s;
    };
  }

  /* أول زيارة: مفيش مودال بيتفتح لوحده — شاشة الترحيب فيها زرار «يلا نلعب» بس */
  function maybePickProfile() {}
  /* النجمة تنبض لما تكسب نجمة */
  function watchStars() {
    var pill = document.getElementById('star-counter');
    var num = document.getElementById('star-count');
    if (!pill || !num || !window.MutationObserver) return;
    new MutationObserver(function () {
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    }).observe(num, { childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { watchStars(); maybePickProfile(); });
  } else { watchStars(); maybePickProfile(); }
})();

/* ---------- النطق التلقائي في خطوة «اسمع»: الحرف بيتنطق لوحده، والزرار بينبض ---------- */
(function () {
  if (!window.App || !App.render) return;
  var lastKey = '', pendingKey = '';
  function pick() {
    var a = document.querySelector('.listen-step .say-again') || document.querySelector('.say-again');
    if (a) return a;
    var all = document.querySelectorAll('#app button, #app .btn');
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (/اسمع (الحرف|الدرس|الرقم)/.test(t)) return all[i];
    }
    return null;
  }
  function once() {
    /* التلميح بتاع خطوة السماع بس: أي تنقّل لخطوة تانية بيشيله.
       (كان بيفضل عالق في خطوة النطق والكتابة، وعلى ٧٦٨ كان بيتقطع من حافة الشاشة.) */
    try {
      var _sw = document.querySelector('.steps');
      var _cur = (_sw && _sw.__cur) ? _sw.__cur() : 0;
      if (_cur !== 0) {
        var _hs = document.querySelectorAll('.say-hint');
        for (var _hi = 0; _hi < _hs.length; _hi++) { if (_hs[_hi].parentNode) _hs[_hi].parentNode.removeChild(_hs[_hi]); }
        return;
      }
    } catch (eHint) {}
    var host = pick();
    if (!host) return;
    try { if (host.offsetParent === null) return; } catch (eVis) {}
    /* مرة واحدة لكل راوت — مش مربوط بنص الزرار (النص بيتغير وقت التشغيل) */
    var key = (location.hash || '');
    if (key === lastKey || key === pendingKey) return;
    pendingKey = key;
    if (!host.dataset.pulsed) {
      host.dataset.pulsed = '1';
      host.classList.add('say-pulse');
      var hint = document.createElement('div');
      hint.className = 'say-hint';
      hint.textContent = 'دوس تاني عشان تسمع';
      if (host.parentNode) host.parentNode.insertBefore(hint, host.nextSibling);
    }
    setTimeout(function () {
      lastKey = key; pendingKey = '';
      try { host.click(); } catch (e) {}
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
      try { host.dataset.autoSaid = '1'; document.body.dataset.autoSay = '1'; } catch (e) {}
    }, 400);
  }
  var orig = App.render;
  App.render = function () {
    var r = orig.apply(App, arguments);
    try { once(); } catch (e) {}
    return r;
  };
  /* كل تنقّل: hashchange + مراقبة الشاشة، لأن الراوتر بيرسم من غير App.render */
  try { window.addEventListener('hashchange', function () { setTimeout(once, 120); }); } catch (e) {}
  try {
    var mo = new MutationObserver(function () { if (pendingKey) return; setTimeout(once, 80); });
    var host0 = document.getElementById('app');
    if (host0) mo.observe(host0, { childList: true, subtree: false });
  } catch (e) {}
  try { setTimeout(once, 900); } catch (e) {}
})();

/* ==== شاشة «خلصت المستوى» ====
   آخر درس في الكتاب ما بيودّيش على idx+1 (اللي مش موجود) — بيعرض الشاشة دي.
   الزرار الأول بيروح للكتاب اللي بعده في نفس المستوى، ومعطّل لو مفيش. */
(function () {
  'use strict';
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function arNum(n) {
    try { return window.App && App.arNum ? App.arNum(n) : String(n); } catch (e) { return String(n); }
  }
  window.__levelDone = function (host, bookId, stars) {
    if (!host) host = document.querySelector('.screen') || document.body;
    var fb = null;
    try { fb = window.__findBook ? window.__findBook(bookId) : null; } catch (e) { fb = null; }
    var book = (fb && fb.book) || null;
    var title = (book && (book.title || book.name)) || 'الكتاب';
    var next = null;
    try {
      var lv = fb && fb.level;
      var all = [];
      (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (b) { all.push(b); }); });
      var i = all.findIndex(function (b) { return b.id === bookId; });
      if (i >= 0 && i + 1 < all.length) next = all[i + 1];
    } catch (e2) { next = null; }

    host.innerHTML = '';
    var card = mk('div', 'lesson-sum level-done');
    card.style.cssText = 'text-align:center;padding:18px 14px';
    var star = mk('div', 'sum-letter', '★');
    star.style.cssText = 'font-size:56px;line-height:1.1;color:#E8A33D';
    card.appendChild(star);
    var t = mk('div', 'sum-t', 'خلّصت ' + title);
    t.style.cssText = 'font-size:20px;font-weight:900;color:#3B3226;margin:6px 0 4px';
    card.appendChild(t);
    var sub = mk('div', 'sum-stars', 'المستوى كامل — نجومك: ' + arNum(stars || 0));
    sub.style.cssText = 'font-size:14px;font-weight:800;color:#8A7F6B;margin-bottom:14px';
    card.appendChild(sub);

    var b1 = mk('button', 'btn sun wide sum-go', next ? 'المستوى اللي بعده' : 'المستوى اللي بعده — لسه مش مفتوح');
    b1.type = 'button';
    b1.style.cssText = 'width:100%;margin-bottom:8px;min-height:44px;font-weight:900';
    if (next) {
      b1.onclick = function () { try { window.App.go('#/book/' + next.id); } catch (e) { location.hash = '#/book/' + next.id; } };
    } else {
      b1.disabled = true;
      b1.style.opacity = '.55';
    }
    card.appendChild(b1);

    var b2 = mk('button', 'btn ghost wide', 'ارجع للكتاب');
    b2.type = 'button';
    b2.style.cssText = 'width:100%;min-height:44px;font-weight:900';
    b2.onclick = function () { try { window.App.go('#/book/' + bookId); } catch (e) { location.hash = '#/book/' + bookId; } };
    card.appendChild(b2);

    host.appendChild(card);
    try { if (window.Celebrate && Celebrate.win) {} } catch (e3) {}
  };
})();
