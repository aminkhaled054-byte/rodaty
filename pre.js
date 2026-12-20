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
      find: { answer: L[0], choices: choices.length ? choices : [L[0]] },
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
    blocks: [{ t: 'p', x: 'سورة ' + nm + ' — ' + (data ? data.ayahs.length : 0) + ' آيات' }]
      .concat(lines.map(function (a) { return { t: 'verse', ref: 'سورة ' + nm, x: a }; }))
      .concat([{ t: 'tip', x: 'اسمعها من حد كبير وكرّر وراه آية آية.' }])
  };
});

/* ترتيب المنهج: أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي */
(function () {
  var ORDER = 'أابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  function rank(ls) {
    var m = /^حرف\s+(.)/.exec(ls.title || '');
    var ch = m ? m[1] : '';
    var i = ORDER.indexOf(ch);
    return i < 0 ? 999 : i;
  }
  PRE_LESSONS_LETTERS.sort(function (a, b) { return rank(a) - rank(b); });
})();
/* ===== محتوى التمهيدي المدمج من تسليم الوكلاء (مولّد — متعدّلش بإيد) =====
   المطابقة بالحرف مش بالفهرس: الموجود بيتصحّح في مكانه، والجديد بيتضاف في الآخر. */
const PRE_LET_PATCH = [
 {
  "id": "pre-let-2",
  "kind": "حرف",
  "title": "حَرْف م",
  "letter": "م",
  "color": "sun",
  "img": "assets/letters/let-meem-1200.webp",
  "game": {
   "trace": "م",
   "find": {
    "answer": "م",
    "choices": [
     "ن",
     "ب",
     "ل"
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
    "x": "المِيمُ اسْمُهُ مِيم، وَصَوْتُهُ م. نَسْمَعُهُ فِي مَوْز."
   },
   {
    "t": "words",
    "title": "المِيمُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: مَوْز",
     "فِي الوَسَطِ: نَمِر",
     "فِي الآخِرِ: قَلَم"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ مَوْز تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى المِيم فِي أَوَّلْهَا."
   }
  ]
 },
 {
  "id": "pre-let-4",
  "kind": "حرف",
  "title": "حَرْف س",
  "letter": "س",
  "color": "coral",
  "img": "assets/letters/let-seen-1200.webp",
  "game": {
   "trace": "س",
   "find": {
    "answer": "س",
    "choices": [
     "ش",
     "ص",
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
    "x": "هَذَا حَرْف السِّين — السَّمَكَة تَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "س",
     "س س س"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل سَمَكَة",
     "فِي الوَسَط أَسَد",
     "فِي الآخِر جَلَسَ"
    ]
   }
  ]
 },
 {
  "id": "pre-let-5",
  "kind": "حرف",
  "title": "حَرْف ن",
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
    "x": "النُّونُ اسْمُهُ نُون، وَصَوْتُهُ ن. نَسْمَعُهُ فِي نَجْم."
   },
   {
    "t": "words",
    "title": "النُّونُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: نَجْم",
     "فِي الوَسَطِ: بِنْت",
     "فِي الآخِرِ: حَسَن"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ نَجْم تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى النُّون فِي أَوَّلْهَا."
   }
  ]
 },
 {
  "id": "pre-let-6",
  "kind": "حرف",
  "title": "حَرْف د",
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
     "ب"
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
    "x": "هَذَا حَرْف الدَّال — الدَّجَاجَة تَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "د",
     "د د د"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل دَجَاجَة",
     "فِي الوَسَط قَدَم",
     "فِي الآخِر أَسَد"
    ]
   }
  ]
 },
 {
  "id": "pre-let-7",
  "kind": "حرف",
  "title": "حَرْف ر",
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
    "x": "هَذَا حَرْف الرَّاء — الرُّمَّان يَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "ر",
     "ر ر ر"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل رُمَّان",
     "فِي الوَسَط قِرْد",
     "فِي الآخِر بَحْر"
    ]
   }
  ]
 },
 {
  "id": "pre-let-12",
  "kind": "حرف",
  "title": "حَرْف ذ",
  "letter": "ذ",
  "color": "coral",
  "img": "assets/letters/let-thal-1200.webp",
  "game": {
   "trace": "ذ",
   "find": {
    "answer": "ذ",
    "choices": [
     "د",
     "ز",
     "ر"
    ]
   },
   "build": {
    "word": "ذِئْب",
    "img": "assets/img/word-dhal-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "هَذَا حَرْف الذَّال — الذِّئْب يَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "ذ",
     "ذ ذ ذ"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل ذِئْب",
     "فِي الوَسَط غِذَاء",
     "فِي الآخِر أُسْتَاذ"
    ]
   }
  ]
 },
 {
  "id": "pre-let-13",
  "kind": "حرف",
  "title": "حَرْف ز",
  "letter": "ز",
  "color": "teal",
  "img": "assets/letters/let-zay-1200.webp",
  "game": {
   "trace": "ز",
   "find": {
    "answer": "ز",
    "choices": [
     "ر",
     "ذ",
     "ن"
    ]
   },
   "build": {
    "word": "زَرَافَة",
    "img": "assets/img/word-zay-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "هَذَا حَرْف الزَّاي — الزَّرَافَة تَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "ز",
     "ز ز ز"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل زَرَافَة",
     "فِي الوَسَط جَزَر",
     "فِي الآخِر كَنْز"
    ]
   }
  ]
 },
 {
  "id": "pre-let-14",
  "kind": "حرف",
  "title": "حَرْف ش",
  "letter": "ش",
  "color": "sun",
  "img": "assets/letters/let-sheen-1200.webp",
  "game": {
   "trace": "ش",
   "find": {
    "answer": "ش",
    "choices": [
     "س",
     "ص",
     "ث"
    ]
   },
   "build": {
    "word": "شَمْس",
    "img": "assets/img/word-sheen-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "هَذَا حَرْف الشِّين — الشَّمْس تَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "ش",
     "ش ش ش"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل شَمْس",
     "فِي الوَسَط مُشْط",
     "فِي الآخِر رِيش"
    ]
   }
  ]
 },
 {
  "id": "pre-let-15",
  "kind": "حرف",
  "title": "حَرْف ص",
  "letter": "ص",
  "color": "purple",
  "img": "assets/letters/let-saad-1200.webp",
  "game": {
   "trace": "ص",
   "find": {
    "answer": "ص",
    "choices": [
     "س",
     "ض",
     "ط"
    ]
   },
   "build": {
    "word": "صَقْر",
    "img": "assets/img/word-saad-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "هَذَا حَرْف الصَّاد — الصَّقْر يَبْدَأ بِهِ"
   },
   {
    "t": "lines",
    "x": [
     "ص",
     "ص ص ص"
    ]
   },
   {
    "t": "words",
    "items": [
     "فِي الأَوَّل صَقْر",
     "فِي الوَسَط عُصْفُور",
     "فِي الآخِر قَمِيص"
    ]
   }
  ]
 },
 {
  "id": "pre-let-23",
  "kind": "حرف",
  "title": "حَرْف ك",
  "letter": "ك",
  "color": "coral",
  "img": "assets/letters/let-kaf-1200.webp",
  "game": {
   "trace": "ك",
   "find": {
    "answer": "ك",
    "choices": [
     "ق",
     "ل",
     "م"
    ]
   },
   "build": {
    "word": "كِتَاب",
    "img": "assets/img/word-kaf-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "الكَافُ اسْمُهُ كَاف، وَصَوْتُهُ ك. نَسْمَعُهُ فِي كِتَاب."
   },
   {
    "t": "words",
    "title": "الكَافُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: كِتَاب",
     "فِي الوَسَطِ: سُكَّر",
     "فِي الآخِرِ: دِيك"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ كِتَاب تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى الكَاف فِي أَوَّلْهَا."
   }
  ]
 },
 {
  "id": "pre-let-24",
  "kind": "حرف",
  "title": "حَرْف ل",
  "letter": "ل",
  "color": "teal",
  "img": "assets/letters/let-lam-1200.webp",
  "game": {
   "trace": "ل",
   "find": {
    "answer": "ل",
    "choices": [
     "ن",
     "ك",
     "ر"
    ]
   },
   "build": {
    "word": "لَيْمُون",
    "img": "assets/img/word-lam-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "اللَّامُ اسْمُهُ لَام، وَصَوْتُهُ ل. نَسْمَعُهُ فِي لَيْمُون."
   },
   {
    "t": "words",
    "title": "اللَّامُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: لَيْمُون",
     "فِي الوَسَطِ: قَلَم",
     "فِي الآخِرِ: جَمَل"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ لَيْمُون تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى اللَّام فِي أَوَّلْهَا."
   }
  ]
 },
 {
  "id": "pre-let-25",
  "kind": "حرف",
  "title": "حَرْف ه",
  "letter": "ه",
  "color": "green",
  "img": "assets/letters/let-haa-final-1200.webp",
  "game": {
   "trace": "ه",
   "find": {
    "answer": "ه",
    "choices": [
     "و",
     "ح",
     "م"
    ]
   },
   "build": {
    "word": "هِلَال",
    "img": "assets/img/word-haa2-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "الهَاءُ اسْمُهُ هَاء، وَصَوْتُهُ ه. نَسْمَعُهُ فِي هِلَال."
   },
   {
    "t": "words",
    "title": "الهَاءُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: هِلَال",
     "فِي الوَسَطِ: زَهْرَة",
     "فِي الآخِرِ: وَجْه"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ هِلَال تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى الهَاء فِي أَوَّلْهَا."
   }
  ]
 },
 {
  "id": "pre-let-26",
  "kind": "حرف",
  "title": "حَرْف و",
  "letter": "و",
  "color": "purple",
  "img": "assets/letters/let-waw-1200.webp",
  "game": {
   "trace": "و",
   "find": {
    "answer": "و",
    "choices": [
     "ي",
     "ر",
     "ن"
    ]
   },
   "build": {
    "word": "وَرْدَة",
    "img": "assets/img/word-waw-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "الوَاوُ اسْمُهُ وَاو، وَصَوْتُهُ و. نَسْمَعُهُ فِي وَرْدَة."
   },
   {
    "t": "words",
    "title": "الوَاوُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: وَرْدَة",
     "فِي الوَسَطِ: حَوْض",
     "فِي الآخِرِ: دَلْو"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ وَرْدَة تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى الوَاو فِي أَوَّلْهَا."
   }
  ]
 },
 {
  "id": "pre-let-27",
  "kind": "حرف",
  "title": "حَرْف ي",
  "letter": "ي",
  "color": "blue",
  "img": "assets/letters/let-yaa-1200.webp",
  "game": {
   "trace": "ي",
   "find": {
    "answer": "ي",
    "choices": [
     "و",
     "ب",
     "ن"
    ]
   },
   "build": {
    "word": "يَد",
    "img": "assets/img/word-yaa-600.webp"
   }
  },
  "blocks": [
   {
    "t": "p",
    "x": "اليَاءُ اسْمُهُ يَاء، وَصَوْتُهُ ي. نَسْمَعُهُ فِي يَد."
   },
   {
    "t": "words",
    "title": "اليَاءُ فِي أَوَّلِ الكَلِمَةِ وَوَسَطِهَا وَآخِرِهَا",
    "items": [
     "فِي الأَوَّلِ: يَد",
     "فِي الوَسَطِ: بَيْت",
     "فِي الآخِرِ: كُرْسِي"
    ]
   },
   {
    "t": "tip",
    "x": "قُولْ يَد تَلَات مَرَّات، وَكُلْ مَرَّة دُوسْ عَلَى اليَاء فِي أَوَّلْهَا."
   }
  ]
 }
];
(function () {
  PRE_LET_PATCH.forEach(function (p) {
    var cur = null;
    for (var i = 0; i < PRE_LESSONS_LETTERS.length; i++) {
      if (PRE_LESSONS_LETTERS[i] && PRE_LESSONS_LETTERS[i].letter === p.letter) { cur = PRE_LESSONS_LETTERS[i]; break; }
    }
    if (cur) { if (p.title) cur.title = p.title; if (p.blocks) cur.blocks = p.blocks; if (p.game) cur.game = p.game; return; }
    PRE_LESSONS_LETTERS.push({ id: p.id, kind: p.kind, title: p.title, letter: p.letter, emoji: p.img || p.letter, color: p.color, game: p.game, blocks: p.blocks });
  });
})();

window.PRE_LESSONS_LETTERS = PRE_LESSONS_LETTERS;
window.PRE_LESSONS_NUMS = PRE_LESSONS_NUMS;
window.PRE_LESSONS_COLORS = PRE_LESSONS_COLORS;
window.PRE_LESSONS_SKILLS = PRE_LESSONS_SKILLS;
window.PRE_LESSONS_SURAHS = PRE_LESSONS_SURAHS;
