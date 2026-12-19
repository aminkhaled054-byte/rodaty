/* الرئيسية الجديدة (v2) — تحية بالاسم + درس النهاردة + تقدّم المستوى + الواجب + صفوف سريعة.
   كل القيم من الحالة الحقيقية: state.name · state.stars · state.learned · CURRICULUM · KidHW.
   مفيش أي رقم أو نص ثابت من الموك اب هنا.
   بيلفّ حول الشاشة القديمة ويشيل منها: الهيرو ٣دي، زرار «يلا نلعب»، شريط «هدف النهارده»،
   وكروت الواجب القديمة — وبيسيب أي كارت جاي من موديول تاني ببيانات حقيقية (مراجعة/تحدي). */
(function () {
  if (!window.App || !App.Screens || !App.Screens.home) return;

  var el = App.el;
  var state = App.state || {};
  var arNum = App.arNum || function (n) { return String(n); };

  function txt(n) { return arNum(n); }

  /* ---------- الاسم ---------- */
  function childName() {
    var n = String((state.name || '')).replace(/\s+/g, ' ').trim();
    if (n) return n;
    try {
      var k = window.KidProfile && KidProfile.get ? KidProfile.get() : null;
      if (k) {
        var kn = String(k.name || '').replace(/\s+/g, ' ').trim();
        if (kn) return kn;
        if (k.charName) return String(k.charName);
      }
    } catch (e) {}
    return '';
  }

  /* ---------- المستوى ---------- */
  function levelList() {
    return (typeof CURRICULUM !== 'undefined' && CURRICULUM) ? CURRICULUM : [];
  }
  function levelById(id) {
    var L = levelList();
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return L[0] || null;
  }
  function lessonsOf(lv) {
    var out = [];
    if (!lv) return out;
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls, i) {
          out.push({ book: bk.id, idx: i, lesson: ls, bookName: bk.name || '', subject: su.name || '' });
        });
      });
    });
    return out;
  }
  function isDone(ls) { return !!(ls && state.learned && state.learned['dars_' + ls.id]); }

  /* الدرس الجاي: آخر درس مفتوح ولسه مخلصوش، وإلا أول درس ناقص في المستوى */
  function nextLessonIn(lv) {
    var all = lessonsOf(lv);
    var next = null, done = 0;
    all.forEach(function (x) {
      if (isDone(x.lesson)) done++;
      else if (!next) next = x;
    });
    var last = state.lastLesson || null;
    if (last && last.book != null && last.idx != null) {
      var hit = null;
      all.forEach(function (x) { if (x.book === last.book && x.idx === +last.idx) hit = x; });
      if (hit && !isDone(hit.lesson)) next = hit;
    }
    return { all: all, total: all.length, done: done, next: next };
  }

  /* ---------- الواجب ---------- */
  function homework() {
    try {
      if (!window.KidHW || !KidHW.cfg || !KidHW.cfg()) return null;
      var h = (KidHW.hw && KidHW.hw()) || null;
      var items = (h && h.items) || [];
      if (!items.length) return null;
      var open = (KidHW.cached ? KidHW.cached() : []).filter(function (a) { return !a.done; });
      return { items: items, first: open[0] || null };
    } catch (e) { return null; }
  }

  var SUBJ = { ar: 'عربي', ma: 'حساب', en: 'إنجليزي', re: 'دين' };

  /* ---------- بناء الشاشة ---------- */
  function build() {
    var s = el('section', 'screen home-v2');

    /* ١) التحية + النجوم */
    var nm = childName();
    var hi = el('div', 'hv2-hi');
    hi.appendChild(el('h1', null, nm ? ('أهلًا يا ' + nm + ' 👋') : 'أهلًا يا بطل 👋'));
    var stars = Number(state.stars || 0);
    if (stars > 0) {
      hi.appendChild(el('div', 'hv2-stars', '⭐ ' + txt(stars) + (stars === 1 ? ' نجمة' : ' نجمة')));
    } else {
      hi.appendChild(el('div', 'hv2-stars hv2-stars-first', '🌱 لسه بدري — أول نجمة في أول درس'));
    }
    s.appendChild(hi);

    /* ١ب) بنر الأطفال — هوية التطبيق: الشخصيات الثلاثة، والمختار منهم مميّز */
    var kids = (window.KidProfile && KidProfile.CHARS) ? KidProfile.CHARS : [];
    if (kids.length) {
      var cur = null;
      try { cur = (KidProfile.get && KidProfile.get()) ? KidProfile.get().who : null; } catch (e) {}
      var band = el('div', 'hv2-kids');
      kids.forEach(function (c) {
        var on = (cur === c.id);
        var cell = el('div', 'hv2-kid' + (on ? ' on' : ''));
        var im = document.createElement('img');
        im.src = c.img + (window.ASSET_V ? ('?v=' + window.ASSET_V) : '');
        im.alt = c.name || '';
        im.loading = 'lazy';
        im.width = on ? 64 : 56;
        im.height = on ? 64 : 56;
        cell.appendChild(im);
        cell.appendChild(el('span', 'hv2-kid-n', c.name || ''));
        band.appendChild(cell);
      });
      s.appendChild(band);
    }

    /* ٢) درس النهاردة — الإجراء الأساسي الوحيد */
    var lv = levelById(state.curLevel) || levelList()[0] || null;
    var info = lv ? nextLessonIn(lv) : { total: 0, done: 0, next: null };
    var target = info.next;
    var started = info.done > 0;
    /* لو المستوى خلص: أول درس في المستوى اللي بعده */
    if (!target && lv) {
      var L = levelList();
      var at = L.indexOf(lv);
      for (var i = at + 1; i < L.length && !target; i++) {
        var nx = nextLessonIn(L[i]);
        if (nx.next) { target = nx.next; lv = L[i]; info = nx; started = true; }
      }
    }
    /* مفيش أي درس متبقّي في المنهج كله: أول درس في أول مستوى */
    if (!target) {
      var L0 = levelList();
      if (L0.length) {
        var first = nextLessonIn(L0[0]);
        if (first.all.length) { target = first.all[0]; lv = L0[0]; }
      }
    }

    var card = el('div', 'hv2-today');
    card.appendChild(el('span', 'hv2-tag', '📖 درس النهاردة'));
    card.appendChild(el('h2', null, target ? (target.lesson.title || target.lesson.name || 'الدرس') : 'مفيش دروس'));
    var unit = [];
    if (lv) unit.push(lv.short || lv.name || '');
    if (target && target.subject) unit.push(target.subject);
    card.appendChild(el('div', 'hv2-unit', unit.join(' · ')));
    if (target) {
      var go = el('a', 'hv2-go', '▶ ' + (started ? 'كمّل الدرس' : 'ابدأ أول درس'));
      go.href = '#/dars/' + target.book + '/' + target.idx;
      card.appendChild(go);
    }
    s.appendChild(card);

    /* ٣) تقدّم المستوى — من غير أي صفر: الطفل الجديد بيشوف «أول درس في المستوى» */
    if (lv && info.total > 0) {
      var prog = el('div', 'hv2-prog');
      var row = el('div', 'hv2-row');
      row.appendChild(el('span', 'hv2-pt', 'مستوى ' + (lv.short || lv.name || '')));
      if (info.done > 0) {
        row.appendChild(el('span', 'hv2-pn', txt(info.done) + ' من ' + txt(info.total) + ' درس'));
      } else {
        row.appendChild(el('span', 'hv2-pn', 'أول درس في المستوى'));
      }
      prog.appendChild(row);
      if (info.done > 0) {
        var bar = el('div', 'hv2-bar');
        var fill = el('i');
        fill.style.width = Math.max(0, Math.min(100, Math.round((info.done / info.total) * 100))) + '%';
        bar.appendChild(fill);
        prog.appendChild(bar);
      }
      s.appendChild(prog);
    }

    /* ٤) الواجب — بس لو فيه واجب حقيقي */
    var hw = homework();
    if (hw) {
      var box = el('div', 'hv2-hw');
      var left = el('div', 'hv2-hw-txt');
      left.appendChild(el('div', 'hv2-hw-t', '🗒️ واجب النهاردة'));
      var subs = [];
      hw.items.forEach(function (it) {
        var nmSub = SUBJ[it.subject] || it.subject || '';
        if (nmSub && subs.indexOf(nmSub) < 0) subs.push(nmSub);
      });
      var line = subs.join(' و');
      if (hw.first && hw.first.title) line = line ? (line + ' · ' + hw.first.title) : hw.first.title;
      left.appendChild(el('div', 'hv2-hw-l', line || 'واجب من الحضانة'));
      box.appendChild(left);
      var open = el('a', 'hv2-hw-b', 'افتح');
      open.href = hw.first ? ('#/dars/' + hw.first.book + '/' + hw.first.idx) : '#/homework';
      box.appendChild(open);
      s.appendChild(box);
    }

    /* ٥) صفوف سريعة — حاجات مش موجودة في التابات */
    var more = el('div', 'hv2-more');
    var a1 = el('a', null, '<span class="e">🏆</span>الترتيب');
    a1.href = '#/board';
    var a2 = el('a', null, '<span class="e">👦</span>تغيير الطفل');
    a2.href = '#/welcome/edit';
    more.appendChild(a1); more.appendChild(a2);
    s.appendChild(more);

    return s;
  }

  var prev = App.Screens.home;
  App.Screens.home = function () {
    var keep = [];
    try {
      var old = prev.apply(App.Screens, arguments);
      var kids = [].slice.call(old.children || []);
      kids.forEach(function (k) {
        var c = ' ' + (k.className || '') + ' ';
        /* اللي بيتشال: الهيرو ٣دي · «يلا نلعب» · «هدف النهارده» · كروت الواجب القديمة */
        if (/ hero | home-play | goal-strip | hw-none | hw-bad | hw-today | hv2-/.test(c)) return;
        /* اللي بيفضل: أي كارت جاي من موديول ببيانات حقيقية (مراجعة · تحدي) */
        if (/ rv-home | duel | db- | banner /.test(c)) keep.push(k);
      });
    } catch (e) {}
    var s = build();
    keep.forEach(function (k) { s.appendChild(k); });
    return s;
  };
})();
