/* عالم حمزة — «أرقامي ٢» (KG2): أنشطة الأعداد ١١–٢٠.
   قالب واحد لكل رقم: صفحة لكل فكرة، سطر واحد تحت كل صفحة:
   (١) الطابور — الأرقام من ١١ لـ٢٠ واقفين جنب بعض.
   (٢) السلم — بنطلع درجة درجة من ١١ لحد الرقم.
   (٣) النص — الرقم مكتوب بالكلام، ونقف هنا: مفيش تتبّع لشكل الرقم.
   الأرقام كلها عربية-هندية (قاعدة المالك ٢٩/١٢: رقم في نص عربي = ٠١٢٣).
   CURRICULUM معرّف بـconst مش على window — بنوصله بـ__findBook زي باقي ملفات الإضافة. */
(function () {
  'use strict';

  var AR = ['', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠',
            '١١', '١٢', '١٣', '١٤', '١٥', '١٦', '١٧', '١٨', '١٩', '٢٠'];
  var NAME = ['', 'وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة',
              'أَحَدَ عَشَر', 'اثْنَا عَشَر', 'ثَلَاثَةَ عَشَر', 'أَرْبَعَةَ عَشَر', 'خَمْسَةَ عَشَر', 'سِتَّةَ عَشَر',
              'سَبْعَةَ عَشَر', 'ثَمَانِيَةَ عَشَر', 'تِسْعَةَ عَشَر', 'عِشْرُون'];
  var COLOR = ['teal', 'sun', 'coral', 'blue'];

  function pad(n) { return n < 10 ? '٠' + n : String(n); }

  /* الطابور: الأرقام من ١١ لـ٢٠ سطرين، خمسة في كل سطر */
  function queue() {
    var a = [], b = [];
    for (var n = 11; n <= 20; n++) (n <= 15 ? a : b).push(AR[n]);
    return [a.join(' '), b.join(' ')];
  }

  /* السلم: كل سطر بيزوّد رقم — بتبان درجات */
  function ladder(upTo) {
    var out = [];
    for (var n = 11; n <= upTo; n++) {
      var line = [];
      for (var k = 11; k <= n; k++) line.push(AR[k]);
      out.push(line.join(' '));
    }
    return out;
  }

  function buildLesson(n) {
    var d = AR[n];
    return {
      /* id بنمط دروس الأرقام (kg2-ar-num-NN) عشان لعبة «عُدّ واضغط الرقم»
         تتركّب على الدرس، ونطاق اللعبة بياخده من رقم الـid (11–20). */
      id: 'kg2-ar-num-' + pad(n),
      kind: 'نشاط',
      num: n,
      digit: d,
      /* «رقم» مش «الرقم»: repeatTarget بيمسك /^رقم\s+\S+\s*·\s*(.+)$/
         فخطوة «اتكلم» بتطلب من الطفل يقول اسم الرقم بالكلام. */
      title: 'رقم ' + d + ' · ' + NAME[n],
      color: COLOR[n % COLOR.length],
      /* عنصر العدّ في لعبة «عُدّ واضغط» — كلمة واحدة، والشكل مرسوم في game-engine */
      thing: 'تُفَّاحَة',
      /* صفحة لكل فكرة (opt-in) — البلوكات السبعة بتتقسم على ٧ صفحات */
      splitBlocks: true,
      blocks: [
        { t: 'p', x: 'بعد العشرة بنكمّل عدّ. الرقم ده اسمه «' + NAME[n] + '».' },
        { t: 'lines', x: queue() },
        { t: 'p', x: 'ده الطابور: كل رقم واقف جنب اللي بعده، من ١١ لـ٢٠.' },
        { t: 'lines', x: ladder(n) },
        { t: 'p', x: 'وده السلم: بنطلع درجة درجة لحد ما نوصل ' + d + '.' },
        { t: 'p', x: 'بنكتبه بالكلام: «' + NAME[n] + '» — وبنقف هنا.' },
        { t: 'tip', x: n === 11 ? 'عُدّ لحد ١١ في البيت مرة كل يوم.' : 'عُدّ من ١١ لـ' + d + ' في البيت مرة كل يوم.' }
      ]
    };
  }

  function build() {
    var out = [];
    for (var n = 11; n <= 20; n++) out.push(buildLesson(n));
    return out;
  }

  function apply() {
    try {
      if (!window.__findBook) return false;
      var f = window.__findBook('arqami2');
      if (!f || !f.book) return false;
      if ((f.book.lessons || []).length) { window.__arqami2Kg2Lessons = f.book.lessons.length; return true; }
      var built = build();
      f.book.lessons = built;
      window.__arqami2Kg2Lessons = built.length;
      return true;
    } catch (e) { return false; }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.__arqami2Kg2Apply = apply;
})();
