/* عالم حمزة — تمهيدي (٣–٤ سنين): حروف، أرقام ١–١٠، ألوان وأشكال، مهارات يد، سور قصار
   محتوى بنيناه بنفسنا، مناسب لسن ٣–٤: جملة واحدة قصيرة + نشاط بسيط لكل درس. */

const PRE_LETTERS = [
  ['أ', 'أَلِف زي الأَلِف في «أَسَد»', '🦁'],
  ['ب', 'بَاء زي «بَطَّة»', '🦆'],
  ['م', 'مِيم زي «مَوْز»', '🍌'],
  ['ت', 'تَاء زي «تُفَّاح»', '🍎'],
  ['س', 'سِين زي «سَمَكَة»', '🐟'],
  ['ن', 'نُون زي «نَجْم»', '⭐'],
  ['د', 'دَال زي «دَجَاجَة»', '🐔'],
  ['ر', 'رَاء زي «رُمَّان»', "<svg viewBox='0 0 64 64' width='40' height='40' aria-hidden='true' style='vertical-align:middle'><circle cx='32' cy='37' r='20' fill='#D8362A'/><circle cx='32' cy='37' r='20' fill='none' stroke='#A8241B' stroke-width='3'/><path d='M26 15h12l-3 8h-6z' fill='#5E8C31'/><path d='M32 15c2-5 7-6 9-4-2 4-5 5-9 4z' fill='#6FA93C'/><g fill='#FFD9D3'><circle cx='25' cy='32' r='2.6'/><circle cx='33' cy='29' r='2.6'/><circle cx='40' cy='34' r='2.6'/><circle cx='29' cy='41' r='2.6'/><circle cx='37' cy='44' r='2.6'/><circle cx='23' cy='45' r='2.6'/></g></svg>"]
];

/* كلمة الدرس من الوصف: «أَلِف زي الأَلِف في «أَسَد»» → أَسَد */
function preWordOf(desc) {
  var m = /«([^»]+)»\s*$/.exec(String(desc || '')) || /«([^»]+)»/.exec(String(desc || ''));
  return m ? m[1] : '';
}

const PRE_LESSONS_LETTERS = PRE_LETTERS.map(function (L, i) {
  /* لعبة لكل حرف من بياناته هو — نفس شكل لعبة كيجي١ (اسمع واختار + تتبع) */
  var prev = PRE_LETTERS.slice(0, i).map(function (x) { return x[0]; });
  var choices = prev.filter(function (c) { return c !== L[0]; }).slice(-3);
  var w = preWordOf(L[1]);
  return {
    id: 'pre-let-' + i, kind: 'حرف', title: 'حرف ' + L[0], emoji: L[2], letter: L[0],
    color: ['coral', 'teal', 'sun', 'purple'][i % 4],
    game: {
      trace: L[0],
      find: { answer: L[0], choices: (function () {
        /* لو مفيش حروف قبله (أول درس) الاختيارات كانت بتطلع [الإجابة] = دوسة واحدة
           ومفيش لعبة. بنكمّل من باقي الحروف اللي مش هي الإجابة. */
        var c = choices.filter(function (x) { return x !== L[0]; });
        for (var k = 0; k < PRE_LETTERS.length && c.length < 3; k++) {
          var ch2 = PRE_LETTERS[k][0];
          if (ch2 !== L[0] && c.indexOf(ch2) < 0) c.push(ch2);
        }
        return c.slice(0, 3);
      })() },
      build: { word: w, emoji: L[2] }
    },
    blocks: [
      { t: 'p', x: 'ده حرف ' + L[0] + ' — ' + L[1] },
      { t: 'lines', x: [L[0], L[0] + ' ' + L[0] + ' ' + L[0]] },
      { t: 'tip', x: 'دوس على الحرف بإصبعك في الهوا وانت بتقوله.' }
    ]
  };
});

