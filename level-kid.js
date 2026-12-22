/* عالم حمزة — شخصية المستوى اللي بتشجّع (منفصلة عن ماسكوت «نجّوم»)
   تمهيدي → تسنيم · KG1 → سجدة · KG2 → حمزة
   بتظهر وقت المدح بس: فيد إن → بتتكلم → ٣ ثواني → فيد أوت. الحافة، مش في النص. */
(function () {
  /* أمين حدّد المابنج: تمهيدي = سجدة · KG1 = تسنيم · KG2 = حمزة */
  var SPR = {
    pre: 'assets/puppet/school/sajda-512.webp',
    kg1: 'assets/puppet/school/tasneem-512.webp',
    kg2: 'assets/puppet/school/hamza-512.webp'
  };
  var VOICE = { pre: 'sagda', kg1: 'tasneem', kg2: 'hamza' };
  var USE_CHARACTER_VOICE = false;   /* لما تسجيلات الأصوات توصل: true */
  var box = null, bub = null, hideT = null;

  function level() {
    /* ١) الدرس المفتوح نفسه هو الأدق (المسار فيه مستوى الدرس) */
    try {
      var h = String(location.hash || '');
      if (/\/dars\/kg2[-/]/.test(h) || /kg2/i.test(h)) return 'kg2';
      if (/\/dars\/kg1[-/]/.test(h) || /kg1/i.test(h)) return 'kg1';
      if (/\/dars\/pre[-/]/.test(h) || /\/dars\/pre/i.test(h)) return 'pre';
    } catch (e) {}
    /* ٢) بعد كده المستوى الحالي في حالة التطبيق */
    try {
      var st = (window.App && App.state) || {};
      var lv = String(st.curLevel || st.level || '').toLowerCase();
      if (/kg2/.test(lv)) return 'kg2';
      if (/kg1/.test(lv)) return 'kg1';
      if (/pre|تمهيد/.test(lv)) return 'pre';
    } catch (e) {}
    return 'pre';
  }
  function rectOf(el) { try { return el.getBoundingClientRect(); } catch (e) { return null; } }
  /* الشخصية بتقعد في ركن فاضي فعلًا: فوق التاب بار يمين أو شمال، وإلا ركن فوق */
  function place() {
    if (!box) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var wide = vw >= 380;
    var w = wide ? 84 : 64, h = wide ? 112 : 80;
    var tabs = rectOf(document.querySelector('#tabs'));
    var head = rectOf(document.querySelector('header'));
    var headBottom = head ? head.bottom : 56;
    /* التاب بار مخفي في وضع اللعبة: نستخدم آخر الشاشة كمرجع */
    var tabTop = (tabs && tabs.width > 4) ? tabs.top : vh - 8;
    /* في وضع اللعبة لوحة اللعبة بتملا الشاشة: نشوف الشريط الفاضي تحت اللوحة */
    var eng = rectOf(document.querySelector('.eng'));
    if (eng && eng.height > 40) {
      var strip = tabTop - eng.bottom;
      if (strip < h + 6) {
        h = Math.max(44, Math.floor(strip - 10));
        w = Math.round(h * 0.75);
      }
      box.style.width = w + 'px'; box.style.height = h + 'px';
      /* الشخصية تحت خالص عشان الفقاعة فوق راسها تلاقي مكان بين اللوحة والراس */
      var top = Math.max(eng.bottom + 4, tabTop - h - 6);
      box.style.left = '10px'; box.style.top = Math.round(Math.max(headBottom + 4, top)) + 'px'; box.style.bottom = 'auto';
      return;
    }
    box.style.width = w + 'px'; box.style.height = h + 'px';
    /* الترتيب: فوق الشريط السفلي في النص الأول (أقرب للكارت اللي اتحل)،
       وبعدها الأركان. قبل كده كان الركن الشمال الأول فالبابل يبان بعيد عن الكلام. */
    var cands = [
      { left: Math.max(8, Math.round((vw - w) / 2)), top: tabTop - h - 8 },
      { left: 10,           top: tabTop - h - 8 },
      { left: vw - w - 6,   top: tabTop - h - 8 },
      { left: 6,            top: headBottom + 6 },
      { left: vw - w - 6,   top: headBottom + 6 }
    ];
    var list = blockers();
    box.style.left = '0px'; box.style.top = '0px'; box.style.bottom = 'auto';
    var pick = null;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var r4 = { left: c.left, top: c.top, right: c.left + w, bottom: c.top + h };
      if (r4.top < 8 || r4.bottom > vh - 8) continue;
      if (!hits(r4, list)) { pick = c; break; }
    }
    if (!pick) {
      /* مفيش مكان فاضي: بدل ما نرميها في الركن (كانت بتطلع نصها بره الشاشة
         وفوق الماسكوت)، بنوسّطها أفقيًا فوق الشريط السفلي. */
      pick = {
        left: Math.max(8, Math.round((vw - w) / 2)),
        top: Math.max(8, Math.min(tabTop - h - 8, Math.round(headBottom + 10)))
      };
    }
    /* حارس أخير: الفقاعة ما تطلعش بره الشاشة */
    var _l = Math.max(8, Math.min(vw - w - 8, Math.round(pick.left)));
    var _t = Math.max(8, Math.min(vh - h - 8, Math.round(pick.top)));
    box.style.left = _l + 'px';
    box.style.top = _t + 'px';
  }
  function ensure() {
    if (!bub) {
      bub = document.createElement('div');
      bub.className = 'lk-bubble';
      bub.setAttribute('role', 'status');
      document.body.appendChild(bub);
    }
    if (box) return box;
    box = document.createElement('img');
    box.className = 'level-kid';
    box.alt = ''; box.setAttribute('aria-hidden', 'true');
    document.body.appendChild(box);
    return box;
  }
  /* الفقاعة بتتحط جنب الشخصية في أول مكان فاضي فعلًا — مش توست عائم */
  function blockers() {
    var sel = ['.steps-next', '.mic-round', '.mic-skip', '#tabs', 'header', '#topbar', '.ts-top', '.mic-card', '.blk-kid', '.sa-ch', '.tp-card', '.listen-big', '.lhero',
               /* اختيارات الاختبار واللعبة: المدح كان بيركب فوقها على ١٥١٢ */
               '.ts-opt', '.ts-tiles', '.opt', '.opts', '.br-game-card', '.ts-q', '.balloon', '.ts-fb', '.lk-bubble'];
    var out = [];
    sel.forEach(function (q) {
      Array.prototype.forEach.call(document.querySelectorAll(q), function (e) {
        if (e === bub) return;                       /* الفقاعة ما تعتبرش نفسها عقبة */
        /* العناصر المثبّتة (position:fixed) زي شريط التنقل مالهاش offsetParent —
           كانت بتتشال من القايمة، فالفقاعة كانت تقعد فوق التاب بار وتغطيه. */
        if (!e.offsetParent && q !== 'header' && q !== '#topbar' && q !== '.ts-top' && q !== '#tabs') {
          try { if (getComputedStyle(e).position !== 'fixed') return; } catch (eFx) { return; }
        }
        var r = e.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) out.push(r);
      });
    });
    return out;
  }
  function hits(r, list) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var ox = Math.min(r.right, b.right) - Math.max(r.left, b.left);
      var oy = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
      if (ox > 2 && oy > 2) return true;
    }
    return false;
  }
  /* كارت المحتوى اللي الفقاعة لازم تقعد جوّه (كارت السؤال في الاختبار).
     أمين ٢٢/١٢: «جوّه الكارت بمسافة ١٢px من الحرف — مش طالعة بره». */
  function cardBox() {
    var qs = ['.ts-q', '.ts-cel', '.mic-card', '.tp-card'];
    for (var i = 0; i < qs.length; i++) {
      var e = document.querySelector(qs[i]);
      if (!e) continue;
      var rr = e.getBoundingClientRect();
      if (rr.width > 80 && rr.height > 40) return rr;
    }
    return null;
  }
  function clampInCard(left, top, bw, bh) {
    var c = cardBox();
    if (!c) return left;
    if (!(top + bh > c.top + 2 && top < c.bottom - 2)) return left;   /* مش في نفس الشريط الرأسي */
    /* نصلّح بس لما الفقاعة بتعدّي حرف الكارت (داخل/خارج). لو هي أصلًا بره
       الكارت خالص (شاشة عريضة والكارت في النص) تفضل جنب الشخصية زي ما هي. */
    var straddle = (left < c.left && left + bw > c.left + 2) || (left < c.right - 2 && left + bw > c.right);
    if (!straddle) return left;
    var minL = c.left + 12, maxL = c.right - 12 - bw;
    if (maxL < minL) return Math.round(minL);
    return Math.round(Math.max(minL, Math.min(left, maxL)));
  }
  function placeBubble() {
    if (!box || !bub) return;
    var r = box.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    bub.classList.remove('on-side', 'on-top', 'on-bottom');
    bub.style.left = '0px'; bub.style.top = '0px'; bub.style.bottom = 'auto';
    var bw = bub.offsetWidth, bh = bub.offsetHeight || 34;
    var list = blockers();
    /* أرضية الهيدر: الفقاعة تفضل جوه مساحة الكارت، مش فوق هيدر «اختبار الحروف» */
    var hdrBottom = 0;
    try {
      ['.ts-top', 'header', '#topbar'].forEach(function (q) {
        Array.prototype.forEach.call(document.querySelectorAll(q), function (e) {
          var rr = e.getBoundingClientRect();
          if (rr.height > 4 && rr.width > 4 && rr.bottom > hdrBottom) hdrBottom = rr.bottom;
        });
      });
    } catch (eHB) {}
    var floorY = Math.round(hdrBottom) + 6;
    var mid = r.top + r.height / 2 - bh / 2;
    var cands = [
      { cls: 'on-top',    left: r.left,       top: r.top - bh - 8 },
      { cls: 'on-side',   left: r.right + 10, top: mid },
      { cls: 'on-side',   left: r.left - bw - 10, top: mid },
      { cls: 'on-bottom', left: r.left,       top: r.bottom + 10 },
      { cls: 'on-top',    left: r.right - bw, top: r.top - bh - 10 },
      { cls: 'on-bottom', left: r.right - bw, top: r.bottom + 10 }
    ];
    /* أول عمود اختيارات على الشاشة: الفقاعة ما تعدّيهوش ولا تركب عليه */
    var optLeft = null, optTop = null;
    try {
      ['.ts-opt', '.opt', '.balloon'].forEach(function (q) {
        Array.prototype.forEach.call(document.querySelectorAll(q), function (e) {
          if (!e.offsetParent) return;
          var rr = e.getBoundingClientRect();
          if (rr.width < 8 || rr.height < 8) return;
          if (optLeft === null || rr.left < optLeft) optLeft = rr.left;
          if (optTop === null || rr.top < optTop) optTop = rr.top;
        });
      });
    } catch (eOL) {}
    if (optLeft !== null) {
      var avail = Math.floor(optLeft - 12 - 8);          /* ١٢px فاصل + هامش ٨px */
      if (avail >= 120) {
        bub.style.maxWidth = avail + 'px';
        if (bw > avail) { bw = avail; }
      } else if (optTop !== null) {
        /* مساحة أقل من ١٢٠px: فوق بلوك الاختيارات بدل ما تركب عليه */
        bub.style.maxWidth = 'min(300px, calc(100vw - 24px))';
        bub.classList.add('on-top');
        var _t1 = Math.round(Math.max(floorY, optTop - bh - 10));
        var _w1 = bub.offsetWidth || bw;
        bub.style.left = clampInCard(Math.max(8, Math.min(r.left, vw - _w1 - 8)), _t1, _w1, bh) + 'px';
        bub.style.top = _t1 + 'px';
        return;
      }
    }
    function area(b) {
      var a = 0;
      for (var i = 0; i < list.length; i++) {
        var o = list[i];
        var ox = Math.min(b.right, o.right) - Math.max(b.left, o.left);
        var oy = Math.min(b.bottom, o.bottom) - Math.max(b.top, o.top);
        if (ox > 0 && oy > 0) a += ox * oy;
      }
      return a;
    }
    var best = null, bestA = 1e9;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var b4 = { left: c.left, top: c.top, right: c.left + bw, bottom: c.top + bh };
      var inView = b4.left >= 8 && b4.right <= vw - 8 && b4.top >= floorY && b4.bottom <= vh - 8;
      if (!inView) continue;
      var a = area(b4);
      if (a === 0) {
        bub.classList.add(c.cls);
        bub.style.left = Math.round(c.left) + 'px';
        bub.style.top = Math.round(c.top) + 'px';
        return;
      }
      if (a < bestA) { bestA = a; best = c; }
    }
    /* مفيش مكان نضيف: أقل تغطية ممكنة، ولو مفيش ولا مكان في الشاشة نحطها فوق الشخصية */
    var pick = best || { cls: 'on-top', left: Math.max(4, Math.min(r.left, vw - bw - 4)), top: Math.max(floorY, r.top - bh - 10) };
    /* حارس التغطية: لو الكاندید الأخير لسه بيركب على اختيار، نرفعه فوق أعلى
       عنصر متقاطع معاه — قاعدة واحدة تشتغل على أي مقاس بدل رقم لكل شاشة. */
    try {
      var b5 = { left: pick.left, top: pick.top, right: pick.left + bw, bottom: pick.top + bh };
      var topMost = null;
      for (var j = 0; j < list.length; j++) {
        var ob = list[j];
        var ox2 = Math.min(b5.right, ob.right) - Math.max(b5.left, ob.left);
        var oy2 = Math.min(b5.bottom, ob.bottom) - Math.max(b5.top, ob.top);
        if (ox2 > 2 && oy2 > 2) { if (topMost === null || ob.top < topMost) topMost = ob.top; }
      }
      if (topMost !== null && topMost >= floorY) {
        var nt = Math.max(floorY, Math.round(topMost - bh - 8));
        pick.top = nt; pick.cls = 'on-top';
      } else if (topMost !== null) {
        /* اللي اتغطّى هو الهيدر/التاب بار: ننزل تحته بدل ما نطلع فوقه */
        pick.top = floorY; pick.cls = 'on-top';
      }
      if (pick.top < floorY) pick.top = floorY;
    } catch (eGd) {}
    bub.classList.add(pick.cls);
    var _w2 = bub.offsetWidth || bw;
    bub.style.left = clampInCard(Math.round(pick.left), Math.round(pick.top), _w2, bh) + 'px';
    bub.style.top = Math.round(pick.top) + 'px';
  }
  /* ممنوع الفقاعة العايمة على شاشة فيها مدح مكتوب أصلًا (الاختبار/اللعبة/البطاقة):
     الطفل كان بيشوف مدحين في نفس اللحظة، والفقاعة كانت بتغطي زرار أو نص.
     قرار المالك ٢٢/١٢: الفقاعة تتشال من الشاشات المليانة خالص. */
  function praiseAlreadyThere() {
    try {
      if (document.body.classList.contains('game-mode')) return true;
      var h = String(location.hash || '');
      if (/^#\/(test|game|bridge|duel)\b/.test(h)) return true;
      var fb = document.querySelector('.ts-fb, .ts-praise, .br-praise, .cel-praise');
      if (fb && String(fb.textContent || '').trim().length > 3) return true;
    } catch (e) {}
    return false;
  }
  function show(opts) {
    if (praiseAlreadyThere()) { hide(); return; }
    var lv = level(), el = ensure();
    el.src = SPR[lv];
    place();
    if (USE_CHARACTER_VOICE) {
      var idx = (opts && opts.n) || 1;
      try { if (window.Voice) Voice.play('praise-' + idx + '-' + VOICE[lv]); } catch (e) {}
    }
    /* الترتيب مهم: نحدّد المكان الأول وبعدين نطلّعها — كانت بتظهر في مكان
       وبعدين «تزحف» لمكانها النهائي، فبتعدّي على عمود الاختيارات. */
    if (bub) { bub.classList.remove('is-on'); bub.textContent = (opts && opts.text) || ''; }
    try { place(); if (bub) placeBubble(); } catch (ePB0) {}
    el.classList.add('is-on');
    try { requestAnimationFrame(function () { if (bub) bub.classList.add('is-on'); }); } catch (ePB1) { if (bub) bub.classList.add('is-on'); }
    clearTimeout(hideT);
    hideT = setTimeout(function () {
      el.classList.remove('is-on');
      if (bub) bub.classList.remove('is-on');
    }, 3000);
  }
  function hide() { if (box) box.classList.remove('is-on'); if (bub) bub.classList.remove('is-on'); clearTimeout(hideT); }

  /* في الألعاب: حضور صغير ثابت في الحافة، وما بيلمسش أي زرار (pointer-events:none) */
  function park() {
    var el = ensure();
    el.src = SPR[level()];
    el.classList.add('is-parked');
  }
  function unpark() { if (box) box.classList.remove('is-parked'); }
  function syncMode() {
    try {
      if (document.body.classList.contains('game-mode')) park(); else unpark();
    } catch (e) {}
  }
  window.addEventListener('hashchange', function () { setTimeout(syncMode, 300); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(syncMode, 600); });
  window.addEventListener('resize', function () { if (box && box.classList.contains('is-on')) place(); });
  window.LevelKid = { show: show, hide: hide, park: park, unpark: unpark, syncMode: syncMode, level: level, voice: VOICE, characterKey: level,
    useCharacterVoice: function (v) { USE_CHARACTER_VOICE = !!v; } };
})();
