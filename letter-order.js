/* عالم حمزة — v971: ترتيب الحروف الأبجدي الموحّد في التلات مستويات + migration مفاتيح النجوم.
   الترتيب القديم مجمّد هنا في الكود (OLD_ORDER_V1) — ممنوع يتقرأ من المصفوفة اللي بتتغيّر. */
(function () {
  'use strict';

  /* الأبجدية المطلوبة — ٢٨ حرف */
  var ALPHA = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي';

  /* ترتيب ما قبل v971 (اتجمّد من النسخة v970 قبل التغيير) */
  var OLD_ORDER_V1 = {
    'pre-letters': ['أ', 'ب', 'ت', 'د', 'ر', 'س', 'م', 'ن'],
    'kg1-ar-letters': ['أ', 'ب', 'ت', 'ج', 'ح', 'خ', 'د', 'س', 'ل', 'م', 'ن', 'ث', 'ذ', 'ر', 'ز', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ه', 'و', 'ي', 'ا', 'ء', 'ؤ', 'ئ', 'آ'],
    'kg2-ar-letters': ['أ', 'ب', 'ت', 'ج', 'ح', 'خ', 'د', 'س', 'ل', 'م', 'ن', 'ث', 'ذ', 'ر', 'ز', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ه', 'و', 'ي', 'ا', 'ء', 'ؤ', 'ئ', 'آ']
  };
  window.OLD_ORDER_V1 = OLD_ORDER_V1;

  function rank(ch) {
    var c = String(ch == null ? '' : ch).trim().charAt(0);
    var i = ALPHA.indexOf(c);
    return i < 0 ? 999 : i;                 /* مش من الـ٢٨ (همزات/ألف المد) ⇒ آخر الترتيب */
  }

  function bookById(id) {
    var list = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
    for (var a = 0; a < list.length; a++) {
      var su = (list[a] && list[a].subjects) || [];
      for (var b = 0; b < su.length; b++) {
        var bk = (su[b] && su[b].books) || [];
        for (var c = 0; c < bk.length; c++) if (bk[c] && bk[c].id === id) return bk[c];
      }
    }
    return null;
  }

  function sortBook(b) {
    if (!b || !b.lessons || !b.lessons.length) return 0;
    if (!OLD_ORDER_V1[b.id]) return 0;              /* كتب مش حروف — متتلمسش */
    var arr = b.lessons, i;
    for (i = 0; i < arr.length; i++) arr[i].__v971 = i;
    arr.sort(function (x, y) {
      var d = rank(x && x.letter) - rank(y && y.letter);
      return d !== 0 ? d : (x.__v971 - y.__v971);   /* مستقر: اللي مش في الأبجدية يحافظ على ترتيبه */
    });
    for (i = 0; i < arr.length; i++) { arr[i].order = i + 1; delete arr[i].__v971; }
    return arr.length;
  }

  var sorted = {};
  Object.keys(OLD_ORDER_V1).forEach(function (id) {
    var n = sortBook(bookById(id));
    if (n) sorted[id] = n;
  });
  window.__letterOrder = sorted;

  /* ---------- migration مفاتيح النجوم (مرة واحدة) ---------- */
  function migrateStars() {
    var moved = 0, unmapped = 0, left = 0;
    try {
      if (localStorage.getItem('rodaty.order.v2') === '1') {
        /* التطبيق بيعمل reload مرة واحدة بعد التحديث — التقرير بيتقرا من التخزين */
        try { window.__orderV2 = JSON.parse(localStorage.getItem('rodaty.order.v2.report') || 'null'); } catch (e0) {}
        return window.__orderV2 || { moved: 0, unmapped: 0, skipped: true };
      }
      var keys = [], i;
      for (i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
      keys.forEach(function (k) {
        if (!k || k.indexOf('rodaty_lstar_') !== 0) return;
        var m = /__dars:([a-z0-9\-]+):(\d+)$/.exec(k);
        if (!m) return;
        var book = m[1], idx = +m[2];
        var old = OLD_ORDER_V1[book];
        if (!old) return;                       /* كتاب مش حروف — بره نطاق الـmigration */
        var ch = old[idx];
        if (!ch) { unmapped++; left++; return; } /* مفيش مقابل حرف: المفتاح يفضل زي ما هو */
        var b = bookById(book);
        if (!b || !b.lessons) { unmapped++; left++; return; }
        var nIdx = -1, j;
        for (j = 0; j < b.lessons.length; j++) {
          if (String(b.lessons[j].letter || '').trim().charAt(0) === String(ch).charAt(0)) { nIdx = j; break; }
        }
        if (nIdx < 0) { unmapped++; left++; return; }
        if (nIdx === idx) return;
        var nk = k.replace(/:(\d+)$/, ':' + nIdx);
        try {
          if (!localStorage.getItem(nk)) localStorage.setItem(nk, localStorage.getItem(k) || '1');
          localStorage.removeItem(k);
          moved++;
        } catch (e) { unmapped++; left++; }
      });
      localStorage.setItem('rodaty.order.v2', '1');
    } catch (e) { }
    var rep = { moved: moved, unmapped: unmapped, leftAsIs: left };
    window.__orderV2 = rep;
    try { localStorage.setItem('rodaty.order.v2.report', JSON.stringify(rep)); } catch (eR) {}
    try { console.log('[order-v2] moved=' + moved + ' unmapped=' + unmapped); } catch (e2) {}
    return rep;
  }
  window.migrateStarKeysV2 = migrateStars;
  migrateStars();
})();