function preAr(n){ return String(n).replace(/[0-9]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

const PRE_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  /* الجمع الصح بعد العدد: ٣–١٠ جمع، وفوق العشرة مفرد */
  function preThing(n) {
    if (n === 1) return 'لعبة واحدة';
    if (n === 2) return 'لعبتين';
    if (n >= 3 && n <= 10) return 'ألعاب';
    return 'لعبة';
  }
  const PRE_NUM_WORDS = ['وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'];

const PRE_LESSONS_NUMS = PRE_NUMS.map(function (n, i) {
  return {
    id: 'pre-num-' + n, kind: 'رقم', title: 'رقم ' + preAr(n) + ' · ' + PRE_NUM_WORDS[i],
    emoji: '🔢', color: ['sun', 'blue', 'teal', 'coral'][i % 4],
    blocks: [
      { t: 'p', x: 'الرقم ' + preAr(n) + ' اسمه ' + PRE_NUM_WORDS[i] },
      { t: 'words', title: 'عُدّ معايا', items: [new Array(n + 1).join('• ')] },
      { t: 'tip', x: 'عُدّ ' + preAr(n) + ' ' + preThing(n) + ' قدامك وقول ' + PRE_NUM_WORDS[i] + '.' }
    ]
  };
});

const PRE_COLORS = [['أَحْمَر', '🍎', 'coral'], ['أَزْرَق', '💧', 'blue'], ['أَصْفَر', '🌻', 'sun'],
  ['أَخْضَر', '🌳', 'green'], ['أَبْيَض', '🤍', 'teal'], ['أَسْوَد', '🖤', 'purple']];
const PRE_SHAPES = [['دَايْرَة', '⭕'], ['مُرَبَّع', '🟥'], ['مُثَلَّث', '🔺'], ['نَجْمَة', '⭐']];

const PRE_LESSONS_COLORS = PRE_COLORS.map(function (c, i) {
  return {
    id: 'pre-col-' + i, kind: 'لون', title: 'لون ' + c[0], emoji: c[1], color: c[2],
    blocks: [
      { t: 'p', x: 'اللون ' + c[0] + ' زي ' + c[1] },
      { t: 'tip', x: 'دوّر في الأوضة على حاجة لونها ' + c[0] + '.' }
    ]
  };
}).concat(PRE_SHAPES.map(function (s, i) {
  return {
    id: 'pre-shp-' + i, kind: 'شكل', title: 'شكل ' + s[0], emoji: s[1],
    color: ['teal', 'coral', 'sun', 'purple'][i % 4],
    blocks: [
      { t: 'p', x: 'ده شكل ' + s[0] },
      { t: 'tip', x: 'ارسم ' + s[0] + ' بإصبعك في الهوا.' }
    ]
  };
}));

const PRE_SKILLS = [
  ['إمساك القلم', '✏️', 'امسك القلم بتلات صوابع وقعد عدل.'],
  ['الخط المستقيم', '📏', 'ارسم خط من فوق لتحت.'],
  ['الخط المايل', '↗️', 'ارسم خط مايل زي الشرايط.'],
  ['الدواير', '⭕', 'لف إيدك في الهوا وعمل دايرة.'],
  ['القص بالمقص', '✂️', 'قص على الخط — خلي مامّا جنبك.'],
  ['اللزق والتلوين', '🖍️', 'لوّن جوه الخط ومتطلعش برة.']
];
const PRE_LESSONS_SKILLS = PRE_SKILLS.map(function (s, i) {
  return {
    id: 'pre-skl-' + i, kind: 'مهارة يد', title: s[0], emoji: s[1],
    color: ['sun', 'teal', 'coral', 'purple', 'green', 'blue'][i % 6],
    blocks: [{ t: 'p', x: s[2] }, { t: 'tip', x: 'اعملها مع حد كبير في البيت.' }]
  };
});

/* سور قصار — النص بيتجاب من SURAHS (نفس المصدر المصحفي)، والدرس بيوريك السورة */
/* الكوثر والعصر اتنقلوا لـKG1 — التمهيدي سماع وترديد لسور قصار، مش أرقام وترتيب مصحف */
const PRE_SURAH_NAMES = ['الفاتحة', 'الإخلاص', 'الفلق', 'الناس'];
const PRE_LESSONS_SURAHS = PRE_SURAH_NAMES.map(function (nm, i) {
  var data = (window.SURAHS || {})[nm];
  var lines = data ? data.ayahs : ['(النص مش محمّل)'];
  return {
    id: 'pre-sur-' + i, kind: 'سورة', title: 'سورة ' + nm, emoji: '📖',
    color: ['teal', 'green', 'teal', 'green', 'teal', 'green'][i % 2],
    blocks: [{ t: 'p', x: 'سورة ' + nm + ' — ' + preAr(data ? data.ayahs.length : 0) + ' آيات' }]
      .concat(lines.map(function (a) { return { t: 'verse', ref: 'سورة ' + nm, x: a }; }))
      .concat([{ t: 'tip', x: 'اسمعها من حد كبير وكرّر وراه آية آية.' }])
  };
});

/* ترتيب المنهج: أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي */
(function () {
  var ORDER = 'أابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  function rank(ls) {
    /* الحرف من حقل letter — قبل كده كان بيتقرا أول حرف من العنوان («حرف الباء»
       بيدي «ا»)، فكل الدروس رتبتها واحدة والألف راحت آخر القايمة. */
    var ch = ls.letter || '';
    if (!ch) { var m = /^حرف\s+(.)/.exec(ls.title || ''); ch = m ? m[1] : ''; }
    var i = ORDER.indexOf(ch);
    return i < 0 ? 999 : i;
  }
  PRE_LESSONS_LETTERS.sort(function (a, b) { return rank(a) - rank(b); });
})();
/* ===== محتوى التمهيدي المدمج (مولّد) — الحروف الثمانية أ ب ت د ر س م ن بس =====
   قرار المالك: التمهيدي ٨ حروف. الـ٢٠ حرف بتوع KG1 متخزنين في content/kg1-letters-holding
   كأصول غير مفعّلة — مش مدموجين هنا. */
const PRE_LET_PATCH = [
 {
  "id": "pre-let-0",
  "kind": "حرف",
  "title": "حَرْف أَلِف",
  "letter": "أ",
  "color": "coral",
  "img": "assets/letters/let-alef-1200.webp",
  "game": {
   "trace": "أ",
   "find": {
    "answer": "أ",
    "choices": [
     "ب",
     "ت",
     "م"
    ]
   },
   "build": {
    "word": "أَسَد",
    "img": "assets/img/word-alef-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «أَلِف». اِسْمُه أَلِف، وصَوْتُه أَ. بِنْسَمْعُه فِي أَوَّل «أَسَد»."
   },
   {
    "t": "lines",
    "x": [
     "أ",
     "أ أ أ",
     "أَلِف"
    ]
   },
   {
    "t": "words",
    "title": "أَلِف فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: أَسَد",
     "فِي الوَسَط: فَأْر",
     "فِي الآخِر: قَرَأَ"
    ]
   }
  ]
 },
 {
  "id": "pre-let-1",
  "kind": "حرف",
  "title": "حَرْف بَاء",
  "letter": "ب",
  "color": "teal",
  "img": "assets/letters/let-baa-1200.webp",
  "game": {
   "trace": "ب",
   "find": {
    "answer": "ب",
    "choices": [
     "ت",
     "ن",
     "م"
    ]
   },
   "build": {
    "word": "بَطَّة",
    "img": "assets/img/word-baa-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «بَاء». اِسْمُه بَاء، وصَوْتُه بَ. بِنْسَمْعُه فِي أَوَّل «بَطَّة»."
   },
   {
    "t": "lines",
    "x": [
     "ب",
     "ب ب ب",
     "بَاء"
    ]
   },
   {
    "t": "words",
    "title": "بَاء فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: بَطَّة",
     "فِي الوَسَط: خُبْز",
     "فِي الآخِر: كِتَاب"
    ]
   }
  ]
 },
 {
  "id": "pre-let-2",
  "kind": "حرف",
  "title": "حَرْف مِيم",
  "letter": "م",
  "color": "sun",
  "img": "assets/letters/let-meem-1200.webp",
  "game": {
   "trace": "م",
   "find": {
    "answer": "م",
    "choices": [
     "ب",
     "ت",
     "س"
    ]
   },
   "build": {
    "word": "مَوْز",
    "img": "assets/img/word-meem-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «مِيم». اِسْمُه مِيم، وصَوْتُه مَ. بِنْسَمْعُه فِي أَوَّل «مَوْز»."
   },
   {
    "t": "lines",
    "x": [
     "م",
     "م م م",
     "مِيم"
    ]
   },
   {
    "t": "words",
    "title": "مِيم فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: مَوْز",
     "فِي الوَسَط: نَمْلَة",
     "فِي الآخِر: قَلَم"
    ]
   }
  ]
 },
 {
  "id": "pre-let-3",
  "kind": "حرف",
  "title": "حَرْف تَاء",
  "letter": "ت",
  "color": "purple",
  "img": "assets/letters/let-taa-1200.webp",
  "game": {
   "trace": "ت",
   "find": {
    "answer": "ت",
    "choices": [
     "ب",
     "ث",
     "ن"
    ]
   },
   "build": {
    "word": "تُفَّاح",
    "img": "assets/img/word-taa-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «تَاء». اِسْمُه تَاء، وصَوْتُه تَ. بِنْسَمْعُه فِي أَوَّل «تُفَّاح»."
   },
   {
    "t": "lines",
    "x": [
     "ت",
     "ت ت ت",
     "تَاء"
    ]
   },
   {
    "t": "words",
    "title": "تَاء فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: تُفَّاح",
     "فِي الوَسَط: فُسْتَان",
     "فِي الآخِر: بِنْت"
    ]
   }
  ]
 },
 {
  "id": "pre-let-4",
  "kind": "حرف",
  "title": "حَرْف سِين",
  "letter": "س",
  "color": "coral",
  "img": "assets/letters/let-seen-1200.webp",
  "game": {
   "trace": "س",
   "find": {
    "answer": "س",
    "choices": [
     "ص",
     "ش",
     "ن"
    ]
   },
   "build": {
    "word": "سَمَكَة",
    "img": "assets/img/word-seen-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «سِين». اِسْمُه سِين، وصَوْتُه سَ. بِنْسَمْعُه فِي أَوَّل «سَمَكَة»."
   },
   {
    "t": "lines",
    "x": [
     "س",
     "س س س",
     "سِين"
    ]
   },
   {
    "t": "words",
    "title": "سِين فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: سَمَكَة",
     "فِي الوَسَط: مِسْطَرَة",
     "فِي الآخِر: جَرَس"
    ]
   }
  ]
 },
 {
  "id": "pre-let-5",
  "kind": "حرف",
  "title": "حَرْف نُون",
  "letter": "ن",
  "color": "teal",
  "img": "assets/letters/let-noon-1200.webp",
  "game": {
   "trace": "ن",
   "find": {
    "answer": "ن",
    "choices": [
     "ب",
     "ت",
     "م"
    ]
   },
   "build": {
    "word": "نَجْم",
    "img": "assets/img/word-noon-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «نُون». اِسْمُه نُون، وصَوْتُه نَ. بِنْسَمْعُه فِي أَوَّل «نَجْم»."
   },
   {
    "t": "lines",
    "x": [
     "ن",
     "ن ن ن",
     "نُون"
    ]
   },
   {
    "t": "words",
    "title": "نُون فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: نَجْم",
     "فِي الوَسَط: مِنْقَار",
     "فِي الآخِر: لَبَن"
    ]
   }
  ]
 },
 {
  "id": "pre-let-6",
  "kind": "حرف",
  "title": "حَرْف دَال",
  "letter": "د",
  "color": "sun",
  "img": "assets/letters/let-dal-1200.webp",
  "game": {
   "trace": "د",
   "find": {
    "answer": "د",
    "choices": [
     "ذ",
     "ر",
     "ض"
    ]
   },
   "build": {
    "word": "دَجَاجَة",
    "img": "assets/img/word-dal-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «دَال». اِسْمُه دَال، وصَوْتُه دَ. بِنْسَمْعُه فِي أَوَّل «دَجَاجَة»."
   },
   {
    "t": "lines",
    "x": [
     "د",
     "د د د",
     "دَال"
    ]
   },
   {
    "t": "words",
    "title": "دَال فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: دَجَاجَة",
     "فِي الوَسَط: مِدْرَسَة",
     "فِي الآخِر: يَد"
    ]
   }
  ]
 },
 {
  "id": "pre-let-7",
  "kind": "حرف",
  "title": "حَرْف رَاء",
  "letter": "ر",
  "color": "purple",
  "img": "assets/letters/let-raa-1200.webp",
  "game": {
   "trace": "ر",
   "find": {
    "answer": "ر",
    "choices": [
     "ز",
     "د",
     "و"
    ]
   },
   "build": {
    "word": "رُمَّان",
    "img": "assets/img/word-raa-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "دَه حَرْف «رَاء». اِسْمُه رَاء، وصَوْتُه رَ. بِنْسَمْعُه فِي أَوَّل «رُمَّان»."
   },
   {
    "t": "lines",
    "x": [
     "ر",
     "ر ر ر",
     "رَاء"
    ]
   },
   {
    "t": "words",
    "title": "رَاء فِي أَوَّل الكِلْمَة وَوَسَطْهَا وَآخِرْهَا",
    "items": [
     "فِي الأَوَّل: رُمَّان",
     "فِي الوَسَط: قِرْد",
     "فِي الآخِر: بَحْر"
    ]
   }
  ]
 }
];
(function () {
  PRE_LET_PATCH.forEach(function (p) {
    for (var i = 0; i < PRE_LESSONS_LETTERS.length; i++) {
      var cur = PRE_LESSONS_LETTERS[i];
      if (cur && cur.letter === p.letter) { if (p.title) cur.title = p.title; if (p.blocks) cur.blocks = p.blocks; if (p.game) cur.game = p.game; return; }
    }
  });
})();

window.PRE_LESSONS_LETTERS = PRE_LESSONS_LETTERS;
window.PRE_LESSONS_NUMS = PRE_LESSONS_NUMS;
window.PRE_LESSONS_COLORS = PRE_LESSONS_COLORS;
window.PRE_LESSONS_SKILLS = PRE_LESSONS_SKILLS;
window.PRE_LESSONS_SURAHS = PRE_LESSONS_SURAHS;
