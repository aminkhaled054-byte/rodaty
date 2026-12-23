/* عالم حمزة — شخصية المستوى اللي بتشجّع (منفصلة عن ماسكوت «نجّوم»)
   تمهيدي → سجدة · KG1 → تسنيم · KG2 → حمزة (قرار المالك ٢٢/١٢)
   **سطر مدح محجوز**: الشخصية الصغيرة + النص، جوّه كارت الخطوة وفي التدفّق
   العادي. مفيش أي عنصر عايم/absolute للمدح — قرار المالك ٢٢/١٢:
   كل تحريك للفقاعة العايمة كان بيغطي حاجة، فالحل إلغاء الطفو نفسه. */
(function () {
  /* أمين حدّد المابنج: تمهيدي = سجدة · KG1 = تسنيم · KG2 = حمزة */
  var SPR = {
    pre: 'assets/puppet/school/sajda-512.webp',
    kg1: 'assets/puppet/school/tasneem-512.webp',
    kg2: 'assets/puppet/school/hamza-512.webp'
  };
  var VOICE = { pre: 'sagda', kg1: 'tasneem', kg2: 'hamza' };
  var USE_CHARACTER_VOICE = false;   /* لما تسجيلات الأصوات توصل: true */
  var hideT = null, hideT2 = null;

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

  /* شاشة فيها مدح مكتوب أصلًا (الاختبار/اللعبة/البطاقة الفاصلة) ⇒ مفيش سطر تاني */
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

  function visibleStepCard() {
    try {
      var cards = Array.prototype.slice.call(document.querySelectorAll('.step-card'));
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (!c.offsetParent) continue;
        var r = c.getBoundingClientRect();
        if (r.width > 60 && r.height > 40 && r.bottom > 0 && r.top < window.innerHeight) return c;
      }
    } catch (e) {}
    return null;
  }

  /* الشاشات اللي فيها مدح مكتوب (اختبار/لعبة/بطاقة): الأفاتار بيقعد جوّه
     سطر المدح نفسه، جوّه الكارت — مش عنصر عايم ومش سطر جديد. */
  function praiseHost() {
    var sel = ['.ts-fb', '.ts-praise', '.br-praise', '.cel-praise'];
    for (var i = 0; i < sel.length; i++) {
      var e = document.querySelector(sel[i]);
      if (e && e.offsetParent && String(e.textContent || '').trim().length > 2) return e;
    }
    return null;
  }

  function faceInto(host, lv) {
    try {
      Array.prototype.forEach.call(host.querySelectorAll('.lk-face'), function (x) {
        if (x.parentNode) x.parentNode.removeChild(x);
      });
      var img = document.createElement('img');
      img.className = 'lk-face'; img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.src = SPR[lv];
      host.insertBefore(img, host.firstChild);
      host.classList.add('has-face');
    } catch (e) {}
  }

  function clearRow() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.lk-praise'), function (r) {
        if (r.parentNode) r.parentNode.removeChild(r);
      });
    } catch (e) {}
  }

  function praiseRow(card, lv, text) {
    var row = document.createElement('div');
    row.className = 'lk-praise';
    row.setAttribute('role', 'status');
    var img = document.createElement('img');
    img.className = 'lk-face'; img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    /* v1010: قواعد الصور العامة في الشاشة (`.screen img{max-width:100%;height:auto}`)
       كانت بتكبّر وش الشخصية لـ٣٢٢×٤٢٩ وتزوق سطر المدح برّه الكارت وتحت الشاشة.
       المقاس هنا inline عشان محدش يتغلّب عليه. */
    try {
      img.style.setProperty('width', '52px', 'important');
      img.style.setProperty('height', '52px', 'important');
      img.style.setProperty('flex', '0 0 52px', 'important');
      img.style.setProperty('max-width', '52px', 'important');
      img.style.setProperty('max-height', '52px', 'important');
      img.style.setProperty('object-fit', 'cover', 'important');
    } catch (eLk) {}
    img.src = SPR[lv];
    var sp = document.createElement('span');
    sp.className = 'lk-say';
    sp.textContent = text || '';
    row.appendChild(img); row.appendChild(sp);
    card.appendChild(row);
    return row;
  }

  function show(opts) {
    var lv = level();
    var host = praiseHost();
    if (host) {                                   /* سطر مدح مكتوب ⇒ الأفاتار جوّاه */
      if (USE_CHARACTER_VOICE) {
        var hi = (opts && opts.n) || 1;
        try { if (window.Voice) Voice.play('praise-' + hi + '-' + VOICE[lv]); } catch (e) {}
      }
      faceInto(host, lv);
      clearTimeout(hideT);
      hideT = setTimeout(function () { faceInto(host, lv); }, 0);
      return;
    }
    if (praiseAlreadyThere()) { clearRow(); return; }
    var card = visibleStepCard();
    if (!card) { clearRow(); return; }
    if (USE_CHARACTER_VOICE) {
      var idx = (opts && opts.n) || 1;
      try { if (window.Voice) Voice.play('praise-' + idx + '-' + VOICE[lv]); } catch (e) {}
    }
    clearRow();                                  /* سطر واحد بس في الشاشة */
    var row = praiseRow(card, lv, (opts && opts.text) || '');
    /* السطر آخر الكارت، ولو الكارت أطول من الشاشة بيقع تحت شريط «التالي»
       الثابت. بنزوّم الحاوية لمقدار اللي هو مغطّي — من غير أي position. */
    try {
      var foot = document.querySelector('.steps-next');
      var ftop = foot ? foot.getBoundingClientRect().top : window.innerHeight;
      var rr = row.getBoundingClientRect();
      var over = rr.bottom - (ftop - 8);
      if (over > 0) {
        var sc = row.closest('.steps-body') || row.closest('.steps') || row.parentNode;
        while (sc && sc !== document.body && sc.scrollHeight <= sc.clientHeight + 2) sc = sc.parentNode;
        if (sc && sc.scrollTop !== undefined) sc.scrollTop += over;
      }
    } catch (eSc) {}
    /* v1014: rAF كان بيعتمد على إن التاب ظاهر — في تاب متعطّل/muted الكلاس
       مبيتضافش أبدًا فالسطر بيفضل opacity:0 للأبد. بنعمل reflow ونضيفه فورًا. */
    try { void row.offsetWidth; } catch (eRW) {}
    row.classList.add('is-on');
    clearTimeout(hideT); clearTimeout(hideT2);
    hideT = setTimeout(function () {
      row.classList.remove('is-on');
      /* v1014: بعد الـ٣ث كان السطر بيفضل في الـDOM بـopacity:0 (عنصر شبح
         بيظهر في أي فحص ومش شغال). بنشيله بعد التلاشي. */
      hideT2 = setTimeout(function () { try { if (row.parentNode) row.parentNode.removeChild(row); } catch (eG) {} }, 320);
    }, 3000);
  }

  function hide() {
    clearRow();
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.has-face .lk-face'), function (x) {
        if (x.parentNode) x.parentNode.removeChild(x);
      });
      Array.prototype.forEach.call(document.querySelectorAll('.has-face'), function (h) { h.classList.remove('has-face'); });
    } catch (e) {}
  }
  function park() { /* مفيش شخصية عايمة — الشخصية بتظهر في سطر المدح بس */ }
  function unpark() {}
  function syncMode() { /* مفيش وضع عايم */ }

  window.LevelKid = {
    show: show, hide: hide, park: park, unpark: unpark, syncMode: syncMode,
    level: level, voice: VOICE, characterKey: level,
    sprite: function () { return SPR[level()]; },
    useCharacterVoice: function (v) { USE_CHARACTER_VOICE = !!v; }
  };
})();
