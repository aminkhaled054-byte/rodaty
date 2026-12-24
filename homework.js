/* ---------- واجب النهاردة: لينك + شاشة أهل + شاشة مدير (موديل الاختيار) ----------
   مفيش سيرفر ومفيش تسجيل دخول: الواجب كله متشفّر في اللينك نفسه. */

/* أسماء القاعات من مصدر واحد (data.js) — مفيش نسخة تانية مكتوبة بالإيد هنا */
function SEED_ROOMS() {
  try {
    if (typeof SEED_ROOM_NAMES !== 'undefined' && SEED_ROOM_NAMES && SEED_ROOM_NAMES.length) return SEED_ROOM_NAMES.slice();
  } catch (eSR) {}
  return ['تمهيدي أ', 'تمهيدي ب', 'KG1 أ', 'KG1 ب', 'KG2 أ'];
}
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  function ar(n) { return (App.arNum ? App.arNum(n) : String(n)); }
  /* .screen عليها transform (أنيميشن) فـ position:fixed بيتحسب بالنسبة لها مش للشاشة.
     نقيس مكان التاب بار ونظبط bottom بالفرق، زي ما شاشة الدرس بتعمل. */
  function pinAboveTabs(btn, tries) {
    if (tries == null) tries = 6;
    try {
      var tabs = document.querySelector('#mgr-tabs') || document.querySelector('#tabs');
      if (!btn || !tabs) return;
      var host = btn.parentNode;
      var want = tabs.getBoundingClientRect().top - 14 - btn.getBoundingClientRect().height;
      btn.style.position = 'absolute';
      btn.style.left = '12px';
      btn.style.right = '12px';
      btn.style.bottom = 'auto';
      var top = Math.round(want - host.getBoundingClientRect().top);
      btn.style.top = top + 'px';
      var now = btn.getBoundingClientRect().top;
      if (tries > 0 && Math.abs(now - want) > 1) requestAnimationFrame(function () { pinAboveTabs(btn, tries - 1); });
    } catch (e) {}
  }
  window.HWpin = pinAboveTabs;

  /* ---------- شلّ المدير: تاب بار بتاعها، مش تاب بار الأهل ---------- */
  var MGR_TABS = [
    { k: 'hw', t: 'الواجب', i: 'clip', h: '#/homework' },
    { k: 'cls', t: 'القاعات', i: 'school', h: '' },
    { k: 'ex', t: 'الامتحانات', i: 'chart', h: '#/revision' },
    { k: 'set', t: 'الإعدادات', i: 'gear', h: '' }
  ];
  function mgrChrome(active) {
    if (!document.getElementById('mgr-css')) {
      var st = document.createElement('style'); st.id = 'mgr-css';
      st.textContent = [
        'body.mgr-mode #tabs{display:none!important}',
        '.mgr-tabs{position:fixed;left:0;right:0;bottom:0;height:66px;background:#FFFDF8;border-top:1.5px solid #EFE6D6;display:flex;z-index:40;padding-bottom:env(safe-area-inset-bottom)}',
        '.mgr-tab{flex:1;border:0;background:none;font-family:inherit;font-size:11px;color:#8A7F6B;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px}',
        '.mgr-tab b{font-size:18px;font-weight:400;line-height:1}',
        '.mgr-tab.on{color:#0F766E}',
        '.mgr-tab.on b{filter:saturate(1.2)}',
        '.mgr-tab.off{opacity:.45}'
      ].join('\n');
      document.head.appendChild(st);
    }
    document.body.classList.add('mgr-mode');
    var old = document.getElementById('mgr-tabs');
    if (old) old.remove();
    var bar = el('div', 'mgr-tabs'); bar.id = 'mgr-tabs';
    MGR_TABS.forEach(function (t) {
      var b = el('button', 'mgr-tab' + (t.k === active ? ' on' : '') + (t.h ? '' : ' off'));
      b.type = 'button';
      b.innerHTML = '<b>' + (window.SVGI ? SVGI(t.i, 20) : '') + '</b>' + t.t;
      b.onclick = function () {
        if (!t.h) { if (App.toast) App.toast('الشاشة دي لسه مش جاهزة'); return; }
        /* ممنوع الخروج من تطبيق الطفل للوحة المديرة */
        if (t.h.indexOf('manager.html') === 0) { if (App.toast) App.toast('الشاشة دي في لوحة المديرة'); return; }
        App.go(t.h);
      };
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
    if (!window.__mgrHook) {
      window.__mgrHook = 1;
      window.addEventListener('hashchange', function () {
        var h = location.hash || '';
        if (h.indexOf('#/homework') < 0) {
          document.body.classList.remove('mgr-mode');
          var b2 = document.getElementById('mgr-tabs');
          if (b2) b2.remove();
        }
      });
    }
  }
  window.HWmgrChrome = mgrChrome;
  var ISO = '\u2066', ISOE = '\u2069';
  /* أي كتلة فيها أرقام أو عمليات حساب: نعزلها LTR عشان ما تتقلبش جوه سطر عربي */
  function iso(s) {
    s = String(s == null ? '' : s);
    return s.replace(/[\d\u0660-\u0669](?:[\d\u0660-\u0669+\-\u2212\u00d7\u00f7=.,:%\s]*[\d\u0660-\u0669])?/g,
      function (m) { return ISO + m + ISOE; });
  }
  var DAYS = ['الأحد', 'الاتنين', 'التلاتا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function arDate(isoStr) {
    var d = new Date(isoStr + 'T00:00:00');
    if (isNaN(d)) return '';
    return DAYS[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + MONTHS[d.getMonth()];
  }
  function todayISO() {
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  /* ---------- المواد: كل صف في شاشة المدير بياخد مواد محددة، مش المكتبة كلها ---------- */
  var ROWS = [
    { id: 'ar', name: 'لغة عربية', icon: 'book', color: 'coral', subjects: ['ar-letters'] },
    { id: 'ma', name: 'حساب', icon: 'calc', color: 'sun', subjects: ['ar-numbers'] },
    { id: 'en', name: 'إنجليزي', icon: 'letters', color: 'teal', subjects: ['en-letters', 'en-numbers'] },
    { id: 're', name: 'دين', icon: 'faith', color: 'green', subjects: ['manners'] },
    { id: 'qu', name: 'قرآن', icon: 'book', color: 'green', subjects: ['quran'] }
  ];
  function rowIcon(row, size) { return (window.SVGI && row && row.icon) ? SVGI(row.icon, size || 20) : ''; }
  function rowById(id) { for (var i = 0; i < ROWS.length; i++) if (ROWS[i].id === id) return ROWS[i]; return null; }
  var LEVELS = [{ id: 'kg1', name: 'KG1' }, { id: 'kg2', name: 'KG2' }, { id: 'pre', name: 'تمهيدي' }];

  function cur() {
    if (typeof CURRICULUM !== 'undefined') return CURRICULUM;
    return window.CURRICULUM || [];
  }
  /* دروس مادة معينة: [{book, idx, title, bookName, level, subject}] */
  function library(rowId) {
    var row = rowById(rowId), out = [];
    if (!row) return out;
    cur().forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        if (row.subjects.indexOf(su.id) < 0) return;
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls, i) {
            if (!ls || !ls.title) return;
            out.push({ book: bk.id, idx: i, title: ls.title, bookName: bk.name, level: lv.id, levelName: lv.short || lv.name, subject: su.name, emoji: ls.emoji || bk.emoji || '📘' });
          });
        });
      });
    });
    return out;
  }
  function findLesson(bookId, idx) {
    var f = null;
    cur().forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === bookId) f = { book: bk, level: lv };
        });
      });
      (lv.extras || []).forEach(function (bk) { if (bk.id === bookId) f = { book: bk, level: lv }; });
    });
    if (!f) return null;
    var ls = (f.book.lessons || [])[+idx];
    if (!ls) return null;
    return { title: ls.title, bookName: f.book.name, levelName: f.level.short || f.level.name };
  }

  /* ---------- التشفير: JSON → base64url (UTF-8) ---------- */
  function b64e(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encode(hw) { return b64e(JSON.stringify(hw)); }
  function decode(p) {
    try {
      var o = JSON.parse(b64d(p));
      if (o && o.i) return o;
      if (o && o.items && o.items.length) {
        var MAP = { ar:'ar', ma:'ma', en:'en', re:'re', qu:'qu', arabic:'ar', math:'ma', english:'en', deen:'re', quran:'qu' };
        return {
          c: o.class_name || o.className || o.c || '',
          d: o.date || o.d || '',
          i: o.items.map(function (it) {
            var sub = String(it.subject || it.sub || it.s || '').toLowerCase();
            return { s: MAP[sub] || sub || 'ar', n: it.body || it.note || it.n || '', t: it.title || it.t || '' };
          })
        };
      }
    } catch (e) {}
    return null;
  }
  function baseUrl() {
    var u = location.href.split('#')[0];
    return u;
  }
  function linkFor(hw) { return baseUrl() + '#/hw/' + encode(hw); }
  function waText(hw) {
    var lines = ['واجب النهاردة — القاعة ' + hw.c + ' · ' + arDate(hw.d), ''];
    hw.i.forEach(function (it) {
      var row = rowById(it.s), nm = row ? row.name : '';
      var ls = it.b ? findLesson(it.b, it.x) : null;
      lines.push('• ' + nm + ': ' + (ls ? ls.title : 'مفيش درس') + (it.n ? ' — ' + it.n : ''));
    });
    lines.push('', 'اللينك: ' + linkFor(hw));
    return lines.join('\n');
  }

  /* ---------- إعدادات: أسماء الفصول وأعدادها (قابلة للتعديل) ---------- */
  var SK = 'rodaty.hw.settings', LK = 'rodaty.hw.last';
  function settings() {
    var d = { classes: SEED_ROOMS(), counts: {}, name: 'حضانة' };
    try { var s = JSON.parse(localStorage.getItem(SK) || 'null'); if (s && s.classes) return s; } catch (e) {}
    return d;
  }
  function saveSettings(s) { try { localStorage.setItem(SK, JSON.stringify(s)); } catch (e) {} }
  function cacheLast(hw) { try { localStorage.setItem(LK, JSON.stringify(hw)); } catch (e) {} }
  function lastHw() { try { var o = JSON.parse(localStorage.getItem(LK) || 'null'); if (o && o.i) return o; } catch (e) {} return null; }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('hw-css')) return;
    var st = document.createElement('style');
    st.id = 'hw-css';
    st.textContent = [
      '.hw-screen{padding:8px 12px 10px;position:relative}',
      '.hw-top{background:linear-gradient(135deg,#0F766E,#14B8A6);color:#fff;border-radius:16px;padding:9px 12px;margin-bottom:8px}',
      '.hw-top b{display:block;font-size:17px;line-height:1.25}',
      '.hw-top span{font-size:12px;opacity:.92}',
      '.hw-row{display:flex;align-items:center;gap:9px;background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:14px;padding:7px 10px;margin-bottom:7px;width:100%;text-align:right;font-family:inherit}',
      '.hw-row:active{transform:scale(.99)}',
      '.hw-ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:17px;flex:0 0 34px;background:#F4EDE0}',
      '.hw-tx{flex:1;min-width:0}',
      '.hw-sub{font-size:12px;color:#8A7F6B}',
      '.hw-ttl{font-size:15px;font-weight:700;color:#243B34;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hw-note{font-size:12px;color:#6B7F76;margin-top:2px}',
      '.hw-go{color:#0F766E;font-weight:800;font-size:13px;flex:0 0 auto}',
      '.hw-empty{font-size:13px;color:#B4574B;font-weight:700}',
      '.hw-primary{display:block;width:calc(100% - 24px);margin:14px 12px 0;height:54px;border:0;border-radius:16px;background:#0F4D34;color:#fff;font-family:inherit;font-weight:800;font-size:17px;box-shadow:0 6px 16px rgba(15,77,52,.28)}',
      '.hw-screen{display:block}',
      '.hw-screen .hw-row{padding:13px 14px;border-radius:18px;margin-bottom:10px;min-height:66px}',
      '.hw-screen .hw-ic{width:44px;height:44px;flex:0 0 44px;border-radius:13px;font-size:20px}',
      '.hw-screen .hw-ttl{font-size:15.5px}',
      '.hw-screen .hw-sub{font-size:13.5px}',
      '.hw-mgr .hw-pick{flex:1;min-width:0;border:1.5px dashed #CBBEA6;border-radius:11px;padding:6px 8px;background:#FFFDF8;font-family:inherit;text-align:right;line-height:1.25;font-size:13.5px}',
      '.hw-mgr .hw-pick.set{border-style:solid;border-color:#14B8A6;background:#F0FDFA}',
      '.hw-chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}',
      '.hw-chip{border:1.5px solid #EFE6D6;background:#FFFDF8;border-radius:999px;padding:10px 14px;min-height:44px;min-width:44px;font-family:inherit;font-size:14px;font-weight:700;color:#6B5B45}',
      '.hw-chip.on{background:#0F766E;border-color:#0F766E;color:#fff}',
      '.hw-warn{background:#FEF3F2;border:1.5px solid #F5C2BC;color:#9B3B30;border-radius:11px;padding:6px 9px;font-size:12px;font-weight:700;margin:4px 0 8px}',
      '.hw-sheet{position:fixed;inset:0;background:rgba(20,30,28,.45);z-index:60;display:flex;align-items:flex-end}',
      '.hw-panel{background:#FFFDF8;border-radius:22px 22px 0 0;width:100%;max-height:78vh;display:flex;flex-direction:column;padding:10px 12px 14px}',
      '.hw-grab{width:44px;height:5px;border-radius:99px;background:#DCCFB8;margin:2px auto 8px}',
      '.hw-ptitle{font-weight:800;font-size:16px;color:#243B34;margin-bottom:8px}',
      '.hw-search{width:100%;border:1.5px solid #EFE6D6;border-radius:11px;padding:7px 10px;font-family:inherit;font-size:13.5px;background:#FFF9EE;margin-bottom:7px}',
      '.hw-list{overflow:auto;-webkit-overflow-scrolling:touch}',
      '.hw-item{display:flex;align-items:center;gap:8px;padding:9px 6px;border-bottom:1px solid #F1EADA;width:100%;background:none;border:0;font-family:inherit;text-align:right}',
      '.hw-item.sel{background:#ECFDF5;border-radius:10px}',
      '.hw-item .a{font-size:14px;font-weight:700;color:#243B34}',
      '.hw-item .b{font-size:11.5px;color:#8A7F6B}',
      '.hw-lv{font-size:11px;font-weight:800;color:#0F766E;background:#E6FFFA;border-radius:8px;padding:3px 7px;flex:0 0 auto}',
      '.hw-out{position:fixed;inset:0;background:rgba(20,30,28,.45);z-index:70;display:flex;align-items:center;justify-content:center;padding:16px}',
      '.hw-card{background:#FFFDF8;border-radius:18px;padding:14px;width:100%;max-width:360px}',
      '.hw-card h3{margin:0 0 6px;font-size:17px;color:#243B34}',
      '.hw-url{font-size:11px;color:#3F5A52;background:#F4EDE0;border-radius:10px;padding:8px;word-break:break-all;direction:ltr;text-align:left;max-height:78px;overflow:auto;font-family:monospace}',
      '.hw-btn{width:100%;height:46px;border:0;border-radius:12px;font-family:inherit;font-weight:800;font-size:15px;margin-top:8px;background:#0F766E;color:#fff}',
      '.hw-btn.alt{background:#F4EDE0;color:#4A3B22}'
    ].join('\n');
    document.head.appendChild(st);
  }
  css();
  window.HW = { ROWS: ROWS, rowIcon: rowIcon, library: library, findLesson: findLesson, encode: encode, decode: decode, linkFor: linkFor, waText: waText, iso: iso, settings: settings, saveSettings: saveSettings, cacheLast: cacheLast, lastHw: lastHw, arDate: arDate, todayISO: todayISO, rowById: rowById };
})();
/* ================= شاشة الأهل: الواجب اللي وصل من اللينك ================= */
(function () {
  if (!window.App || !App.Screens || !window.HW) return;
  var el = App.el;
  /* واجب كارت الرئيسية بييجي من /api/child/hwday بشكل {items:[{subject,body,…}]}
     والشاشة دي بتفهم {c,d,i}. قبل كده كان الديكود بيرجّع null فالشاشة تطلع فاضية. */
  function normHwDay(h0) {
    if (!h0) return null;
    if (h0.i && h0.i.length) return h0;
    var items = h0.items || h0.rows || [];
    if (!items.length) return null;
    var MAP = { ar: 'ar', ma: 'ma', en: 'en', re: 're', qu: 'qu',
                arabic: 'ar', math: 'ma', english: 'en', deen: 're', quran: 'qu' };
    return {
      c: h0.class_name || h0.className || h0.c || '',
      d: h0.date || h0.d || (HW.todayISO ? HW.todayISO() : ''),
      i: items.map(function (it) {
        var sub = String(it.subject || it.sub || it.s || '').toLowerCase();
        return { s: MAP[sub] || sub || 'ar', n: it.body || it.note || it.n || '', t: it.title || it.t || '' };
      })
    };
  }
  /* ---------- شاشة واجب الطفل من /api/kid/home ----------
     الپايلود الحقيقي: assignments[] (فيه title/book/idx/done) + homework.items[] (ملاحظات المعلّمة).
     الصفوف بتتبني من الپايلود — مفيش صفوف ثابتة ولا «مفيش درس مرتبط». */
  var SUBJ_OF_BOOK = [
    [/^pre-colors/, 'ألوان'], [/^pre-skills/, 'مهارات'], [/^pre-quran|^quran/, 'قرآن'],
    [/^pre-numbers|numbers/, 'حساب'], [/^pre-letters|letters|^ar-/, 'عربي'],
    [/^en-/, 'إنجليزي'], [/^manners|adab|deen/, 'دين']
  ];
  function subjOfBook(book) {
    var b = String(book || '');
    for (var i = 0; i < SUBJ_OF_BOOK.length; i++) if (SUBJ_OF_BOOK[i][0].test(b)) return SUBJ_OF_BOOK[i][1];
    return '';
  }
  function subjKeyOfBook(book) {
    var b = String(book || '');
    if (/^pre-numbers|numbers/.test(b)) return 'ma';
    if (/^en-/.test(b)) return 'en';
    if (/^pre-quran|^quran/.test(b)) return 'qu';
    if (/^manners|adab|deen/.test(b)) return 're';
    if (/^pre-colors/.test(b)) return 'col';
    if (/^pre-skills/.test(b)) return 'skl';
    return 'ar';
  }
  function kidHomeworkScreen(list) {
    var s = el('section', 'screen hw-screen');
    var hwDay = null;
    try { hwDay = (window.KidHW && KidHW.hw) ? KidHW.hw() : null; } catch (e) {}
    var items = (hwDay && hwDay.items) || [];
    var who = '';
    try { who = localStorage.getItem('rodaty.hw.child') || ''; } catch (e) {}
    if (!who && window.App && App.state && App.state.name) who = String(App.state.name).trim();
    var head = el('div', 'hw-top');
    head.appendChild(el('b', null, who ? who + ' · واجب النهاردة' : 'واجب النهاردة'));
    head.appendChild(el('span', null, (hwDay && hwDay.day) ? HW.arDate(hwDay.day) : (HW.todayISO ? HW.arDate(HW.todayISO()) : '')));
    s.appendChild(head);

    if (!list.length) {
      s.appendChild(el('div', 'hw-empty-ok', 'مفيش واجب النهاردة — يوم جميل 🌿'));
      var b0 = el('button', 'btn primary wide', 'ارجع للبيت');
      b0.onclick = function () { App.go('#/home'); };
      s.appendChild(b0);
      return s;
    }
    list.forEach(function (a) {
      var card = el('button', 'hw-row');
      card.type = 'button';
      var row = HW.rowById(subjKeyOfBook(a.book));
      card.appendChild(el('div', 'hw-ic', row && HW.rowIcon ? HW.rowIcon(row) : ''));
      var tx = el('div', 'hw-tx');
      var sn = subjOfBook(a.book);
      if (sn) tx.appendChild(el('div', 'hw-sub', sn));
      tx.appendChild(el('div', 'hw-ttl', a.title || 'درس'));
      /* ملاحظة المعلّمة لنفس المادة */
      var note = null;
      for (var i = 0; i < items.length; i++) {
        if (String(items[i].subject || '') === subjKeyOfBook(a.book)) { note = String(items[i].body || '').trim(); break; }
      }
      if (note) tx.appendChild(el('div', 'hw-note', note));
      card.appendChild(tx);
      card.appendChild(el('div', 'hw-go', a.done ? 'خلص ✓' : 'ابدأ الدرس ←'));
      card.onclick = function () {
        if (window.Sound && Sound.sfx && Sound.sfx.tap) { try { Sound.sfx.tap(); } catch (e) {} }
        if (a.book && a.idx != null) App.go('#/dars/' + a.book + '/' + a.idx);
      };
      s.appendChild(card);
    });
    /* ملاحظات مالهاش درس مرتبط — تظهر كسطر لوحدها من غير أي بادج داخلي */
    var used = {};
    list.forEach(function (a) { used[subjKeyOfBook(a.book)] = 1; });
    items.forEach(function (it) {
      if (used[String(it.subject || '')]) return;
      var t = String(it.body || '').trim();
      if (!t) return;
      var n = el('div', 'hw-note-only', t);
      s.appendChild(n);
    });
    return s;
  }

  App.Screens.homework = function (payload) {
    /* الأولوية لبيانات الطفل الحقيقية من /api/kid/home */
    try {
      var _kid = (window.KidHW && KidHW.cached) ? KidHW.cached() : null;
      if (_kid && _kid.length) return kidHomeworkScreen(_kid);
      if (window.KidHW && KidHW.cfg && KidHW.cfg()) return kidHomeworkScreen(_kid || []);
    } catch (e) {}
    var hw = payload ? HW.decode(payload) : null;
    if (!hw && payload) { try { hw = normHwDay(JSON.parse(b64d(payload))); } catch (e) { hw = null; } }
    var badLink = !!payload && !hw;      /* لينك موجود بس مش مفهوم = «مش موجود»، مش «مفيش محفوظ» */
    if (!hw && !badLink) hw = HW.lastHw();
    var s = el('section', 'screen hw-screen');
    if (!hw && badLink) {
      /* (٤) لينك غلط = تحذير أحمر، مش كارت أخضر بيقول «تمام» */
      var badTop = el('div', 'hw-top hw-top-bad', '<b>الواجب ده مش موجود</b><span>اتأكد إن اللينك كامل، أو اطلبه من المعلمة تاني</span>');
      badTop.style.cssText = 'color:#B3261E;background:#FEF3F2;border:1.5px solid #E8B4AE;border-radius:16px;padding:12px';
      s.appendChild(badTop);
      var b1 = el('button', 'btn primary wide', 'ارجع للبيت');
      b1.onclick = function () { App.go('#/home'); };
      s.appendChild(b1);
      return s;
    }
    if (!hw) {
      s.appendChild(el('div', 'hw-top', '<b>مفيش واجب محفوظ</b><span>افتح لينك الواجب اللي وصلك من الحضانة</span>'));
      var b0 = el('button', 'btn primary wide', 'ارجع للبيت');
      b0.onclick = function () { App.go('#/home'); };
      s.appendChild(b0);
      return s;
    }
    HW.cacheLast(hw);
    var head = el('div', 'hw-top');
    var who = '';
    try { who = localStorage.getItem('rodaty.hw.child') || ''; } catch (e) {}
    if (!who && window.App && App.state && App.state.name) who = String(App.state.name).trim();
    head.appendChild(el('b', null, who ? who + ' · القاعة ' + hw.c : 'واجب النهاردة · القاعة ' + hw.c));
    head.appendChild(el('span', null, HW.arDate(hw.d) + (who ? '' : ' · اكتب اسم الطفل مرة واحدة وبيفضل محفوظ')));
    s.appendChild(head);
    if (!who) {
      var nm = document.createElement('input');
      nm.className = 'hw-search';
      nm.setAttribute('placeholder', 'اسم الطفل');
      nm.onchange = function () {
        var v = (nm.value || '').trim();
        if (!v) return;
        try { localStorage.setItem('rodaty.hw.child', v); } catch (e) {}
        App.render();
      };
      s.appendChild(nm);
    }

    var first = null;
    (hw.i || []).forEach(function (it) {
      var row = HW.rowById(it.s);
      var ls = it.b ? HW.findLesson(it.b, it.x) : null;
      var card = el('button', 'hw-row');
      card.type = 'button';
      card.appendChild(el('div', 'hw-ic', (window.HW && HW.rowIcon) ? HW.rowIcon(row) : ''));
      var tx = el('div', 'hw-tx');
      tx.appendChild(el('div', 'hw-sub', row ? row.name : 'مادة'));
      /* مفيش درس مرتبط؟ منكتبش «مفيش درس مرتبط» — الطفل/الأهل يشوفوا الملاحظة بس */
      if (ls) tx.appendChild(el('div', 'hw-ttl', ls.title));
      if (it.n) {
        var nt = el('div', 'hw-note');
        nt.innerHTML = 'ملاحظة: ' + HW.iso(it.n);
        tx.appendChild(nt);
      }
      card.appendChild(tx);
      if (ls) {
        card.appendChild(el('div', 'hw-go', 'افتح ←'));
        if (!first) first = { book: it.b, idx: it.x };
        card.onclick = function () { if (window.Sound) Sound.sfx.tap(); App.go('#/dars/' + it.b + '/' + it.x); };
      } else {
        /* بادج أحمر «نص بس» اتشال — أحمر مش لون إيجابي، والنص الداخلي مش للأهل */
        card.onclick = function () { if (window.App && App.toast) App.toast('السطر ده ملاحظة من المدرسة، مفيش درس وراه'); };
      }
      s.appendChild(card);
    });

    if (first) {
      var b = el('button', 'hw-primary', 'ابدأ بأول درس');
      b.type = 'button';
      b.onclick = function () { if (window.Sound) Sound.sfx.tap(); App.go('#/dars/' + first.book + '/' + first.idx); };
      s.appendChild(b);
      /* الزرار تحت السطر على طول — مش مثبّت فوق التاب بار */
    }
    return s;
  };

  /* مودال «الواجب جاهز» ما يفضلش فوق الشاشة: أي تنقّل بيقفله */
  window.addEventListener('hashchange', function () {
    try { Array.prototype.forEach.call(document.querySelectorAll('.hw-out'), function (x) { x.remove(); }); } catch (e) {}
  });
})();
/* ================= شاشة المدير: تختار درس من المكتبة، مفيش كتابة أسماء ================= */
(function () {
  if (!window.App || !App.Screens || !window.HW) return;
  var el = App.el;
  var DK = 'rodaty.hw.draft';
  function loadDraft() {
    try { var d = JSON.parse(localStorage.getItem(DK) || 'null'); if (d && d.i && d.i.length === 4) return d; } catch (e) {}
    return null;
  }
  function saveDraft(d) { try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) {} }

  /* D18: مفيش شاشة إدارة من غير تسجيل مديرة — والتحقق من السيرفر مش من الواجهة */
  function mgrOK() {
    try { return sessionStorage.getItem('rodaty.mgr.ok') === '1'; } catch (e) { return false; }
  }
  function mgrLogin() {
    var s = el('section', 'screen hw-screen');
    var head = el('div', 'hw-top');
    head.appendChild(el('b', null, '🔒 لوحة الحضانة'));
    head.appendChild(el('span', null, 'كود الحضانة ورمز المديرة — للأهل مفيش دخول هنا'));
    s.appendChild(head);
    var code = document.createElement('input');
    code.className = 'hw-search'; code.setAttribute('placeholder', 'كود الحضانة');
    code.setAttribute('dir', 'ltr');
    var pin = document.createElement('input');
    pin.className = 'hw-search'; pin.setAttribute('placeholder', 'رمز المديرة (٦ أرقام)');
    pin.setAttribute('inputmode', 'numeric');
    var msg = el('div', null, '');
    msg.style.cssText = 'font-size:13px;font-weight:800;color:#B3261E;margin:6px 0';
    var go = el('button', 'btn primary wide', 'دخول');
    go.type = 'button';
    go.onclick = function () {
      var c = String(code.value || '').trim().toUpperCase();
      var q = String(pin.value || '').trim();
      if (!c || !q) { msg.textContent = 'اكتب كود الحضانة والرمز'; return; }
      go.disabled = true;
      var base = '';
      try { base = (window.KidHW && typeof KidHW.base === 'string') ? KidHW.base : ''; } catch (e) { base = ''; }
      fetch(base + '/api/staff/login', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: c, pin: q })
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (o) {
          go.disabled = false;
          if (!o.ok) { msg.textContent = (o.j && o.j.error === 'locked') ? 'الحساب مقفول مؤقتًا — جرّب بعد شوية' : 'الكود أو الرمز غلط'; return; }
          if (o.j.role !== 'manager') { msg.textContent = 'دي شاشة المديرة بس'; return; }
          try {
            sessionStorage.setItem('rodaty.mgr.ok', '1');
            sessionStorage.setItem('rodaty.mgr.tok', o.j.token || '');
            /* v987: مفتاح واحد، شكل واحد، sessionStorage بس — نفس اللي manager-api.js
               بيكتبه (string خام). قبل كده كان بيتكتب هنا JSON {t,exp} في localStorage،
               واللوحة بتقراه string من sessionStorage → شكلين لمفتاح واحد. */
            sessionStorage.setItem('rodaty.mgr.token', o.j.token || '');
            try { localStorage.removeItem('rodaty.mgr.token'); } catch (eRm) {}
            /* N2: جلسة اللوحة نفسها — manager-data.js بيقرا rodaty.mgr.session */
            var sess = { role: o.j.role, name: o.j.name || '', nursery: o.j.nursery || null,
                         class_id: o.j.class_id || null, staff_id: o.j.staff_id || null };
            localStorage.setItem('rodaty.mgr.session', JSON.stringify(sess));
          } catch (e) {}
          App.render();
        }).catch(function () { go.disabled = false; msg.textContent = 'مش قادر أوصل للسيرفر — لازم نت'; });
    };
    s.appendChild(code); s.appendChild(pin); s.appendChild(go); s.appendChild(msg);
    var back = el('button', 'btn wide', 'ارجع للبيت');
    back.type = 'button'; back.onclick = function () { App.go('#/home'); };
    s.appendChild(back);
    return s;
  }

  /* v987: مفيش لوحة مديرة تانية جوه التطبيق. الشاشة دي كانت لوحة موازية
     بفصول ثابتة في الكود (أ · ب · ج · د · هـ) ومش شايفة قاعات السيرفر خالص،
     فالمديرة تكتب واجب في الفراغ. بقت تحويل للوحة الحقيقية (manager.html)
     بنفس الـapi اللي التطبيق شغال عليه. النسخة القديمة محفوظة تحت
     homeworkManagerLegacy — مش بتستخدم ومش بتتمسح. */
  var legacyHomeworkManager = function () {
    if (!mgrOK()) return mgrLogin();
    if (window.HWmgrChrome) HWmgrChrome('hw');
    var st = HW.settings();
    var draft = loadDraft() || { c: st.classes[0] || 'أ', d: HW.todayISO(), i: HW.ROWS.map(function (r) { return { s: r.id, b: null, x: null, n: '' }; }) };
    var s = el('section', 'screen hw-screen hw-mgr');

    var head = el('div', 'hw-top');
    head.appendChild(el('b', null, 'واجب النهاردة'));
    head.appendChild(el('span', null, HW.arDate(draft.d) + ' · اختار الفصل واملأ المواد'));
    var chips = el('div', 'hw-chips');
    st.classes.forEach(function (c) {
      var ch = el('button', 'hw-chip' + (c === draft.c ? ' on' : ''), c);
      ch.type = 'button';
      ch.onclick = function () {
        draft.c = c; saveDraft(draft);
        Array.prototype.forEach.call(chips.children, function (x) { x.classList.toggle('on', x.textContent === c); });
      };
      chips.appendChild(ch);
    });
    var editCls = el('button', 'hw-chip', window.SVGI ? SVGI('gear', 16) : '⚙');
    editCls.type = 'button';
    editCls.setAttribute('aria-label', 'تعديل الفصول');
    editCls.onclick = function () { classesSheet(); };
    chips.appendChild(editCls);
    head.appendChild(chips);
    s.appendChild(head);

    var warn = el('div', 'hw-warn');
    warn.style.display = 'none';
    var rowsHost = el('div');
    s.appendChild(rowsHost);

    function refreshWarn() {
      var lonely = draft.i.filter(function (it) { return it.n && !it.b; }).length;
      var any = draft.i.filter(function (it) { return it.b; }).length;
      if (lonely) { warn.style.display = ''; warn.innerHTML = HW.iso(lonely) + ' سطر فيه ملاحظة من غير درس — هيوصل للأهل كنص بس، مش هيفتح درس.'; }
      else if (!any) { if (window.__hwTried) { warn.style.display = ''; warn.textContent = 'اختار درس واحد على الأقل قبل ما تعمل اللينك.'; } else { warn.style.display = 'none'; } }
      else warn.style.display = 'none';
    }

    function rowNode(it, i) {
      var row = HW.ROWS[i];
      var wrap = el('div', 'hw-row');
      wrap.style.flexDirection = 'column';
      wrap.style.alignItems = 'stretch';
      var line = el('div');
      line.style.display = 'flex';
      line.style.alignItems = 'center';
      line.style.gap = '10px';
      line.appendChild(el('div', 'hw-ic', (window.HW && HW.rowIcon) ? HW.rowIcon(row) : ''));
      var nm = el('div', 'hw-sub', row.name);
      nm.style.flex = '0 0 64px';
      line.appendChild(nm);
      var pick = el('button', 'hw-pick');
      pick.type = 'button';
      var ls = it.b ? HW.findLesson(it.b, it.x) : null;
      if (ls) {
        pick.classList.add('set');
        pick.innerHTML = '<span style="font-weight:800">' + ls.title + '</span><br><span style="font-size:11.5px;color:#6B7F76">' + ls.bookName + ' · ' + ls.levelName + '</span>';
      } else {
        pick.innerHTML = '<span style="color:#9B8B72;font-weight:700">اختار درس ' + row.name + '</span>';
      }
      pick.onclick = function () { picker(row, it, function () { rebuild(); }); };
      line.appendChild(pick);
      wrap.appendChild(line);
      var note = document.createElement('input');
      note.className = 'hw-search';
      note.style.marginTop = '6px';
      note.style.marginBottom = '0';
      note.setAttribute('placeholder', 'ملاحظة (اختياري) — زي: صفحة ١٢ في الكراسة');
      note.value = it.n || '';
      note.oninput = function () { it.n = note.value; saveDraft(draft); refreshWarn(); };
      wrap.appendChild(note);
      return wrap;
    }

    function rebuild() {
      rowsHost.innerHTML = '';
      draft.i.forEach(function (it, i) { rowsHost.appendChild(rowNode(it, i)); });
      refreshWarn();
      saveDraft(draft);
    }
    rebuild();

    var go = el('button', 'hw-primary', 'اعمل لينك الواجب');
    go.type = 'button';
    go.onclick = function () {
      /* لو القاعة اتغيّر اسمها أو اتشالت، اللينك ما يحملش اسم مش موجود */
      if (st.classes.indexOf(draft.c) < 0) { draft.c = st.classes[0] || 'أ'; saveDraft(draft); }
      var items = draft.i.filter(function (it) { return it.b || it.n; }).map(function (it) { return { s: it.s, b: it.b, x: it.b ? it.x : null, n: it.n || '' }; });
      if (!items.filter(function (it) { return it.b; }).length) { window.__hwTried = true; refreshWarn(); if (App.toast) App.toast('اختار درس واحد على الأقل'); return; }
      outSheet({ v: 1, c: draft.c, d: draft.d, i: items });
    };
    s.appendChild(go);
    s.appendChild(warn);
    var _pin2 = window.HWpin || function () {};
    requestAnimationFrame(function () { _pin2(go); });
    setTimeout(function () { _pin2(go); }, 260);

    /* ---------- شيت اختيار الدرس: مفلتر بالمادة، وفيه بحث ---------- */
    function picker(row, it, done) {
      var lib = HW.library(row.id);
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'اختار درس ' + row.name));
      var search = document.createElement('input');
      search.className = 'hw-search';
      search.setAttribute('placeholder', 'اكتب اسم الدرس أو الحرف…');
      panel.appendChild(search);
      var list = el('div', 'hw-list');
      panel.appendChild(list);
      function paint() {
        var q = (search.value || '').trim();
        list.innerHTML = '';
        var hits = lib.filter(function (L) { return !q || L.title.indexOf(q) >= 0 || L.bookName.indexOf(q) >= 0; });
        hits.slice(0, 40).forEach(function (L) {
          var b = el('button', 'hw-item' + (it.b === L.book && it.x === L.idx ? ' sel' : ''));
          b.type = 'button';
          b.appendChild(el('div', 'hw-ic', (window.SVGI ? SVGI('book', 18) : '')));
          var tx = el('div', 'hw-tx');
          tx.appendChild(el('div', 'a', L.title));
          tx.appendChild(el('div', 'b', L.bookName));
          b.appendChild(tx);
          b.appendChild(el('div', 'hw-lv', L.levelName));
          b.onclick = function () {
            it.b = L.book; it.x = L.idx;
            sheet.remove();
            done();
          };
          list.appendChild(b);
        });
        if (!hits.length) list.appendChild(el('div', 'hw-empty', 'مفيش درس بالاسم ده في ' + row.name));
      }
      paint();
      search.oninput = paint;
      sheet.onclick = function (e) { if (e.target === sheet) sheet.remove(); };
      sheet.appendChild(panel);
      document.body.appendChild(sheet);
      setTimeout(function () { try { search.focus(); } catch (e) {} }, 120);
    }

    /* ---------- تعديل أسماء الفصول ---------- */
    function classesSheet() {
      var sheet = el('div', 'hw-sheet');
      var panel = el('div', 'hw-panel');
      panel.appendChild(el('div', 'hw-grab'));
      panel.appendChild(el('div', 'hw-ptitle', 'أسماء الفصول'));
      var inp = document.createElement('input');
      inp.className = 'hw-search';
      inp.value = HW.settings().classes.join(' ، ');
      panel.appendChild(inp);
      panel.appendChild(el('div', 'hw-note', 'اكتب أسماء الفصول بينهم فاصلة.'));
      var ok = el('button', 'hw-btn', 'حفظ');
      ok.onclick = function () {
        var names = inp.value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
        if (!names.length) return;
        var s2 = HW.settings(); s2.classes = names; HW.saveSettings(s2);
        try { var d = loadDraft(); if (d && names.indexOf(d.c) < 0) { d.c = names[0]; saveDraft(d); } } catch (e) {}
        sheet.remove();
        App.render();
      };
      panel.appendChild(ok);
      var cancel = el('button', 'hw-btn alt', 'إلغاء');
      cancel.onclick = function () { sheet.remove(); };
      panel.appendChild(cancel);
      sheet.appendChild(panel);
      document.body.appendChild(sheet);
    }

    /* ---------- لوحة اللينك ونص الواتساب ---------- */
    function outSheet(hw) {
      var link = HW.linkFor(hw);
      var text = HW.waText(hw);
      HW.cacheLast(hw);
      var out = el('div', 'hw-out');
      var card = el('div', 'hw-card');
      card.appendChild(el('h3', null, 'الواجب جاهز'));
      card.appendChild(el('div', 'hw-note', 'القاعة ' + hw.c + ' · ' + HW.arDate(hw.d)));
      var url = el('div', 'hw-url');
      url.textContent = link;
      card.appendChild(url);
      function cp(v, msg) {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v); }
          else { var t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
          if (App.toast) App.toast(msg);
        } catch (e) { if (App.toast) App.toast('مش قادر أنسخ، اختار اللينك بإيدك'); }
      }
      var b1 = el('button', 'hw-btn', 'انسخ لينك الواجب');
      b1.onclick = function () { cp(link, 'اللينك اتنسخ ✅'); };
      card.appendChild(b1);
      var b2 = el('button', 'hw-btn alt', 'انسخ نص واتساب');
      b2.onclick = function () { cp(text, 'نص الواتساب اتنسخ ✅'); };
      card.appendChild(b2);
      var b3 = el('button', 'hw-btn alt', 'اعرض شاشة الأهل');
      b3.onclick = function () { out.remove(); App.go('#/hw/' + HW.encode(hw)); };
      card.appendChild(b3);
      var b4 = el('button', 'hw-btn alt', 'قفل');
      b4.onclick = function () { out.remove(); };
      card.appendChild(b4);
      out.appendChild(card);
      out.onclick = function (e) { if (e.target === out) out.remove(); };
      document.body.appendChild(out);
    }

    return s;
  };

  App.Screens.homeworkManagerLegacy = legacyHomeworkManager;

  /* لوحة المديرة الحقيقية — تحويل مباشر، من غير أي فصول ثابتة في الكود */
  App.Screens.homeworkManager = function () {
    var s = el('section', 'screen hw-screen');
    var head = el('div', 'hw-top');
    head.appendChild(el('b', null, '📋 لوحة الحضانة'));
    head.appendChild(el('span', null, 'الواجبات والقاعات والدروس كلها في لوحة المديرة'));
    s.appendChild(head);
    var target = '';
    try {
      var u = new URL('manager.html', location.href);
      var q = new URLSearchParams(location.search || '');
      if (q.get('api') !== null) u.searchParams.set('api', q.get('api'));
      u.hash = '#/hw';
      target = u.href;
    } catch (e) { target = 'manager.html#/hw'; }
    var go = el('button', 'btn primary wide', 'افتح لوحة الحضانة');
    go.type = 'button';
    go.onclick = function () { try { location.href = target; } catch (e2) { location.replace(target); } };
    s.appendChild(go);
    var back = el('button', 'btn wide', 'ارجع للبيت');
    back.type = 'button'; back.onclick = function () { App.go('#/home'); };
    s.appendChild(back);
    /* تحويل تلقائي — الشاشة دي مش مكان كتابة واجب */
    setTimeout(function () { try { location.replace(target); } catch (e3) {} }, 700);
    return s;
  };

  /* مودال «الواجب جاهز» ما يفضلش فوق الشاشة: أي تنقّل بيقفله */
  window.addEventListener('hashchange', function () {
    try { Array.prototype.forEach.call(document.querySelectorAll('.hw-out'), function (x) { x.remove(); }); } catch (e) {}
  });
})();
