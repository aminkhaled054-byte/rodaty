/* الرئيسية B2 — نظام التصميم المعتمد من أمين.
   كل رقم/اسم/مرحلة من الحالة الحقيقية: state.name · state.curLevel · state.learned · CURRICULUM · state.stars.
   مفيش أي رقم أو نص ثابت من الموك. */
(function () {
  if (!window.App || !App.Screens || !App.Screens.home) return;

  var el = App.el;
  var state = App.state || {};
  var arNum = App.arNum || function (n) { return String(n); };
  function txt(n) { return arNum(n); }

  /* ---------- الحالة ---------- */
  function levelList() {
    return (typeof CURRICULUM !== 'undefined' && CURRICULUM) ? CURRICULUM : [];
  }
  function levelById(id) {
    var L = levelList();
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return L[0] || null;
  }
  function stageName(lv) {
    if (!lv) return '';
    var byId = { pre: 'تمهيدي', kg1: 'كيجي ١', kg2: 'كيجي ٢' };
    return byId[lv.id] || lv.short || lv.name || '';
  }
  /* عنوان الدرس للطفل: من غير «— المستوى الأول» والشرطة */
  function lessonTitleOf(ls) {
    var t = (ls && (ls.title || ls.name)) || 'الدرس';
    return String(t).split(/[—–-]/)[0].trim() || 'الدرس';
  }
  function lessonsOf(lv) {
    var out = [];
    if (!lv) return out;
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls, i) {
          out.push({ book: bk.id, idx: i, lesson: ls, subject: su.name || '' });
        });
      });
    });
    return out;
  }
  function isDone(ls) { return !!(ls && state.learned && state.learned['dars_' + ls.id]); }
  function nextLessonIn(lv) {
    var all = lessonsOf(lv), next = null, done = 0;
    all.forEach(function (x) { if (isDone(x.lesson)) done++; else if (!next) next = x; });
    var last = state.lastLesson || null;
    if (last && last.book != null && last.idx != null) {
      var hit = null;
      all.forEach(function (x) { if (x.book === last.book && x.idx === +last.idx) hit = x; });
      if (hit && !isDone(hit.lesson)) next = hit;
    }
    return { all: all, total: all.length, done: done, next: next };
  }
  function childName() {
    var n = String(state.name || '').replace(/\s+/g, ' ').trim();
    if (n) return n;
    try {
      var k = (window.KidProfile && KidProfile.get) ? KidProfile.get() : null;
      if (k) return String(k.name || k.charName || '').trim();
    } catch (e) {}
    return '';
  }
  /* بروفايل حقيقي بالاسم — عشان مرحلة كل طفل تيجي من بياناته هو، مش من الموك */
  function profileByName(nm) {
    try {
      if (!App.fullProfiles) return null;
      var all = App.fullProfiles() || [];
      for (var i = 0; i < all.length; i++) {
        if (String(all[i].name || '').replace(/\s+/g, ' ').trim() === nm) return all[i];
      }
    } catch (e) {}
    return null;
  }

  /* ---------- الإنجازات: مشتقة من الحالة الحقيقية، مفيش أرقام ثابتة ---------- */
  function achievements() {
    var learned = state.learned || {};
    var doneCount = 0;
    Object.keys(learned).forEach(function (k) { if (k.indexOf('dars_') === 0 && learned[k]) doneCount++; });
    var stars = Number(state.stars || 0);
    var fullLevel = false;
    levelList().forEach(function (lv) {
      var inf = nextLessonIn(lv);
      if (inf.total > 0 && inf.done === inf.total) fullLevel = true;
    });
    var out = [];
    if (doneCount >= 1) out.push('أول درس');
    if (doneCount >= 10) out.push('١٠ دروس');
    if (stars >= 50) out.push('٥٠ نجمة');
    if (fullLevel) out.push('مستوى كامل');
    return out;
  }

  /* ---------- لوجو الحضانة (علامة مائية ورا الأطفال) ----------
     مصدره سجل الحضانة: /api/content?code=<code>&level=<level> → nursery.logo_url.
     متخزّن في localStorage عشان يظهر من أول فتحة، ولو مفيش لوجو حضانة بنعرض لوجو عالم حمزة. */
  var LOGO_KEY = 'rodaty.srv.logo';
  function nurseryCfg() {
    try { return JSON.parse(localStorage.getItem('rodaty.srv.cfg') || 'null'); } catch (e) { return null; }
  }
  function cachedLogo() {
    try { return localStorage.getItem(LOGO_KEY) || ''; } catch (e) { return ''; }
  }
  function fetchLogo() {
    var c = nurseryCfg();
    if (!c || !c.nursery || !c.level) return;
    var base = window.HW_API_BASE || 'https://hamza.187-127-85-232.sslip.io';
    fetch(base + '/api/content?code=' + encodeURIComponent(String(c.nursery).toUpperCase()) +
          '&level=' + encodeURIComponent(c.level))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var u = (j && j.nursery && j.nursery.logo_url) || '';
        try {
          if (u) localStorage.setItem(LOGO_KEY, u);
          else localStorage.removeItem(LOGO_KEY);
        } catch (e) {}
        if (u) paintLogo(u);
      })
      .catch(function () {});
  }
  function paintLogo(url) {
    var box = document.querySelector('.b2-logo');
    if (!box || !url) return;
    box.innerHTML = '';
    box.className = 'b2-logo has-img';
    var im = document.createElement('img');
    im.src = url;
    im.alt = '';
    im.setAttribute('aria-hidden', 'true');
    box.appendChild(im);
  }

  /* ---------- البانر: التلات أطفال واللوجو وراهم ---------- */
  function banner() {
    var kids = (window.KidProfile && KidProfile.CHARS) ? KidProfile.CHARS : [];
    if (!kids.length) return null;
    var cur = null;
    try { cur = (KidProfile.get && KidProfile.get()) ? KidProfile.get().who : null; } catch (e) {}

    var band = el('div', 'b2-band');
    var bubble = el('div', 'b2-bubble');
    /* اللوجو كخلفية — نفس هوية الهيدر (نص + نجمة)، مش أصل جديد */
    var logo = el('div', 'b2-logo');
    logo.setAttribute('aria-hidden', 'true');
    logo.innerHTML = '<span class="b2-logo-t">عالم حمزة</span><span class="b2-logo-s">تعلّم والعب</span>';
    band.appendChild(logo);

    /* التلات أطفال: كل واحد عنصر لوحده، والضغط عليه بيشغّل حركته هو */
    var row = el('div', 'b2-kids');
    var KIDS = [
      { id: 'hamza',   sayIdx: 0, name: 'حمزة',   img: 'assets/puppet/school/hamza-512.webp',       act: 'kick',
        prop: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><defs><radialGradient id="b2bf" cx="35%" cy="28%" r="78%"><stop offset="0" stop-color="#ffffff"/><stop offset=".62" stop-color="#f1f2f4"/><stop offset="1" stop-color="#c8ccd3"/></radialGradient></defs><ellipse cx="16" cy="29" rx="8.5" ry="2.3" fill="rgba(60,40,20,.18)"/><circle cx="16" cy="14.5" r="11" fill="url(#b2bf)" stroke="#b3b8c0" stroke-width=".8"/><path d="M16 8.6l4.1 3-1.6 4.8h-5L11.9 11.6z" fill="#20242a"/><path d="M7.2 11.8l2.7 2-1 3.1H6z" fill="#20242a"/><path d="M24.8 11.8l2.5 2-1 3.1h-2.9z" fill="#20242a"/><path d="M12.3 21.4h7.4l-1.3 3.3h-4.8z" fill="#20242a"/><circle cx="11.8" cy="10" r="2.5" fill="#fff" opacity=".55"/></svg>' },
      { id: 'sajda',   sayIdx: 1, name: 'سجدة',   img: 'assets/puppet/school/sajda-512.webp',  act: 'play',
        prop: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><defs><linearGradient id="b2bk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FAE7A"/><stop offset="1" stop-color="#1B6B49"/></linearGradient></defs><ellipse cx="16" cy="28" rx="8.6" ry="2.1" fill="rgba(60,40,20,.16)"/><path d="M6 9.6c3-1.4 6.4-1.4 10 0v13.6c-3.6-1.4-7-1.4-10 0z" fill="url(#b2bk)"/><path d="M26 9.6c-3-1.4-6.4-1.4-10 0v13.6c3.6-1.4 7-1.4 10 0z" fill="#57C08C"/><path d="M16 9.6v13.6" stroke="#0F4D34" stroke-width="1.2"/><path d="M8.2 12.6c2-.8 4-.9 6-.4M8.2 16c2-.8 4-.9 6-.4M18 12.6c2-.8 4-.9 6-.4M18 16c2-.8 4-.9 6-.4" stroke="#EAF7F1" stroke-width="1" fill="none" opacity=".85"/></svg>' },
      { id: 'tasneem', sayIdx: 2, name: 'تسنيم',  img: 'assets/puppet/school/tasneem-512.webp',     act: 'read',
        prop: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><defs><linearGradient id="b2bk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FAE7A"/><stop offset="1" stop-color="#1B6B49"/></linearGradient></defs><ellipse cx="16" cy="28" rx="8.6" ry="2.1" fill="rgba(60,40,20,.16)"/><path d="M6 9.6c3-1.4 6.4-1.4 10 0v13.6c-3.6-1.4-7-1.4-10 0z" fill="url(#b2bk)"/><path d="M26 9.6c-3-1.4-6.4-1.4-10 0v13.6c3.6-1.4 7-1.4 10 0z" fill="#57C08C"/><path d="M16 9.6v13.6" stroke="#0F4D34" stroke-width="1.2"/><path d="M8.2 12.6c2-.8 4-.9 6-.4M8.2 16c2-.8 4-.9 6-.4M18 12.6c2-.8 4-.9 6-.4M18 16c2-.8 4-.9 6-.4" stroke="#EAF7F1" stroke-width="1" fill="none" opacity=".85"/></svg>' }
    ];
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    KIDS.forEach(function (k) {
      var cell = el('button', 'b2-kid b2-' + k.id + (cur === k.id ? ' on' : ''));
      cell.type = 'button';
      cell.setAttribute('aria-label', k.name);
      var im = document.createElement('img');
      im.src = k.img + (window.ASSET_V ? ('?v=' + window.ASSET_V) : '');
      im.alt = k.name;
      im.loading = 'lazy';
      im.width = 768; im.height = 1024;
      cell.appendChild(im);
      /* البروبس اتشالت لحد ما أصول أمين النهائية توصل — مفيش أي أصل مرسوم هنا */
      cell.onclick = function () {
        try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e) {}
        cell.classList.remove('act');
        void cell.offsetWidth;
        cell.classList.add('act');
        /* الضغط بيوقف الدوران: الجملة تفضل بتاعة الطفل اللي اتضغط */
        if (window.__b2timer) { clearInterval(window.__b2timer); window.__b2timer = null; }
        bubble.textContent = (items[k.sayIdx] || {}).say || ('أنا ' + k.name);
        clearTimeout(cell.__t);
        cell.__t = setTimeout(function () { cell.classList.remove('act'); }, reduce ? 1400 : 2200);
      };
      row.appendChild(cell);
    });
    band.appendChild(row);

    /* كل طفل بيقول جملته لوحده، واحد في المرة. مع prefers-reduced-motion: مفيش دوران،
       والجملة بتفضل ثابتة على الطفل النشط. مفيش صوت تلقائي. */
    var items = kids.map(function (c) {
      var isCur = (cur === c.id);
      var nm = isCur ? (childName() || c.name) : c.name;
      var prof = profileByName(c.name);
      var lv = prof ? levelById(prof.curLevel) : (isCur ? levelById(state.curLevel) : null);
      var st = stageName(lv);
      return { id: c.id, say: 'أنا ' + (nm || c.name) + (st ? (' وأنا ' + st) : ''), name: nm || c.name };
    });
    function mark(i) { bubble.textContent = items[i] ? items[i].say : ''; }
    var start = 0;
    for (var i = 0; i < kids.length; i++) { if (kids[i].id === cur) { start = i; break; } }
    mark(start);
    if (window.__b2timer) { clearInterval(window.__b2timer); window.__b2timer = null; }
    if (!reduce && items.length > 1) {
      var at = start;
      window.__b2timer = setInterval(function () {
        if (!document.body.contains(band)) { clearInterval(window.__b2timer); window.__b2timer = null; return; }
        at = (at + 1) % items.length;
        mark(at);
      }, 3400);
    }
    setTimeout(function () {
      var cl = cachedLogo();
      if (cl) paintLogo(cl);
      fetchLogo();
    }, 0);

    var wrap = el('div', 'b2-banner');
    wrap.appendChild(band);
    wrap.appendChild(bubble);
    return wrap;
  }

  /* ---------- الشاشة ---------- */
  function build() {
    var s = el('section', 'screen home b2');

    var band = banner();
    if (band) s.appendChild(band);

    /* المستوى والدرس الجاي */
    var lv = levelById(state.curLevel);
    var info = lv ? nextLessonIn(lv) : { total: 0, done: 0, next: null };
    var target = info.next;
    if (!target) {
      var L = levelList(), at = L.indexOf(lv);
      for (var i = at + 1; i < L.length && !target; i++) {
        var nx = nextLessonIn(L[i]);
        if (nx.next) { target = nx.next; lv = L[i]; info = nx; }
      }
    }
    if (!target && levelList().length) {
      var f = nextLessonIn(levelList()[0]);
      if (f.all.length) { target = f.all[0]; lv = levelList()[0]; }
    }

    var nm = childName();
    var stars = Number(state.stars || 0);

    /* كارت الطفل النشط */
    var card = el('div', 'b2-card');
    var top = el('div', 'b2-top');

    var av = null;
    try { av = (window.KidProfile && KidProfile.get) ? KidProfile.get() : null; } catch (e) {}
    if (av && av.img) {
      var img = document.createElement('img');
      img.className = 'b2-av';
      img.src = av.img + (window.ASSET_V ? ('?v=' + window.ASSET_V) : '');
      img.alt = nm || '';
      img.width = 56; img.height = 56;
      top.appendChild(img);
    }

    var idBox = el('div', 'b2-id');
    idBox.appendChild(el('h1', null, nm || 'بطل'));
    var sub = [];
    if (stageName(lv)) sub.push(stageName(lv));
    sub.push('مستواك الدراسي');
    idBox.appendChild(el('div', 'b2-sub', sub.join(' · ')));
    top.appendChild(idBox);

    if (stars > 0) top.appendChild(el('div', 'b2-stars', '★ ' + txt(stars)));
    card.appendChild(top);

    /* التقدّم — مفيش أي صفر للطفل */
    var rowp = el('div', 'b2-prow');
    rowp.appendChild(el('span', 'b2-pt', 'تقدّمك في التعلم'));
    if (info.total > 0 && info.done > 0) {
      var pct = Math.round((info.done / info.total) * 100);
      rowp.appendChild(el('span', 'b2-pn', '٪' + txt(pct)));
    } else {
      rowp.appendChild(el('span', 'b2-pn', 'أول درس في المستوى'));
    }
    card.appendChild(rowp);

    if (info.total > 0 && info.done > 0) {
      var bar = el('div', 'b2-bar');
      var fill = el('i');
      fill.style.width = Math.max(0, Math.min(100, Math.round((info.done / info.total) * 100))) + '%';
      bar.appendChild(fill);
      card.appendChild(bar);
    }

    /* الإجراء الأساسي الوحيد — أخضر، عرض كامل */
    if (target) {
      var lessonTitle = lessonTitleOf(target.lesson);
      var started = info.done > 0;
      var cta = el('a', 'b2-cta', '<span class="b2-play">▶</span> ' +
        (started ? ('كمّل درسك · ' + lessonTitle) : 'ابدأ أول درس · ' + lessonTitle));
      cta.href = '#/dars/' + target.book + '/' + target.idx;
      card.appendChild(cta);
    }
    s.appendChild(card);

    /* ٤ خانات تعلّم */
    var cells = el('div', 'b2-cells');
    [
      { href: '#/ar', cls: 'c-green', t: 'حروفي', svg: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M20 18.5H6.5A2.5 2.5 0 0 0 4 21"/>' },
      { href: '#/num', cls: 'c-blue', t: 'أرقامي', svg: '<path d="M9 3 7.5 21M16.5 3 15 21M4 9h17M3 15h17"/>' },
      { href: '#/games', cls: 'c-purple', t: 'ألعابي', svg: '<rect x="2.5" y="7" width="19" height="10" rx="4"/><path d="M7 10v4M5 12h4M16 11h.01M18.5 13.5h.01"/>' },
      { href: '#/videos', cls: 'c-gold', t: 'فيديوهاتي', svg: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10.5 9.5l5 2.5-5 2.5z"/>' }
    ].forEach(function (c) {
      var a = el('a', 'b2-cell ' + c.cls);
      a.href = c.href;
      a.innerHTML = '<span class="b2-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" ' +
        'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + c.svg + '</svg></span>' +
        '<span class="b2-cl">' + c.t + '</span>';
      cells.appendChild(a);
    });
    s.appendChild(cells);

    /* شريطين: النجوم والإنجازات — أي خانة صفر بتختفي */
    var strips = el('div', 'b2-strips');
    if (stars > 0) {
      var s1 = el('div', 'b2-strip');
      s1.innerHTML = '<span class="b2-sn">★</span><span class="b2-sv">' + txt(stars) + '</span><span class="b2-sl">نجومك</span>';
      strips.appendChild(s1);
    }
    var ach = achievements();
    if (ach.length) {
      var s2 = el('div', 'b2-strip');
      s2.innerHTML = '<span class="b2-sn">🎖</span><span class="b2-sv">' + txt(ach.length) + '</span><span class="b2-sl">إنجازاتك</span>';
      s2.title = ach.join(' · ');
      strips.appendChild(s2);
    }
    if (strips.children.length) s.appendChild(strips);

    return s;
  }

  var prev = App.Screens.home;
  App.Screens.home = function () {
    var keep = [];
    try {
      var old = prev.apply(App.Screens, arguments);
      [].slice.call(old.children || []).forEach(function (k) {
        var c = ' ' + (k.className || '') + ' ';
        /* اللي بيتشال: الهيرو ٣دي · «يلا نلعب» · «هدف النهارده» · كروت الواجب القديمة */
        if (/ hero | home-play | goal-strip | hw-none | hw-bad | hw-today /.test(c)) return;
        /* اللي بيفضل: أي كارت جاي من موديول ببيانات حقيقية (مراجعة · تحدي) */
        if (/ rv-home | duel | db- | banner /.test(c)) keep.push(k);
      });
    } catch (e) {}
    var s = build();
    keep.forEach(function (k) { s.appendChild(k); });
    return s;
  };
})();
