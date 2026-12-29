/* الرئيسية B2 — نظام التصميم المعتمد من أمين.
   كل رقم/اسم/مرحلة من الحالة الحقيقية: state.name · state.curLevel · state.learned · CURRICULUM · state.stars.
   مفيش أي رقم أو نص ثابت من الموك. */
(function () {
  if (!window.App || !App.Screens || !App.Screens.home) return;

  var el = App.el;
  var state = App.state || {};
  var arNum = App.arNum || function (n) { return String(n); };
  /* أرقام عربية-هندية (قرار المالك ٢٩/١٢): «0 من 8» بقت «٠ من ٨» — التطبيق تعليم أرقام عربية */
  function txt(n) { return (App.arNum ? App.arNum(Number(n) || 0) : String(Number(n) || 0)); }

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

  /* ---------- صوت الضغطة: «يلا نلعب ونتعلم» ---------- */
  var TAP_AUDIO = {
    hamza: 'assets/audio/hamza_tap.mp3',
    sajda: 'assets/audio/sajda_tap.mp3',
    tasneem: 'assets/audio/tasneem_tap.mp3'
  };
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function tapSound(id) {
    try {
      var src = TAP_AUDIO[id];
      if (!src) return;
      window.__tapA = window.__tapA || {};
      var a = window.__tapA[id];
      if (!a) { a = new Audio(src); a.preload = 'auto'; a.volume = 0.95; window.__tapA[id] = a; }
      a.pause(); a.currentTime = 0;
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }

  var PAIR = [
    { src: 'assets/props/prop-toy.webp',  cls: 'b2-p-toy' },
    { src: 'assets/props/prop-book.webp', cls: 'b2-p-book' }
  ];
  function yalla() {
    try {
      if (!window.__yalla) {
        var a = new Audio('assets/audio/yalla_play.mp3');
        a.preload = 'auto';
        a.volume = 0.9;
        window.__yalla = a;
      }
      var el2 = window.__yalla;
      el2.pause();
      el2.currentTime = 0;
      var pr = el2.play();
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }

  /* ---------- نقطة الإيد المرفوعة: أعلى بكسل ظاهر في نص الصورة الناحية الإيد ---------- */
  function handPoint(img, side) {
    try {
      var W = img.naturalWidth, H = img.naturalHeight;
      if (!W || !H) return null;
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      var d = g.getImageData(0, 0, W, H).data;
      var best = null;
      for (var y = Math.floor(H * 0.15); y < Math.floor(H * 0.75); y++) {
        var rowX = -1;
        if (side === 'right') {
          for (var x = W - 1; x >= 0; x--) {
            if (d[(y * W + x) * 4 + 3] > 60) { rowX = x; break; }
          }
          if (rowX >= 0 && (!best || rowX > best.x)) best = { x: rowX, y: y };
        } else {
          for (var x2 = 0; x2 < W; x2++) {
            if (d[(y * W + x2) * 4 + 3] > 60) { rowX = x2; break; }
          }
          if (rowX >= 0 && (!best || rowX < best.x)) best = { x: rowX, y: y };
        }
      }
      if (best) return { x: best.x / W, y: best.y / H };
    } catch (e) {}
    return null;
  }
  function place(prop, img, side) {
    function run() {
      var hp = handPoint(img, side);
      if (!hp) return;
      var ir = img.getBoundingClientRect(), cr = prop.parentNode.getBoundingClientRect();
      if (!ir.width) return;
      var hx = ir.left - cr.left + hp.x * ir.width;
      var hy = ir.top - cr.top + hp.y * ir.height;
      var pw = prop.offsetWidth || 44;
      hx += (side === 'right' ? 1 : -1) * (pw / 2 - 1);
      /* الزوج كله جوه الشريط: لولا كده بيتقص عند حرف البانر */
      var band = prop.closest ? prop.closest('.b2-band') : null;
      if (band) {
        var br = band.getBoundingClientRect();
        var minX = br.left - cr.left + pw / 2 + 2;
        var maxX = br.right - cr.left - pw / 2 - 2;
        if (hx < minX) hx = minX;
        if (hx > maxX) hx = maxX;
      }
      prop.style.left = hx + 'px';
      prop.style.top = hy + 'px';
    }
    if (img.complete && img.naturalWidth) run();
    else img.addEventListener('load', run);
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
    /* اللوجو مش جوه الشريط — بيتحط جنب الكابشن تحت الأطفال عشان ميمسّش حد */
    var capRow = el('div', 'b2-caprow');

    /* التلات أطفال: كل واحد عنصر لوحده، والضغط عليه بيشغّل حركته هو */
    var row = el('div', 'b2-kids');
    var KIDS = [
      { id: 'hamza',   sayIdx: 0, name: 'حمزة',   dx: 16, img: 'assets/puppet/school/hamza-512.webp',       act: 'kick' },
      { id: 'sajda',   sayIdx: 1, name: 'سجدة',   dx: 0, img: 'assets/puppet/school/sajda-512.webp',  act: 'play' },
      { id: 'tasneem', sayIdx: 2, name: 'تسنيم',  dx: -16, img: 'assets/puppet/school/tasneem-512.webp',     act: 'read' }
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
      /* لعبة + كتاب مع بعض عند الضغط — أصول أمين، ظهور ٢٥٠ms من ٠.٨ لـ١ */
      var prop = el('span', 'b2-prop');
      prop.style.setProperty('--dx', (k.dx || 0) + 'px');
      PAIR.forEach(function (p) {
        var it = el('span', 'b2-pitem');
        var sh = document.createElement('img');
        sh.className = 'b2-pshadow';
        sh.src = 'assets/props/prop-shadow.webp' + (window.ASSET_V ? ('?v=' + window.ASSET_V) : '');
        sh.alt = ''; sh.width = 256; sh.height = 256;
        var art = document.createElement('img');
        art.className = 'b2-part';
        art.src = p.src + (window.ASSET_V ? ('?v=' + window.ASSET_V) : '');
        art.alt = ''; art.width = 256; art.height = 256;
        art.className = 'b2-part ' + p.cls;
        it.appendChild(sh); it.appendChild(art); prop.appendChild(it);
      });
      cell.appendChild(prop);
      place(prop, im, k.id === 'hamza' ? 'right' : 'left');
      cell.addEventListener('pointerdown', function () {
        clearTimeout(cell.__lp);
        cell.__lp = setTimeout(function () { buzz([10, 40, 10]); }, 550);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
        cell.addEventListener(ev, function () { clearTimeout(cell.__lp); });
      });
      cell.onclick = function () {
        tapSound(k.id);
        buzz(20);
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
    band.appendChild(logo);

    /* كل طفل بيقول جملته لوحده، واحد في المرة. مع prefers-reduced-motion: مفيش دوران،
       والجملة بتفضل ثابتة على الطفل النشط. مفيش صوت تلقائي. */
    var items = kids.map(function (c) {
      var isCur = (cur === c.id);
      var nm = isCur ? (childName() || c.name) : c.name;
      var prof = profileByName(c.name);
      var gid = (state.grade && window.Unlock && Unlock.gradeIndex && Unlock.gradeIndex() >= 0)
        ? state.grade : (prof ? prof.curLevel : state.curLevel);
      var lv = levelById(gid);
      var st = stageName(lv);
      return { id: c.id, say: 'أنا ' + (nm || c.name) + (st ? (' وأنا ' + st) : ''), name: nm || c.name };
    });
    function mark(i) { bubble.textContent = items[i] ? items[i].say : ''; }
    var start = 0;
    for (var i = 0; i < kids.length; i++) { if (kids[i].id === cur) { start = i; break; } }
    mark(start);
    if (window.__b2timer) { clearInterval(window.__b2timer); window.__b2timer = null; }
    /* مفيش لف على أسماء الأطفال التانيين — البانر بيقول اسم الطفل الحالي بس */
    var curKid = null;
    for (var ci = 0; ci < kids.length; ci++) { if (kids[ci].id === cur) { curKid = kids[ci]; break; } }
    if (curKid) mark(start);
    setTimeout(function () {
      var cl = cachedLogo();
      if (cl) paintLogo(cl);
      fetchLogo();
    }, 0);

    var wrap = el('div', 'b2-banner');
    wrap.appendChild(band);
    capRow.appendChild(bubble);
    band.appendChild(logo);
    wrap.appendChild(capRow);
    return wrap;
  }

  /* ---------- الشاشة ---------- */
  function build() {
    var s = el('section', 'screen home b2');

    var band = banner();
    if (band) s.appendChild(band);

    /* المستوى والدرس الجاي */
    /* المستوى من صف الطفل لو مسجّل، وإلا curLevel زي الأول */
    var gIdx = (window.Unlock && Unlock.gradeIndex) ? Unlock.gradeIndex() : -1;
    /* مصدر واحد لصف الطفل: grade من البروفايل، وcurLevel بس لو مفيش صف */
    var GRADE_ID = (state.grade && gIdx >= 0) ? state.grade : (state.curLevel || null);
    var lv = levelById(GRADE_ID);
    var info = lv ? nextLessonIn(lv) : { total: 0, done: 0, next: null };
    /* تقدّم صف الطفل نفسه — قبل أي انتقال لصف تاني */
    var gLvId = GRADE_ID, gDone = info.done, gTotal = info.total;
    var target = info.next;
    if (!target) {
      var L = levelList(), at = -1;
      for (var li = 0; li < L.length; li++) if (L[li].id === (lv && lv.id)) { at = li; break; }
      for (var i = at + 1; i < L.length && !target; i++) {
        if (gIdx >= 0 && window.Unlock && !Unlock.canSeeLevel(L[i].id)) continue;   /* مش بنطلع لصف أعلى */
        var nx = nextLessonIn(L[i]);
        if (nx.next) { target = nx.next; lv = L[i]; info = nx; }
      }
    }
    if (!target && levelList().length) {
      var f = nextLessonIn(levelList()[0]);
      if (f.all.length) { target = f.all[0]; lv = levelList()[0]; }
    }

    var nm = childName();
    /* الكارت لازم يقرا الحالة الحالية بعد أي تبديل — قبل كده كان بياخد
       لقطة قبل starsSync فبيظهر رقم الطفل اللي قبله. */
    try { if (window.starsSync) starsSync(); } catch (eSS) {}
    var stars = Number((window.App && App.state ? App.state.stars : state.stars) || 0);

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
    var nameRow = el('div', 'b2-namerow');
    nameRow.appendChild(el('h1', null, nm || 'بطل'));
    var swBtn = document.createElement('button');
    swBtn.className = 'b2-switch'; swBtn.type = 'button'; swBtn.textContent = 'تبديل الطفل';
    swBtn.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      try { if (window.KidSwitch && KidSwitch.open) KidSwitch.open(); } catch (err) {}
    };
    nameRow.appendChild(swBtn);
    idBox.appendChild(nameRow);
    var sub = [];
    var gradeLv = levelById(GRADE_ID);            /* الصف اللي بيتكتب في الكارت = صف الطفل نفسه */
    if (stageName(gradeLv)) sub.push(stageName(gradeLv));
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
      /* مفيش صفر ولا أرقام صغيرة للطفل — الرقم يظهر بس فوق ١٠٪ */
      if (pct >= 10) rowp.appendChild(el('span', 'b2-pn', '٪' + txt(pct)));
      else rowp.appendChild(el('span', 'b2-pn', 'يلا نبدأ'));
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

    /* كارت الصف اللي بعده: مقفول، وبيظهر بس لما صف الطفل يخلص ١٠٠٪ */
    if (gIdx >= 0 && gLvId && gTotal > 0 && gDone >= gTotal) {
      var lvAll = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : [];
      var at2 = -1;
      for (var z = 0; z < lvAll.length; z++) if (lvAll[z].id === GRADE_ID) at2 = z;
      var gLv = at2 >= 0 ? lvAll[at2] : null;
      var nxtLv = at2 >= 0 ? lvAll[at2 + 1] : null;
      if (nxtLv) {
        var lockCard = el('div', 'b2-next-lock');
        lockCard.appendChild(el('div', 'b2-nl-t', '🔒 ' + stageName(nxtLv)));
        lockCard.appendChild(el('div', 'b2-nl-s', 'يفتح لما تخلّص ' + stageName(gLv)));
        lockCard.setAttribute('role', 'button');
        lockCard.setAttribute('tabindex', '0');
        lockCard.onclick = function () {
          if (window.App && App.toast) App.toast('الصف اللي بعده بيتفتح من شاشة أهلي');
        };
        s.appendChild(lockCard);
      }
    }

    /* كارت «واجب النهاردة» — هوية h2، ومخفي تمامًا لو مفيش واجب */
    try {
      if (window.KidHW && KidHW.cfg && KidHW.cfg() && KidHW.hw && window.HW && HW.encode) {
        var hw0 = KidHW.hw();
        var hwi = (hw0 && hw0.items) || [];
        if (hwi.length) {
          var SUBJN = { ar: 'عربي', ma: 'حساب', en: 'إنجليزي', re: 'دين', qu: 'قرآن' };
          var hwBox = el('div', 'b2-hw');
          var hwH = el('div', 'b2-hw-h');
          hwH.appendChild(el('span', 'b2-hw-t', 'واجب النهاردة'));
          if (hwi.length > 1) hwH.appendChild(el('span', 'b2-hw-n', txt(hwi.length)));
          hwBox.appendChild(hwH);
          var names = hwi.map(function (x) { return SUBJN[x.subject] || x.subject || 'واجب'; });
          hwBox.appendChild(el('div', 'b2-hw-s', names.join(' · ')));
          var body0 = String((hwi[0] && hwi[0].body) || '').trim();
          if (body0) hwBox.appendChild(el('div', 'b2-hw-b', body0.slice(0, 70)));
          var hwGo = el('a', 'b2-hw-go', 'افتح الواجب');
          hwGo.href = '#/hw/' + HW.encode(hw0);
          hwBox.appendChild(hwGo);
          s.appendChild(hwBox);
        }
      }
    } catch (e) {}

    /* ٤ خانات تعلّم */
    var cells = el('div', 'b2-cells');
    [
      /* v973: كانت رسمة مستطيل فاضي — بقت كتاب مفتوح واضح */
      { href: '#/ar', cls: 'c-green', t: 'حروفي', svg: '<path d="M12 7v13"/><path d="M3 18.5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1h4.5A3.5 3.5 0 0 1 11 7a3.5 3.5 0 0 1 3.5-3.5H19a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-5a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>' },
      /* v973: كانت «#» — بقت معداد */
      { href: '#/num', cls: 'c-blue', t: 'أرقامي', svg: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17"/><path d="M3.5 14.5h17"/><circle cx="8" cy="10" r="1"/><circle cx="14" cy="14.5" r="1"/>' },
      { href: '#/revision/quran', cls: 'c-teal', t: 'قرآن', svg: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M8 7.5h8M8 11h8M8 14.5h5"/>' },
      { href: '#/hikayat', cls: 'c-gold', t: 'أنشطة', svg: '<rect x="3" y="4" width="18" height="16" rx="3.5"/><path d="M7.5 9.5h3M9 8v3M14.5 9.5h3M7.5 15h3M14.5 15h3"/>' },
      /* v979: واجب النهاردة — نفس مكوّن الخلية بالحرف (نفس الأيقونة والحشو والحجم)،
         بس بتاخد الصف كله عشان العنوان طويل. مش تصميم جديد. */
      { href: '#/parents', cls: 'c-purple span-all', t: 'واجب النهاردة', svg: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>' }
    ].forEach(function (c) {
      var a = el('a', 'b2-cell ' + c.cls);
      a.href = c.href;
      a.innerHTML = '<span class="b2-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" ' +
        'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + c.svg + '</svg></span>' +
        '<span class="b2-cl">' + c.t + '</span>';
      cells.appendChild(a);
    });
    s.appendChild(cells);

    /* v981: شريط التقدّم — «حروفي: ٣ من ٢٨» + «تابع من حيث وقفت».
       كل رقم من حالة الطفل الحقيقية: learned['ar_<حرف>'] وعدد حروف المستوى. */
    (function progressCard() {
      try {
        var lv = levelById(state.curLevel);
        var book = null;
        if (lv) {
          (lv.subjects || []).forEach(function (su) {
            (su.books || []).forEach(function (bk) { if (!book && /letters$/.test(bk.id) && bk.lessons && bk.lessons.length) book = bk; });
          });
        }
        if (!book) return;
        var letters = book.lessons.filter(function (L) { return L && L.letter; });
        if (!letters.length) return;
        /* v985: العدّاد كان بيقرا state.learned['ar_<حرف>'] بس، والدرس بيكتب
           state.learned['dars_<معرّف الدرس>'] + rodaty_done_<طفل>__<معرّف>.
           فالمفتاحين ماكانوش بيتقابلوا والشريط بيفضل «٠ من ٨» بعد درس كامل (مقيس). */
        var _doneIds = {};
        try {
          Object.keys(state.learned || {}).forEach(function (k) {
            if (k.indexOf('dars_') === 0) _doneIds[k.slice(5)] = 1; else _doneIds[k] = 1;
          });
        } catch (eDl) {}
        try {
          for (var _di = 0; _di < localStorage.length; _di++) {
            var _dk = localStorage.key(_di) || '';
            var _dm = /^rodaty_done_.*?__(.+)$/.exec(_dk);
            if (_dm) _doneIds[_dm[1]] = 1;
          }
        } catch (eDs) {}
        var _isLearned = function (L) {
          if (!L) return false;
          if (state.learned && state.learned['ar_' + L.letter]) return true;
          return !!(L.id && _doneIds[L.id]);
        };
        var learned = 0;
        letters.forEach(function (L) { if (_isLearned(L)) learned++; });
        var total = letters.length;
        var pct = Math.max(0, Math.min(100, Math.round(learned * 100 / total)));

        /* آخر درس مفتوح: آخر درس اتفتح، وإلا أول حرف لسه مااتعلمش، وإلا الأول */
        var idx = 0;
        if (state.lastLesson && state.lastLesson.book === book.id && typeof state.lastLesson.idx === 'number') idx = state.lastLesson.idx;
        else {
          for (var i = 0; i < book.lessons.length; i++) { if (!_isLearned(book.lessons[i])) { idx = i; break; } }
        }
        var started = learned > 0 || !!(state.lastLesson && state.lastLesson.book);

        var card = el('a', 'hw-progress');
        card.href = '#/dars/' + book.id + '/' + idx;
        card.innerHTML =
          '<span class="hwp-top"><span class="hwp-l">حروفي: <b>' + txt(learned) + ' من ' + txt(total) + '</b></span>' +
          '<span class="hwp-cta">' + (started ? 'تابع من حيث وقفت' : 'ابدأ أول درس') + '</span></span>' +
          '<span class="hwp-bar"><span class="hwp-fill" style="width:' + pct + '%"></span></span>';
        s.appendChild(card);
      } catch (e) {}
    })();

    /* النجوم: نقراها من مفتاح الطفل المحفوظ قبل الرسم (نفس مصدر الهيدر) */
    try { if (window.starsSync) { starsSync(); stars = Number((window.App && App.state && App.state.stars) || stars || 0); } } catch (eSt) {}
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
