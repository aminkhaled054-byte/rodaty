/* مدخل الطفل: لو الجهاز مش متسجّل بكود طفل، بنسأل مرة واحدة:
   «عندك كود من الحضانة؟» — ولو لأ، الطفل بيكمّل عادي (الدروس والألعاب من غير حساب). */
(function () {
  if (!window.KidHW) return;
  var GUEST = 'rodaty.srv.guest';
  function guest() { try { return localStorage.getItem(GUEST) === '1'; } catch (e) { return false; } }
  function beGuest() { try { localStorage.setItem(GUEST, '1'); } catch (e) {} }
  function api(path, body) {
    return fetch(KidHW.base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, json: j }; }); });
  }
  function panel() {
    var wrap = document.createElement('div');
    wrap.id = 'kid-entry';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(59,50,38,.35);display:flex;align-items:flex-end';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%;background:#FFFDF8;border-radius:22px 22px 0 0;padding:18px 16px 22px;font-family:inherit;box-shadow:0 -8px 24px rgba(0,0,0,.12)';
    var h = document.createElement('div');
    h.textContent = 'عندك كود من الحضانة؟';
    h.style.cssText = 'font-size:19px;font-weight:900;color:#3B3226;margin-bottom:4px;text-align:right';
    var sub = document.createElement('div');
    sub.textContent = 'اكتب كود الطفل اللي الحضانة بعتته، وهتشوف واجب النهاردة ونتايجك.';
    sub.style.cssText = 'font-size:13px;color:#8A7F6B;font-weight:700;margin-bottom:12px;text-align:right;line-height:1.4';
    var inp = document.createElement('input');
    inp.placeholder = 'CH-XXXXXX';
    inp.autocapitalize = 'characters';
    inp.style.cssText = 'width:100%;box-sizing:border-box;font-family:inherit;font-size:17px;font-weight:800;letter-spacing:1px;' +
      'text-align:center;background:#FFF;border:1.5px solid #E4D8C3;border-radius:14px;padding:12px;margin-bottom:8px;direction:ltr';
    var msg = document.createElement('div');
    msg.style.cssText = 'font-size:13px;font-weight:800;color:#B3261E;min-height:18px;margin-bottom:6px;text-align:right';
    var go = document.createElement('button');
    go.type = 'button';
    go.textContent = 'دخول';
    go.style.cssText = 'width:100%;font-family:inherit;font-size:16px;font-weight:900;background:#0F766E;color:#fff;border:0;' +
      'border-radius:14px;padding:13px;margin-bottom:8px';
    var busy = false;      /* R9: طلب واحد بس — مفيش POST مكرر */
    function showError(text) {
      msg.textContent = text;
      try { if (window.Warn) { Warn.show({ text: text }); Warn.shake(inp); } } catch (e) {}
      if (window.Haptic) Haptic.err();
      if (window.ApiError) { try { ApiError.show(text, function () { go.onclick(); }); } catch (e) {} }
      go.textContent = 'جرّب تاني';
    }
    /* كود طفل من لوحة المديرة المحلية (نفس الجهاز، مفيش سيرفر) */
    function localLookup(code) {
      try {
        var d = JSON.parse(localStorage.getItem('rodaty.mgr.v1') || 'null');
        if (!d || !d.children) return null;
        var k = d.children.filter(function (c) { return String(c.code || '').toUpperCase() === code; })[0];
        if (!k) return null;
        return { id: k.id, name: k.name, level: k.level || 'pre' };
      } catch (e) { return null; }
    }
    go.onclick = function () {
      if (busy) return;
      var code = String(inp.value || '').trim().toUpperCase();
      msg.textContent = '';
      if (!code) { msg.textContent = 'اكتب الكود الأول'; if (window.Haptic) Haptic.err(); return; }
      busy = true;
      go.disabled = true;
      api('/api/child/login', { code: code }).then(function (r) {
        busy = false;
        go.disabled = false;
        if (r.status >= 500) { showError('السيرفر مش متاح دلوقتي — جرّب تاني بعد شوية'); return; }
        if (r.status === 429) { showError('محاولات كتير — استنى دقيقة وجرّب تاني'); return; }
        if (r.status !== 200 || !r.json.token) {
          /* مفيش سيرفر (وضع محلي): الكود اللي المديرة طلعته متخزّن على نفس
             الجهاز. من غير الفل باك ده الكود بيطلع ومحدش يقدر يستخدمه. */
          var localKid = localLookup(code);
          if (localKid) {
            try { KidHW.save({ kid: code }); } catch (eLS1) {}
            try { applyChild(localKid, code); } catch (eLS2) {}
            if (window.Haptic) Haptic.ok();
            wrap.remove();
            try { KidHW.refresh().then(function () { goHome(); }).catch(function () { goHome(); }); } catch (eLS3) { goHome(); }
            return;
          }
          /* R9: رسالة واضحة + نفضل على شاشة الإدخال (مفيش رجوع للترحيب) */
          showError('الكود ده مش موجود — اتأكد من الكود أو كلّم المعلمة');
          try { inp.focus(); inp.select(); } catch (e) {}
          return;
        }
        KidHW.save({ kid: code });
        /* الصف من السيرفر: من غير كده كل فلترة الصف بتتحسب على null */
        try {
          var ch = (r.json && r.json.child) || null;
          if (ch) { applyChild(ch, code); }
        } catch (e) {}
        if (window.Haptic) Haptic.ok();
        wrap.remove();
        /* بعد ما الواجب يتخزن لازم الشاشة تترسم تاني — من غير كده الكارت مش بيظهر
           غير لما الطفل يغيّر تاب ويرجع */
        try {
          KidHW.refresh().then(function () { goHome(); }).catch(function () { goHome(); });
        } catch (e) { goHome(); }
      }).catch(function () {
        go.disabled = false;
        /* مفيش سيرفر خالص (fetch فشل): نفس فل باك الكود المحلي */
        var lk = localLookup(code);
        if (lk) {
          try { KidHW.save({ kid: code }); } catch (eL1) {}
          try { applyChild(lk, code); } catch (eL2) {}
          if (window.Haptic) Haptic.ok();
          wrap.remove();
          try { KidHW.refresh().then(function () { goHome(); }).catch(function () { goHome(); }); } catch (eL3) { goHome(); }
          return;
        }
        msg.textContent = 'مش قادر أوصل للسيرفر — جرّب تاني';
        if (window.ApiError) ApiError.show('مش قادر أوصل للسيرفر — جرّب تاني', function () { go.onclick(); });
      });
    };
    var skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'مش عندي كود — جرّب من غير تسجيل';
    skip.style.cssText = 'width:100%;min-height:44px;font-family:inherit;font-size:14px;font-weight:800;background:none;border:0;color:#8A7F6B;padding:10px 6px';
    skip.onclick = function () { beGuest(); wrap.remove(); };
    card.appendChild(h); card.appendChild(sub); card.appendChild(inp); card.appendChild(msg);
    card.appendChild(go); card.appendChild(skip);
    wrap.appendChild(card);
    return wrap;
  }
  /* بعد الدخول: الرئيسية ترسم فورًا — مش بنستنى الراوتر */
  function goHome() {
    try {
      if (window.App && App.state && App.state.name && window.KidProfile && KidProfile.has && !KidProfile.has()) {
        KidProfile.set('hamza', App.state.name, null);
      }
    } catch (e) {}
    try { location.hash = '#/home'; } catch (e) {}
    try { if (App.go) App.go('#/home'); } catch (e) {}
    try { if (App.render) App.render(); } catch (e) {}
    setTimeout(function () { try { if (App.render) App.render(); } catch (e) {} }, 120);
  }

  function maybe() {
    try {
      if (KidHW.cfg() && KidHW.cfg().kid) return;      /* متسجّل بكود طفل */
      if (KidHW.cfg() && KidHW.cfg().nursery) return;  /* داخل بكود الحضانة */
      if (guest()) return;                              /* اختار «من غير تسجيل» قبل كده */
      try { if (window.KidProfile && KidProfile.has && KidProfile.has()) return; } catch (e1) {}
      try { if (window.App && App.state && App.state.name) return; } catch (e2) {}
      if (document.getElementById('kid-entry')) return;
      /* شاشة الترحيب (#/welcome) والرئيسية بس — ما يغطّيش درس أو شاشة كتابة.
         التطبيق بيفتح على #/welcome، فقبل كده البانل مكانش بيظهر خالص. */
      var h = location.hash || '#/home';
      if (h !== '#/home' && h !== '' && h !== '#/welcome') return;
      document.body.appendChild(panel());
    } catch (e) {}
  }
  /* ---------- مزامنة صف الطفل من السيرفر في كل الطرق ----------
     كود في اللينك (?kid=) أو كود متخزن على الجهاز: الصف والاسم والقاعة بتيجي من السيرفر،
     والبروفايل القديم ما يغلبش الكود الجديد. */
  var SYNCED = 'rodaty.srv.synced';
  /* الصف جاي من السيرفر بصيغ مختلفة ('KG1' / 'kg1' / اسم الفصل «كيجي ١») —
     أي حاجة مش مفهومة كانت بتوقع الطفل على «تمهيدي». */
  function normLevel(v) {
    var s = String(v || '').toLowerCase().trim();
    if (!s) return '';
    if (/kg2|كيجي\s*٢|كيجي\s*2/.test(s)) return 'kg2';
    if (/kg1|كيجي\s*١|كيجي\s*1/.test(s)) return 'kg1';
    if (/pre|تمهيدي/.test(s)) return 'pre';
    return '';
  }
  function applyChild(ch, code) {
    if (!ch || !window.App || !App.state) return;
    var lv = normLevel(ch.level) || normLevel(ch.grade) || normLevel(ch.class_name) || 'pre';
    var nm = ch.name ? String(ch.name) : '';
    /* اسم الطفل من الكود بيتحفظ في بروفايل الطفل مرة واحدة — مفيش سؤال اسم في كل درس */
    try {
      if (nm) {
        if (window.KidProfile && KidProfile.has && !KidProfile.has()) KidProfile.set('hamza', nm, null);
        try { localStorage.setItem('hamza.student.name', nm); localStorage.setItem('hamza.student.asked', '1'); } catch (e2) {}
      }
    } catch (e) {}
    var same = (App.state.grade === lv && App.state.curLevel === lv && (!nm || App.state.name === nm));
    if (same) { try { localStorage.setItem(SYNCED, code + '|' + lv); } catch (e) {} return; }   /* مفيش تغيير = مفيش حفظ ولا رندر */
    App.state.grade = lv;
    App.state.curLevel = lv;
    if (nm) App.state.name = nm;
    try { App.save(); } catch (e) {}
    try { if (window.KidSwitch && KidSwitch.list) KidSwitch.list(); } catch (e) {}
    /* النجوم بقت بتتقرا بسكوب البروفايل — مفيش قراءة من مفتاح الكود */
    try { if (App.render) App.render(); } catch (e) {}
    try { localStorage.setItem(SYNCED, code + '|' + lv); } catch (e) {}
  }
  var syncing = false, syncOff = false;
  function syncChild(force) {
    if (syncing || syncOff) return;                 /* حاجز إعادة الدخول */
    try {
      var c = (window.KidHW && KidHW.cfg) ? KidHW.cfg() : null;
      if (!c || !c.kid) { try { localStorage.removeItem(SYNCED); } catch (e) {} return; }
      var code = String(c.kid).toUpperCase();
      var prev = '';
      try { prev = localStorage.getItem(SYNCED) || ''; } catch (e) {}
      if (!force && prev.indexOf(code + '|') === 0 && App.state && App.state.grade) return;
      syncing = true;
      api('/api/child/login', { code: code }).then(function (r) {
        if (r.status !== 200 || !r.json || !r.json.child) return;
        applyChild(r.json.child, code);
      }).catch(function () {}).then(function () { syncing = false; });
    } catch (e) {}
  }
  window.KidSync = syncChild;
  window.KidSyncStop = function () { syncOff = true; syncing = false; try { localStorage.removeItem(SYNCED); } catch (e) {} };
  window.KidSyncStart = function () { syncOff = false; };

  /* البانل كان بيتشال لما شاشة الترحيب تعيد الرسم — الطفل ممكن يشوفه بيختفي وهو بيكتب.
     بنعيد نحاول كذا مرة، وبنراقب الـbody: لو اتشال وإحنا لسه مؤهّلين، بنرجّعه. */
  function maybeLoop() {
    [1200, 2000, 3200, 5000, 8000].forEach(function (d) { setTimeout(maybe, d); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybeLoop);
  else maybeLoop();
  try {
    var _mo = new MutationObserver(function () {
      try {
        if (document.getElementById('kid-entry')) return;
        maybe();
      } catch (e) {}
    });
    _mo.observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setTimeout(function () { syncChild(false); }, 1600);
  setTimeout(function () { syncChild(false); }, 4000);   /* محاولة تانية لو الأولى فشلت — ومفيش حفظ لو مفيش تغيير */
  window.addEventListener('hashchange', function () {
    try {
      var e = document.getElementById('kid-entry');
      var h = location.hash || '#/home';
      if (e && h !== '#/home' && h !== '' && h !== '#/welcome') e.remove();
    } catch (err) {}
  });
})();
