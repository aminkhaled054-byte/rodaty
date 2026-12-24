/* ---------- دروس القرآن: الكتابين كانوا معرّفين بس مفيش فيهم ولا درس ----------
   بنبني الدروس من قائمة السور المعلنة في curriculum.js نفسها، والاسم ورقم السورة
   وعدد الآيات من window.SURAHS — مفيش نص مكتوب بإيد هنا. */
(function () {
  var ADD = { 'kg1-quran': ['الزلزلة'] };   /* الزلزلة في امتحان الترم الأول، فلازم تتدرّس في KG1 */
  function pad(n) { return ('0' + n).slice(-2); }
  function build(bk, lvId) {
    var all = window.SURAHS || {};
    var names = (bk.surahs || []).slice();
    (ADD[bk.id] || []).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
    var lessons = [];
    names.forEach(function (name, i) {
      var info = all[name];
      if (!info) return;
      var nAyah = (info.ayahs || []).length;
      lessons.push({
        id: lvId + '-quran-' + pad(i + 1),
        kind: 'سورة',
        title: 'سورة ' + name,
        surah_number: info.n,
        surah_name: name,
        ayah_count: nAyah,
        emoji: '📖',
        color: 'teal',
        blocks: (function () {
          var arN = function (k) { return String(k).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
          var ap = null;
          try { ap = (window.PRE_SURAH_TEXT || []).filter(function (x) { return x.name === name; })[0] || null; } catch (e0) {}
          var list = ap ? ap.ayahs : ((info.ayahs) || []);
          var bl = [{ t: 'p', x: 'سورة ' + name + ' — ' + (window.ayahWord ? ayahWord(list.length) : list.length + ' آيات') + '. اسمع الآية وكرّر ورا الشيخ.' }];
          /* v1034: كروت الآيات جوّه الدرس — الطفل يشوف السورة مش بس يسمعها */
          if (!(ap && ap.basmalaIsAyah1) && name !== 'الفاتحة' && window.PRE_SURAH_BASMALA) bl.push({ t: 'basmala', x: window.PRE_SURAH_BASMALA });
          if (list.length) {
            var verses = list.map(function (a, k) { return a + '\uFD3F' + arN(k + 1) + '\uFD3E'; }).join('\n');
            bl.push({ t: 'verse', ref: 'سورة ' + name, noRef: true, x: verses });
          }
          bl.push({ t: 'tip', x: 'ابدأ من أول آية، وكل مرة تسمع آية كرّرها بصوت عالي قبل اللي بعدها.' });
          return bl;
        })(),
        games: [{ key: 'memWords' }, { key: 'pairs' }]
      });
    });
    return lessons;
  }
  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var made = {};
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id !== 'kg1-quran' && bk.id !== 'kg2-quran') return;
          if ((bk.lessons || []).length) return;      /* لو فيه دروس خلاص منلمسهمش */
          bk.lessons = build(bk, lv.id);
          made[bk.id] = bk.lessons.length;
        });
      });
    });
    try { window.__quranBuilt = made; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
