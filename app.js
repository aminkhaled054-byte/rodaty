/* عالم حمزة — قلب التطبيق: الحالة، الراوتر، الشاشات */
var App = (function () {
  var KEY = 'rodaty_v2';
  var OLDKEY = 'rodaty_v1';

  /* كل حاجة بتاعة الطفل في بروفايل لوحده — الاستخدام مشترك على نفس الموبايل */
  var store = { profiles: [], currentId: null, sound: true };

  var state = {
    stars: 0, name: '', avatar: '\uD83E\uDD81', color: 'coral', sound: true, level: 2, levels: null,
    learned: {}, plays: 0, games: {}, created: null, curLevel: 'pre', lastBook: null, lastLesson: null, grade: null, usage: null
  };

  var AVATARS = ['\uD83E\uDD81', '\uD83D\uDC30', '\uD83D\uDC3C', '\uD83E\uDD8A', '\uD83D\uDC2F',
                 '\uD83D\uDC38', '\uD83D\uDC28', '\uD83E\uDD84', '\uD83D\uDC19', '\uD83D\uDC35'];
  /* اسم الألوان ده بتاع الأفاتار. لازم اسم مختلف عن COLORS اللي في data.js
     (قايمة الألوان الحقيقية بالأسماء والـhex) — الاسم المتكرر كان بيخفيها،
     فقسم «الألوان» في شاشة أرقامي كان بيطبع undefined. */
  var AV_COLORS = ['coral', 'teal', 'sun', 'purple', 'blue', 'green'];

  function uid() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  /* الصف (grade) هو المصدر الحقيقي: بروفايل قديم من غير curLevel كان بيقع على
     «تمهيدي» بعد ريلود أوفلاين، فالمرحلة تبان غلط لنفس الطفل. */
  function levelFromGrade(g) {
    var s = String(g || '').toLowerCase();
    if (!s) return '';
    if (/kg2|كيجي\s*٢|كيجي\s*2|تمهيدي\s*٢/.test(s)) return 'kg2';
    if (/kg1|كيجي\s*١|كيجي\s*1/.test(s)) return 'kg1';
    return '';
  }
  /* آخر صف معروف على الجهاز: من مفتاح الصف، وإلا من آخر مزامنة ناجحة */
  function cachedGrade() {
    try {
      var g = levelFromGrade(localStorage.getItem('rodaty.lastGrade') || '');
      if (g) return g;
      var syn = String(localStorage.getItem('rodaty.srv.synced') || '');
      var lv = (syn.split('|')[1] || '').trim().toLowerCase();
      if (/^(pre|kg1|kg2)$/.test(lv)) return lv;
    } catch (e) {}
    return '';
  }
  function mkProfile(name, src) {
    src = src || {};
    return {
      id: uid(),
      /* v968: مفيش اسم افتراضي — البروفايل بيفضل من غير اسم لحد ما الطفل يكتبه */
      name: String(name || '').trim(),
      avatar: src.avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)],
      color: src.color || AV_COLORS[Math.floor(Math.random() * AV_COLORS.length)],
      /* بروفايل جديد بيبدأ من صفر — ممنوع يورث نجوم/تقدم من ضيف أو طفل تاني. */
      stars: 0,
      learned: {},
      plays: src.plays || 0,
      games: src.games || {},
      level: src.level || 2,
      /* الافتراضي «تمهيدي» كان بيخلّي طفل KG1 أوفلاين (grade = null) يشوف كتب التمهيدي.
         بنقرا آخر صف معروف على الجهاز قبل أي افتراض. */
      curLevel: src.curLevel || levelFromGrade(src.grade) || cachedGrade() || 'pre',
      levels: src.levels || null,
      lastBook: src.lastBook || null,
      lastLesson: src.lastLesson || null,
      grade: src.grade || null,
      usage: src.usage || null,
      created: src.created || new Date().toISOString().slice(0, 10)
    };
  }
  function profileById(id) {
    for (var i = 0; i < store.profiles.length; i++) if (store.profiles[i].id === id) return store.profiles[i];
    return null;
  }
  /* switchChild الموحّد: تبديل الطفل في مكان واحد — يوقف الصوت، يلغي مؤقتات
     الدرس، يقرا نجوم الطفل الجديد من مفتاحه، ويعيد الرسم. */
  function switchChild(id) {
    try { if (window.AudioBus && AudioBus.stopAll) AudioBus.stopAll(); } catch (e1) {}
    try { if (window.__clearAutoNext) window.__clearAutoNext(); } catch (e2) {}
    store.currentId = id || null;
    try { window.__sid = id || null; } catch (eS2) {}
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e3) {}
    state.stars = 0;                                   /* ١) صفّر قبل أي قراءة */
    if (id) { try { loadProfile(id); } catch (e4) {} }
    state.stars = 0;                                   /* ٢) تاني، بعد تحميل البروفايل */
    try { starsLoad(); } catch (e5) {}                 /* ٣) اقرا مفتاح الطفل الجديد بس */
    try { if (window.starsSync) starsSync(); } catch (e8) {}   /* ٤) ارسم الهيدر */
    try { save(); } catch (e6) {}                      /* ٥) اكتب اللي اتقرا */
    try { render(); } catch (e7) {}
    try { if (window.App && App.refreshStars) App.refreshStars(); } catch (e9) {}
    return { id: id || null, scope: childScope(), stars: state.stars };
  }

  function loadProfile(id) {
    var p = profileById(id);
    if (!p) return;
    /* «ضيف» اسم افتراضي مش اسم طفل — أمين ٢٢/١٢: الضيف اسمه «بطل» في كل مكان
       (الشريحة + المدح + الشهادة). البروفايلات المسماة ما بتتغيّرش. */
    state.name = (String(p.name || '').trim() === 'ضيف') ? 'بطل' : p.name;
    state.avatar = p.avatar;
    state.color = p.color;
    /* النجوم مصدرها مفتاح الطفل (rodaty_stars_<scope>) مش سجل البروفايل —
       السجل بيتكتب منه، مش بيتقرا. */
    state.stars = 0;
    state.learned = p.learned;
    state.plays = p.plays;
    state.games = p.games;
    state.level = p.level;
    state.curLevel = p.curLevel || levelFromGrade(p.grade) || cachedGrade() || 'pre';
    state.levels = p.levels || null;
    state.lastBook = p.lastBook;
    state.lastLesson = p.lastLesson || null;
    state.created = p.created;
    state.grade = p.grade || null;
    /* آخر صف معروف بيتحفظ على الجهاز — أوفلاين مفيش سيرفر، والصف لازم يفضل معروف */
    try { if (state.grade) localStorage.setItem('rodaty.lastGrade', String(state.grade)); } catch (eLG) {}
    state.usage = p.usage || null;
    /* تبديل الطفل: النجوم من مفتاح الطفل الجديد نفسه، مش من رقم قديم
       في البروفايل ولا من الطفل اللي قبله. والصوت بيتوقف قبل أي حاجة. */
    state.stars = 0;
    try { if (window.AudioBus && AudioBus.stopAll) AudioBus.stopAll(); } catch (eA) {}
    try { if (window.__clearAutoNext) window.__clearAutoNext(); } catch (eB) {}
    try { starsLoad(); } catch (eC) {}
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.profiles) store = o;
      }
    } catch (e) {}
    if (!store.profiles) store = { profiles: [], currentId: null, sound: true };

    /* ترحيل من النسخة القديمة (طفل واحد) */
    if (!store.profiles.length) {
      try {
        var old = JSON.parse(localStorage.getItem(OLDKEY) || 'null');
        if (old && (old.name || old.stars)) {
          var p0 = mkProfile(old.name || '', old);
          store.profiles.push(p0);
          store.currentId = p0.id;
        }
      } catch (e) {}
    }
    store.sound = store.sound !== false;
    if (store.currentId && profileById(store.currentId)) loadProfile(store.currentId);
    /* loadProfile بتصفّر state.stars وتقرا السجل — والنجوم الحقيقية في مفتاح
       الطفل. من غير السطر ده النجوم المتنقّلة كانت بتتمسح من الحالة (٤ ← ٠). */
    try { starsLoad(); } catch (eSL0) {}
    /* مفيش أي طفل محفوظ (جهاز جديد/بروفايل متصفح فاضي): التطبيق كان بيرسم
       شاشة «مين بيلعب؟» مكان أي مسار مباشر — بنعمل طفل ضيف صامت عشان
       الدرس/الاختبار/اللعبة يفتحوا عادي. */
    try {
      /* بروفايل دايمًا موجود ومحفوظ قبل أي رسم — مش بس لما القايمة فاضية،
         ومش مستنيين save() تقرر. */
      try { ensureProfile(); } catch (eEP3) {}
      /* كان هنا بروفايل «ضيف» بيتعمل قبل init() وبسكوب فاضي (من غير preset)،
         فالترحيل ماكانش بيلاقي نجوم السكوب. ensureProfile هي اللي بتعمل
         البروفايل بسكوبه الصح. */
      try { ensureProfile(); } catch (eGP0) {}
      /* الراوتر بيوقف عند شاشة «مين بيلعب؟» لحد ما تختار شخصية — المسار المباشر
         لازم يشتغل، فبنختار شخصية افتراضية لو مفيش. */
      if (window.KidProfile && KidProfile.has && !KidProfile.has()) {
        var _ch0 = (KidProfile.CHARS && KidProfile.CHARS[0]) || null;
        var _chId = _ch0 ? (typeof _ch0 === 'string' ? _ch0 : (_ch0.id || _ch0.key || _ch0.slug)) : null;
        if (_chId) { try { KidProfile.set(_chId, ''); } catch (eKP) {} }
      }
    } catch (eGP0) {}
    /* لو الصف ضاع (grade = null) ناخده من آخر مزامنة ناجحة مع السيرفر
       — البيانات دي موجودة على الجهاز أصلاً (rodaty.srv.synced = "CODE|kg1") */
    try {
      if (!state.grade) {
        var _lv = cachedGrade();
        if (_lv) { state.grade = _lv; state.curLevel = _lv; save(); }
      }
    } catch (eLv) {}
    Sound.setEnabled(store.sound);
    try { hydrateProgress(); } catch (eH) {}
  }

  /* استرجاع التقدّم من مفاتيح الخطوات بعد أي reload:
     الخطوات محفوظة لكل طفل (rodaty_steps_<CODE>__<lesson>) — بنقراها ونعتبر الدرس
     اللي عدّى خطوة على الأقل «متعلّم»، عشان الرئيسية ما ترجعش لأول درس. */
  function hydrateProgress() {
    try {
      /* نفس سكوب الخطوات (childScope) — قبل كده كان بيقرا بكود السيرفر،
         والخطوات بتتكتب بمعرّف البروفايل، فالتقدم ماكانش بيرجع بعد reload. */
      var code = (typeof childScope === 'function') ? childScope() : '';
      if (!code || code === 'guest') return 0;
      var pre = 'rodaty_steps_' + code + '__';
      var changed = false, n = 0;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf(pre) !== 0) continue;
        var id = k.slice(pre.length);
        if (!id) continue;
        /* v972: خطوة واحدة مش إتمام درس. التقدّم مايتحسبش «متعلّم» غير
           لما الدرس يخلص فعلاً (الخطوات الأربع + الجسر) — الماركر ده بيتكتب
           في awardDone بس. قبل كده مجرد فتح درس كان بيزوّد العدّاد. */
        var v = +(localStorage.getItem(k) || 0);
        var _done = false;
        try { _done = localStorage.getItem('rodaty_done_' + code + '__' + id) === '1'; } catch (eD) {}
        if (v > 0 && _done && state.learned['dars_' + id] !== true) { state.learned['dars_' + id] = true; changed = true; n++; }
      }
      if (changed) { save(); }
      return n;
    } catch (e) { return 0; }
  }

  function save() {
    var p = profileById(store.currentId);
    if (!p) {
      /* مفيش بروفايل/currentId؟ ننشئ واحد من الحالة الحالية.
         قبل كده كل save كان no-op، فالدرجة والمستوى كانوا بيضيعوا مع أول load
         والطفل كان بيقع على «تمهيدي» حتى وهو أونلاين. */
      /* الشخصيات الجاهزة (preset-*) مش بتعمل بروفايل: الهوية سكوب،
         والاسم زينة. إنشاء بروفايل هنا بينسب نجوم الطفل لبروفايل مشترك. */
      /* الشخصية الجاهزة بقى ليها بروفايل باسمها — الحماية القديمة (منع البروفايل
         للـpreset) كانت بتسيب currentId = null للأبد فالتقدّم مايتحفظش. */
      if (typeof ensureProfile === 'function' && !_ensuring) {
        try { ensureProfile(); p = profileById(store.currentId); } catch (eEP2) { p = null; }
      }
      if (!p) try {
        /* ممنوع بروفايل جديد لو فيه واحد بنفس الاسم — كان بيعمل «بَطَل» تاني
           والتطبيق يتنقل بينهم، فالنجوم والعدّاد يروحوا لطفل تاني. */
        var _nm0 = String(state.name || '').trim();
        var _dup0 = null;
        if (_nm0) {
          for (var _di = 0; _di < store.profiles.length; _di++) {
            var _q = store.profiles[_di];
            if (_q && String(_q.name || '').trim() === _nm0) { _dup0 = _q; break; }
          }
        }
        if (_dup0) { p = _dup0; }   /* ممنوع save() تغيّر الطفل — الهوية للجلسة */
        else {
          p = mkProfile(state.name || '', state);
          store.profiles.push(p);
          if (!store.currentId) store.currentId = p.id;
        }
      } catch (e0) { p = null; }
    }
    if (p) {
      p.name = state.name; p.avatar = state.avatar; p.color = state.color;
      /* النجوم بتتكتب في البروفايل بس لو البروفايل ده هو الطفل الحالي بالسكوب.
         غير كده (مثلاً preset-*) النجوم مكانها مفتاح السكوب، وممنوع تتنسب للبروفايل المشترك. */
      var _scS = (typeof childScope === 'function') ? childScope() : null;
      /* النجوم مابتقلّش أبدًا بالكتابة: لو الحالة أقل من السجل، السجل يفضل.
         (كانت الكتابة بتنزّل ٤ نجوم لصفر بعد الترحيل.) */
      if (_scS && _scS === p.id) p.stars = Math.max(+p.stars || 0, +state.stars || 0);
      p.learned = state.learned; p.plays = state.plays;
      p.games = state.games; p.level = state.level; p.curLevel = state.curLevel;
      p.levels = state.levels || null;
      p.lastBook = state.lastBook;
      p.lastLesson = state.lastLesson || null;
      p.grade = state.grade || null;
      p.usage = state.usage || null;
    }
    store.sound = state.sound !== false;
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ---- البروفايلات ---- */
  /* البروفايل كامل — للأهل بس (فيه الصف والدروس) */
  function fullProfiles() {
    return store.profiles.map(function (p) {
      return {
        id: p.id, name: p.name, avatar: p.avatar, color: p.color,
        stars: p.stars || 0, plays: p.plays || 0,
        learned: p.learned || {}, grade: p.grade || null, usage: p.usage || null,
        games: p.games || {},
        lastBook: p.lastBook || null, lastLesson: p.lastLesson || null,
        curLevel: p.curLevel || null, levels: p.levels || null, created: p.created || null
      };
    });
  }

  function profiles() {
    return store.profiles.map(function (p) {
      return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, stars: p.stars, plays: p.plays || 0 };
    });
  }
  function currentProfileId() { return store.currentId; }
  function addProfile(o) {
    o = o || {};
    save();
    var p = mkProfile(o.name, o);
    store.profiles.push(p);
    store.currentId = p.id;
    loadProfile(p.id);
    save();
    return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, stars: p.stars, grade: p.grade || null };
  }
  /* مسح قيمة مفتاح «مين يظهر على اللوحة» اللي اتشال — من الملف المخزّن مباشرة
     (مش من الستور اللي في الذاكرة، عشان ما نكتبش نسخة فاضية قبل ما التطبيق يحمّل) */
  function clearBoardFlags() {
    var n = 0;
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return 0;
      var o = JSON.parse(raw);
      if (!o || !o.profiles) return 0;
      o.profiles.forEach(function (p) { if ('board' in p) { delete p.board; n++; } });
      if (n) localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
    return n;
  }

  function switchProfile(id) {
    /* مسار واحد للتبديل: switchChild. قبل كده كان بيكرر المنطق من غير ما
       يكتب currentId في التخزين قبل loadProfile، فـstarsLoad كانت تقرا
       الطفل القديم والنجوم الغلط تتكتب في سجل الطفل الجديد. */
    if (!profileById(id)) return false;
    try { save(); } catch (e) {}
    switchChild(id);
    return true;
  }
  function exportProfile(id) {
    if (id === store.currentId) save();
    var p = profileById(id);
    if (!p) return null;
    return {
      app: 'rodaty', kind: 'profile', version: 2,
      exported: new Date().toISOString(),
      profile: {
        name: p.name, avatar: p.avatar, color: p.color, stars: p.stars,
        learned: p.learned, plays: p.plays, games: p.games,
        level: p.level, curLevel: p.curLevel, created: p.created
      }
    };
  }
  function importProfile(obj) {
    if (!obj || obj.kind !== 'profile' || !obj.profile) throw new Error('الملف مش ملف طفل من عالم حمزة');
    var src = obj.profile;
    var p = mkProfile(String(src.name || '').slice(0, 20), src);
    /* الاستيراد هو الحالة الوحيدة اللي بتاخد التقدم من الملف نفسه. */
    p.stars = src.stars || 0; p.learned = src.learned || {}; p.plays = src.plays || 0;
    p.games = src.games || {}; p.levels = src.levels || null;
    store.profiles.push(p);
    store.currentId = p.id;
    loadProfile(p.id);
    save();
    return { id: p.id, name: p.name };
  }

  function deleteProfile(id) {
    var wasCurrent = store.currentId === id;
    store.profiles = store.profiles.filter(function (p) { return p.id !== id; });
    if (wasCurrent) {
      store.currentId = store.profiles.length ? store.profiles[0].id : null;
      if (store.currentId) loadProfile(store.currentId);
    }
    save();
    return true;
  }

  function settings() { return state; }

  /* أرقام عربية-هندية في كل الواجهة (قرار المالك ٢٩/١٢): التطبيق تعليم أرقام عربية،
     والطفل في KG1 بيتعلم «١» في الدرس — فمينفعش اللعبة تحته تعرض «1».
     السبب القديم (إن «١» بتتشابه مع «٠» في خط التطبيق) اتأكد بالصور إنه مش صحيح. */
  function arNum(n) {
    /* أي رقم لاتيني جاي من الكود بيتحوّل عربي-هندي — العربي هو المعتمد */
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  /* v1007: عدد الدروس بالكلام — قرار المالك: الأصل كلام مش أرقام.
     فصحى مش عامية («ثلاثة» مش «تلاتة»): ده تطبيق منهج والطفل هيتعلم الأرقام في المدرسة بالفصحى. */
  function lessonCount(n) {
    var x = Math.abs(+n || 0);
    var one = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
    var teen = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
    var tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
    if (!x) return 'مفيش دروس';
    if (x === 1) return 'درس واحد';
    if (x === 2) return 'درسان';
    if (x <= 10) return one[x] + ' دروس';
    if (x < 20) return teen[x - 10] + ' درسًا';
    var w = tens[Math.floor(x / 10)];
    var r = x % 10;
    if (r === 1) w = 'واحد و' + w;
    else if (r === 2) w = 'اثنان و' + w;
    else if (r) w = one[r] + ' و' + w;
    return w + ' درسًا';
  }
  /* نسخة آمنة للـinnerHTML: bdi عشان الرقم مايتقلبش جوّه نص عربي */
  function numBdi(n) {
    return '<bdi dir="ltr">' + String(n == null ? '' : n) + '</bdi>';
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }

  function confetti(n) {
    var box = document.getElementById('confetti');
    var colors = ['#F2704F', '#FFC53D', '#2FB3A6', '#8E7CC3', '#FF9FB2'];
    for (var i = 0; i < n; i++) {
      var b = document.createElement('i');
      b.className = 'confetti-bit';
      b.style.left = Math.random() * 100 + '%';
      b.style.background = colors[i % colors.length];
      b.style.animationDelay = (Math.random() * 0.5) + 's';
      b.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(b);
      (function (node) { setTimeout(function () { node.remove(); }, 2400); })(b);
    }
  }

  /* ===== P0: عزل تقدّم كل طفل =====
     قبل كده المفتاح كان بيرجع لـ'rodaty_stars_local' لما مفيش كود طفل — مفتاح
     واحد للجهاز كله، فكل الأطفال بيعرضوا نفس النجوم. دلوقتي كل مفتاح مربوط
     بمعرّف البروفايل (currentProfileId) — نفس الطفل، نفس المفتاح، دايمًا. */
  /* childScope = معرّف البروفايل الثابت (p…). ممنوع الاسم: الاسم بيتغيّر،
     والعربي كان بيتمسح فيرجع 'guest' مشترك لكل الأطفال. */
  function childScope() {
    /* الترتيب الصح: البروفايل النشط (store.currentId) الأول — ده اللي بيتغيّر
       فعلاً لما تبدّل الطفل من لوحة الأبوين. الشخصية الجاهزة (preset-*) بس لو
       مفيش بروفايل خالص. rodaty_kid.who مفتاح على مستوى الجهاز وبيقدر يبقى
       قديم، فمش دليل هوية لوحده (نفس مشكلة state.name). */
    var c = '';
    /* هوية الجلسة: بتتقرا مرة واحدة عند التحميل ومحدش يغيّرها غير switchChild.
       ده بيمنع إن الطفل يتغيّر وسط الدرس (فالنجمة تروح لطفل تاني). */
    try {
      if (!window.__sid) { var _i0 = String(store.currentId || ''); if (_i0) window.__sid = _i0; }
      if (window.__sid) return String(window.__sid).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || null;
    } catch (eS) {}
    /* مصدر واحد للهوية: البروفايل النشط في الذاكرة. التخزين احتياطي بس
       (كان الأول فبقت السكوب تسبق البروفايل النشط جوّه الدرس). */
    try { c = String(store.currentId || ''); } catch (e) {}
    if (!c) { try { c = String((JSON.parse(localStorage.getItem('rodaty_v2') || 'null') || {}).currentId || ''); } catch (eLS) {} }
    if (!c) {
      try {
        var who = '';
        try { who = (JSON.parse(localStorage.getItem('rodaty_kid') || 'null') || {}).who || ''; } catch (e1) {}
        if (!who) { try { who = (window.KidProfile && KidProfile.get && (KidProfile.get() || {}).who) || ''; } catch (e2) {} }
        if (!who) { try { who = localStorage.getItem('rodaty_player') || ''; } catch (e3) {} }
        who = String(who).toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (who) c = 'preset-' + who;
      } catch (e4) {}
    }
    c = String(c).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
    return c || null;          /* مفيش سكوب → مفيش قراءة ولا كتابة (مش 'guest') */
  }
  window.childScope = childScope;
  try { window.App = window.App || {}; window.App.switchChild = switchChild; } catch (eSC) {}
  /* السكوب الخام: من غير __sid (اللي ensureProfile نفسه بيحطه) — عشان مايبقاش
     مرجع دائري لما نولّد البروفايل. */
  function rawScope() {
    var c = '';
    try { c = String(store.currentId || ''); } catch (e) {}
    if (!c) {
      try {
        var who = '';
        try { who = (JSON.parse(localStorage.getItem('rodaty_kid') || 'null') || {}).who || ''; } catch (e1) {}
        if (!who) { try { who = localStorage.getItem('rodaty_player') || ''; } catch (e2) {} }
        who = String(who).toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (who) c = 'preset-' + who;
      } catch (e3) {}
    }
    c = String(c).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
    return c || null;
  }
  /* الترحيل مرة واحدة: نجوم/تعلّم مكتوبين على مفتاح السكوب (preset-…/guest)
     بيتنقلوا للبروفايل الجديد، وبعدها المفتاح القديم يتمسح — عشان مايتنقلوش تاني
     ومايتضاعفوش. أمين كان عنده ٤ نجوم على السكوب ده. */
  var _migrating = false;
  var _ensuring = false;
  function migrateScopeOnce(prof, scope) {
    if (!prof || !scope || _migrating) return 0;
    var flag = 'rodaty_scope_migrated_v2__' + scope;
    try { if (localStorage.getItem(flag) === '1') return 0; } catch (e0) { return 0; }
    _migrating = true;
    var moved = 0;
    try {
      var sk = 'rodaty_stars_' + scope;
      var sv = +(localStorage.getItem(sk) || 0) || 0;
      if (sv > 0 && sv > (+(prof.stars || 0))) { prof.stars = sv; moved += sv; }
      var lk = 'rodaty_learned_' + scope;
      var lv = null;
      try { lv = JSON.parse(localStorage.getItem(lk) || 'null'); } catch (e1) {}
      if (lv && typeof lv === 'object') {
        prof.learned = prof.learned || {};
        Object.keys(lv).forEach(function (k) { if (lv[k] && !prof.learned[k]) { prof.learned[k] = true; moved++; } });
      }
      try { localStorage.removeItem(sk); localStorage.removeItem(lk); } catch (e2) {}
      try { localStorage.setItem(flag, '1'); } catch (e3) {}
    } catch (e4) {}
    _migrating = false;
    return moved;
  }
  /* مصدر واحد لضمان الهوية: أي طفل بيدخل، بروفايله بيتعمل ويتحفظ — قبل أي رسم
     وقبل أي نداء شبكة. الشخصية الجاهزة (preset-…) ليها بروفايل باسمها، مش ممنوعة. */
  function ensureProfile() {
    if (_ensuring) return window.__sid || null;
    _ensuring = true;
    try {
      if (store.currentId && profileById(store.currentId)) { window.__sid = store.currentId; return store.currentId; }
      if ((store.profiles || []).length) {
        store.currentId = store.profiles[0].id;
        window.__sid = store.currentId;
        try { loadProfile(store.currentId); } catch (eL) {}
        return store.currentId;
      }
      var sc = rawScope();
      var p = mkProfile(String(state.name || '').trim() || 'بطل', state);
      if (sc) { try { p.scope = sc; } catch (eSc) {} }
      store.profiles.push(p);
      store.currentId = p.id;
      window.__sid = p.id;
      try { loadProfile(p.id); } catch (eL2) {}
      var _moved = migrateScopeOnce(profileById(p.id), sc);
      /* النجوم المتنقّلة لازم تبان في الحالة كمان — save() بتكتب p.stars من
         state.stars، فلو ما حدّدناش الحالة كانت هتمسح الـ٤ نجوم. */
      var _pf = profileById(p.id);
      if (_pf && (+_pf.stars || 0) > (+state.stars || 0)) { state.stars = +_pf.stars || 0; }
      try { starsSave(); } catch (eSSv) {}   /* دالة محلية — مش على window */
      try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (eW) {}
      try { if (window.starsSync) starsSync(); } catch (eSS) {}
      return p.id;
    } catch (e) { return window.__sid || null; }
    finally { _ensuring = false; }
  }
  window.ensureProfile = ensureProfile;
  try { window.App = window.App || {}; window.App.ensureProfile = ensureProfile; } catch (eEP) {}
  function starsKey() { var c = childScope(); return c ? ('rodaty_stars_' + c) : null; }
  /* ترحيل مرة واحدة: قيمة المفتاح القديم تتنسب للطفل اللي فاتح دلوقتي بس.
     مفيش نسخ لأطفال تانية (قرار المالك: البيانات القديمة ماتتنسبش لطفل عشوائي). */
  /* المرحلة ٠: مفيش ترحيل ولا نسخ. المفتاح القديم يفضل أرشيف، والترحيل
     المسموح بيتم بعد النسخة الاحتياطية والدفتر وقاعدة النسب (مرحلة ٢). */
  function starsMigrateOnce() {
    /* ترحيل بيحافظ على البيانات: مفتاح كل طفل = أكبر رقم بين سجله في
       البروفايل والمفتاح الموجود. ممنوع يبدأ من صفر لو فيه رقم في السجل.
       وممنوع يخترع تقدّم على درس مالعبهوش. */
    try {
      if (localStorage.getItem('rodaty_scope_migrated_v1') === '1') return;
      var profs = (store && store.profiles) || [];
      var legacy = +(localStorage.getItem('rodaty_stars_local') || 0) || 0;
      var anyHad = false;
      for (var i = 0; i < profs.length; i++) {
        var p = profs[i]; if (!p || !p.id) continue;
        var k = 'rodaty_stars_' + p.id;
        var rawK = localStorage.getItem(k);
        var cur = +(rawK || 0) || 0;
        /* لو المفتاح موجود فهو الحقيقة. السجل بيتكتب منه ومابيرفعوش —
           (مالك كان سجله ٣١ ومفتاحه ١، والترحيل كان بيرفع المفتاح لـ٣١). */
        var want = (rawK === null) ? Math.max(0, +(p.stars || 0) || 0) : cur;
        if (want > cur) { try { localStorage.setItem(k, String(want)); } catch (e1) {} }
        if (want > 0) anyHad = true;
      }
      /* المفتاح القديم بيتنسب لطفل واحد بس: لو فيه بروفايل واحد ومفيش نجوم لأي حد */
      if (!anyHad && legacy > 0 && profs.length === 1 && profs[0] && profs[0].id) {
        try { localStorage.setItem('rodaty_stars_' + profs[0].id, String(legacy)); } catch (e2) {}
      }
      try { localStorage.setItem('rodaty_scope_migrated_v1', '1'); } catch (e3) {}
    } catch (e) {}
  }
  /* السجل بيتبع المفتاح: لو المفتاح موجود، هو الحقيقة والسجل بيتكتب منه.
     (مالك كان سجله ٣١ ومفتاحه ١ — رقم قديم من جلسة سابقة.) */
  function starsReconcile() {
    try {
      var profs = (store && store.profiles) || [];
      var changed = false;
      for (var i = 0; i < profs.length; i++) {
        var pr = profs[i]; if (!pr || !pr.id) continue;
        var raw = localStorage.getItem('rodaty_stars_' + pr.id);
        if (raw === null) continue;
        var v = +raw; if (!isFinite(v) || v < 0) continue;
        if (+(pr.stars || 0) !== v) { pr.stars = v; changed = true; }
      }
      if (changed) { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e1) {} }
    } catch (e) {}
  }
  window.starsReconcile = starsReconcile;

  function starsLoad() {
    starsMigrateOnce();
    starsReconcile();
    state.stars = 0;                     /* تصفير قبل القراءة — مفيش حمل من الطفل السابق */
    try {
      var k = starsKey();
      if (!k) return;
      var v = +(localStorage.getItem(k) || 0);
      state.stars = isFinite(v) && v > 0 ? v : 0;
    } catch (e) {}
  }
  /* حارس السكوب: ممنوع كتابة على مفتاح طفل غير النشط. */
  function scopeGuardKey(k) {
    try {
      /* الهوية النشطة هي __sid (هوية الجلسة) — مش store.currentId اللي
         بيقدر يتأخر أو يبقى قديم، وده كان بيخلي الكتابة تترمي في صمت. */
      var id = String(window.__sid || (store && store.currentId) || '');
      if (!id) return true;
      if (!/^rodaty_(stars|daily)_/.test(k)) return true;
      var part = String(k).replace(/^rodaty_(stars|daily)_/, '').split('__')[0];
      if (part && part !== id) {
        try { console.warn('scope mismatch — skip write', k, 'current=' + id); } catch (e0) {}
        return false;
      }
      return true;
    } catch (e) { return true; }
  }
  window.scopeGuardKey = scopeGuardKey;
  function starsSave() {
    try { var k = starsKey(); if (!k) return; if (!scopeGuardKey(k)) return; localStorage.setItem(k, String(state.stars || 0)); } catch (e) {}
  }
  /* حارس المكافآت: نجمة واحدة لكل (طفل، نشاط). بيستخدمه مسارات المنح
     اللي مش بتعدي على الدرس (الألعاب، المراجعة، شاشة الحرف). */
  window.starAllow = function (act) {
    try {
      var sc = (typeof childScope === 'function') ? childScope() : null;
      var a = (function () {
        var h = location.hash || '';
        /* جوّه درس: مفتاح الدرس هو الحارس الوحيد — أي نشاط جوّه الدرس (لعبة،
           مايك، احتفال النهاية) بيورّث نفس المفتاح، فمستحيل +٢ في درس واحد. */
        if (/^#\/dars\//.test(h)) return h.replace(/^#\//, '').replace(/[\/#]/g, ':');
        return act || (h ? h.replace(/^#\//, '').replace(/[\/#]/g, ':') : '');
      })();
      if (!sc || !a) return true;
      var k = 'rodaty_lstar_' + sc + '__' + a;
      if (localStorage.getItem(k) === '1') return false;
      try { localStorage.setItem(k, '1'); } catch (e2) {}
      return true;
    } catch (e) { return true; }
  };

  /* مصدر واحد لنجوم الطفل: أي شاشة بتقرا من هنا.
     والنجوم ما تنقصش أبدًا: لو الحساب طلع أقل من المحفوظ، الأعلى هو الصح. */
  function starsTotal() {
    try { starsLoad(); } catch (e) {}
    var a = +((state && state.stars) || 0), b = 0;
    try { b = +((JSON.parse(localStorage.getItem('rodaty.stars.total') || '0')) || 0); } catch (e2) {}
    return Math.max(isFinite(a) ? a : 0, isFinite(b) ? b : 0);
  }
  function addStars(n) {
    starsLoad();
    n = +n || 0;
    if (n < 0) n = 0;                       /* مفيش خصم نجوم */
    state.stars = Math.max(starsTotal(), (+state.stars || 0)) + n;
    if (window.Sound && Sound.ui) Sound.ui('star');
    save();
    try { localStorage.setItem('rodaty.stars.total', String(state.stars || 0)); } catch (eT) {}
    starsSave();
    var sc = document.getElementById('star-count');
    if (sc) { sc.textContent = starsAr(state.stars); }
  }
  window.starsSync = function () { starsLoad(); var sc = document.getElementById('star-count'); if (sc) { sc.textContent = starsAr(starsTotal()); } };

  /* عدّ عربي سليم: ١ / ٢ / ٣-١٠ / ١١+ */
  function countAr(n, zero, one, two, few, many) {
    /* v967: رقم لسه ما اتحمّلش ≠ صفر — منعرضش «ولا نجمة» على قيمة مش معروفة */
    var v = Number(n);
    if (n === null || n === undefined || n === '' || !isFinite(v)) return '';
    n = v;
    if (!n) return zero;
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }
  /* زرار صوت: لو مفيش كليب مسجّل بيختفي بدل ما يبقى زرار ميت */
  function bindAudio(btn, key) {
    if (window.Voice && key) { Voice.bind(btn, key); } else { btn.style.display = 'none'; }
    return btn;
  }

  function lettersAr(n) { return countAr(n, 'ولا حرف', 'حرف واحد', 'حرفين', 'حروف', 'حرفًا'); }
  function starsAr(n) { return countAr(n, 'ولا نجمة', 'نجمة واحدة', 'نجمتين', 'نجوم', 'نجمة'); }

  function markLearned(id) {
    if (!state.learned[id]) { state.learned[id] = true; save(); }
  }

  /* نقطة واحدة لكل إنجاز درس: مرة واحدة بس لكل (طفل، درس).
     كل المسارات (زرار خلصت · خلّص الدرس · المايك · التتبع) بتعدّي من هنا،
     ومفيش أي شاشة بتدي نجمة لوحدها. */
  function awardDone(lessonId) {
    var key = 'dars_' + String(lessonId || '');
    if (!lessonId) return { stars: state.stars, done: false, already: true };
    /* «الدرس اتعلّم» و«النجمة اتدت» حقيقتين مختلفتين: قبل كده كان
       state.learned بيوقف المنح، فأي مسار بيعلّم الدرس قبل awardDone
       كان بيضيّع النجمة (والحارس بيتحرق). الحارس الوحيد بقى rodaty_lstar. */
    markLearned(key);
    /* v972: ماركر الإتمام — العدّاد بيعتمد عليه مش على فتح الدرس */
    try {
      var _scm = (typeof childScope === 'function') ? childScope() : null;
      if (_scm) localStorage.setItem('rodaty_done_' + _scm + '__' + String(lessonId), '1');
    } catch (eDM) {}
    var _gKey = null;
    try {
      var _sc0 = (typeof childScope === 'function') ? childScope() : null;
      var _h0 = location.hash || '';
      /* v972: مفتاح ثابت لكل درس (dars:<lessonId>) — نفس المفتاح من الدرس
         ومن الجسر ومن أي شاشة، فمستحيل نجمة تانية لنفس الدرس. */
      var _act0 = 'dars:' + String(lessonId);
      if (_sc0 && _act0) {
        _gKey = 'rodaty_lstar_' + _sc0 + '__' + _act0;
        if (localStorage.getItem(_gKey) === '1') return { stars: state.stars, done: true, already: true };
      }
    } catch (eG0) { _gKey = null; }
    var _before = state.stars || 0;
    addStars(1);
    try { window.__lastAward = { already: false, gained: (state.stars || 0) > _before }; } catch (e1) {}
    /* (٣) العدّاد اليومي للطفل النشط — بتوقيت القاهرة، ومفتاح واحد للنجوم والدرس. */
    try {
      var _dsc = (typeof childScope === 'function') ? childScope() : null;
      if (_dsc && window.scopeGuardKey && window.scopeGuardKey('rodaty_daily_' + _dsc)) {
        var _dk = 'rodaty_daily_' + _dsc;
        var _cai = new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10);
        var _cur = {}; try { _cur = JSON.parse(localStorage.getItem(_dk) || '{}') || {}; } catch (eD0) {}
        var _n = (_cur.day === _cai) ? (+(_cur.stars || 0) + 1) : 1;
        localStorage.setItem(_dk, JSON.stringify({ day: _cai, stars: _n }));
      }
    } catch (eD1) {}
    if (_gKey) { try { localStorage.setItem(_gKey, '1'); } catch (eG1) {} }
    try {
      /* التسجيل على السيرفر بيمر من الطابور (window.KidQueue):
         أوفلاين أو نت واقع مش بيضيّعوا الدرس — بيتسجل محليًا ويتفضّى لما النت يرجع. */
      try {
        var code = '';
        try { var cf = JSON.parse(localStorage.getItem('rodaty.srv.cfg') || 'null'); code = (cf && cf.kid) ? String(cf.kid).toUpperCase() : ''; } catch (eCfg) { code = ''; }
        if (!code && window.KidSwitch && KidSwitch.current) code = KidSwitch.current();
        if (code && window.KidQueue) window.KidQueue.add(code, lessonId);
      } catch (eQ) {}
    } catch (e2) {}
    return { stars: state.stars, done: true, already: false };
  }

  function mascotSVG(size) {
    return '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="40" fill="#FFC53D"/>' +
      '<g stroke="#F2A93B" stroke-width="5" stroke-linecap="round">' +
      '<line x1="60" y1="6" x2="60" y2="18"/><line x1="60" y1="102" x2="60" y2="114"/>' +
      '<line x1="6" y1="60" x2="18" y2="60"/><line x1="102" y1="60" x2="114" y2="60"/>' +
      '<line x1="22" y1="22" x2="30" y2="30"/><line x1="90" y1="90" x2="98" y2="98"/>' +
      '<line x1="98" y1="22" x2="90" y2="30"/><line x1="30" y1="90" x2="22" y2="98"/>' +
      '</g>' +
      '<circle cx="46" cy="52" r="5.5" fill="#4A3427"/><circle cx="74" cy="52" r="5.5" fill="#4A3427"/>' +
      '<path d="M45 72 Q60 86 75 72" stroke="#4A3427" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="38" cy="66" r="6" fill="#FF9FB2" opacity=".7"/><circle cx="82" cy="66" r="6" fill="#FF9FB2" opacity=".7"/>' +
      '</svg>';
  }

  /* ---------------- الشاشات ---------------- */
  var Screens = {};

  Screens.home = function (compact) {
    var s = el('section', 'screen' + (compact === false ? '' : ' home-compact'));
    var hero = el('div', 'hero');
    var hello = state.name ? 'أَهْلًا يَا ' + state.name + '!' : 'أَهْلًا!';
    hero.appendChild(el('div', 'hero-inner',
      '<h2>' + hello + '</h2><p>إيه اللي هنلعبه النهاردة؟</p>'));
    var st = el('div', 'hero-stage');
    st.setAttribute('data-hero3d', '1');
    st.setAttribute('data-h', '300');
    st.setAttribute('data-balloons', JSON.stringify([
      { side: 'l', text: 'أَهْلًا!' },
      { side: 'r', text: 'يَلَّا نِلْعَب وِنِتْعَلِّم!' }
    ]));
    hero.appendChild(st);
    s.appendChild(hero);
    /* الرئيسية = شاشة واحدة: هيدر + عنوان + الشخصيتين + «يلا نلعب» + التابات.
       باقي الأقسام زي ما هي على مسار #/unit والتابات. */
    if (compact !== false) {
      var lb = el('a', 'btn btn-go home-play', '<span>▶</span> يلا نلعب');
      lb.href = '#/games';
      s.appendChild(lb);
      return s;
    }

    var g = el('div', 'tile-grid');
    var tiles = [
      { href: '#/ar', cls: 'coral', e: '🔤', t: 'حروفي', sub: 'حروف عربي بالصوت' },
      { href: '#/en', cls: 'teal', e: '🔠', t: 'English', sub: 'Letters & words' },
      { href: '#/num', cls: 'sun', e: '🔢', t: 'أرقامي', sub: '٠ لـ ١٠٠ وأشكال' },
      { href: '#/games', cls: 'purple', e: '🎮', t: 'ألعاب', sub: '٨ ألعاب تعلّم' },
      { href: '#/board', cls: 'green', e: '🏅', t: 'لوحة الشطار', sub: 'نجومك ومكانك' }
    ];
    tiles.forEach(function (t) {
      var a = el('a', 'tile ' + t.cls,
        '<span class="t-emoji">' + t.e + '</span><span class="t-title">' + t.t + '</span><span class="t-sub">' + t.sub + '</span>');
      a.href = t.href;
      g.appendChild(a);
    });
    s.appendChild(g);

    s.appendChild(el('h2', 'section-title', '🔢 ألعاب أرقامي ٢'));
    s.appendChild(el('p', 'sub', 'سبع مهارات من كتاب الأرقام — من الترتيب للعشرات والآحاد.'));
    s.appendChild(gameCards('num'));

    s.appendChild(el('h2', 'section-title', '📚 منهج الحضانة'));
    var unitsWrap = el('div', 'tile-grid');
    UNITS_AR.forEach(function (u) {
      var a = el('a', 'tile', '<span class="t-emoji">' + u.emoji + '</span><span class="t-title">' + u.title + '</span><span class="t-sub">' + u.sub + '</span>');
      a.href = '#/unit/' + u.id;
      unitsWrap.appendChild(a);
    });
    var kg2 = el('a', 'tile soon', '<span class="t-emoji">🎒</span><span class="t-title">KG2</span><span class="badge-soon">قريبًا</span>');
    kg2.href = '#/unit/kg2';
    unitsWrap.appendChild(kg2);
    s.appendChild(unitsWrap);

    s.appendChild(el('h2', 'section-title', '🌟 تقدّمي'));
    var known = Object.keys(state.learned).length;
    var card = el('div', 'list-card');
    var row = el('div', 'row');
    row.appendChild(el('div', 'r-emoji', '🔤'));
    var main = el('div', 'r-main');
    main.appendChild(el('div', 'r-title', 'حروفي اللي اتعلمتها: ' + arNum(known) + ' من ' + arNum(AR_LETTERS.length)));
    var bar = el('div', 'progress-bar');
    var fill = el('i');
    fill.style.width = Math.min(100, Math.round((known / AR_LETTERS.length) * 100)) + '%';
    bar.appendChild(fill);
    main.appendChild(bar);
    row.appendChild(main);
    card.appendChild(row);
    s.appendChild(card);

    var cert = el('button', 'btn sun wide', '🏅 شهادة الطفل');
    cert.type = 'button';
    cert.onclick = function () { Sound.sfx.tap(); go('#/cert'); };
    s.appendChild(cert);
    return s;
  };

  /* ---------- شاشة نهاية الدرس: واحدة لكل المستويات، بنفس هوية التطبيق ---------- */
  Screens.done = function () {
    var s = el('section', 'screen done-screen');
    var info = window.__doneInfo || {};
    var nm = (state && state.name) ? String(state.name).trim() : '';
    var kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null;

    var card = el('div', 'done-card');
    card.appendChild(el('div', 'done-star', '<svg viewBox="0 0 24 24" width="104" height="104" aria-hidden="true"><path d="M12 1.8l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.6 5.8 20.9 7 14 2 9.1l6.9-1z" fill="#F5B731" stroke="#C98F00" stroke-width="1.1" stroke-linejoin="round"/></svg>'));
    card.appendChild(el('div', 'done-t', nm ? ('برافو يا ' + nm + '!') : 'برافو!'));
    /* لو الدرس كان مكتمل قبل كده مفيش نجمة جديدة — النص مايقولش «كسبت نجمة». */
    /* نفس مصدر الحقيقة بتاع كارت الألوان: مفتاح نجمة الدرس، مش __lastAward */
    var _gotStar = (typeof window.__lessonStarsGained === 'function')
      ? !!window.__lessonStarsGained()
      : !!(window.__lastAward && window.__lastAward.gained);
    card.appendChild(el('div', 'done-s', _gotStar ? 'خلصت الدرس وكسبت نجمة' : 'خلصت الدرس'));

    /* شخصية الطفل المختارة — هي اللي بتقول برافو */
    if (kid && kid.img) {
      var av = el('div', 'done-kid');
      var im = document.createElement('img');
      im.src = kid.img; im.alt = '';
      av.appendChild(im);
      av.appendChild(el('span', 'done-kid-t', 'برافو!'));
      card.appendChild(av);
    }

    /* شيب «نجومك: N» اتشال: جملة واحدة ثابتة أوضح لطفل ٥ سنين */

    var nx = info.next || null;
    var goBtn = el('button', 'btn sun wide done-next', nx ? ('الدرس الجاي: ' + nx.title + ' ←') : 'يلا نروح الرئيسية ←');
    goBtn.type = 'button';
    goBtn.onclick = function (e) {
      e.preventDefault();
      if (nx) go('#/dars/' + nx.book + '/' + nx.idx);
      else { go('#/home'); }
    };
    card.appendChild(goBtn);

    var home = el('a', 'btn ghost wide done-home', 'الرئيسية');
    home.href = '#/home';
    card.appendChild(home);

    s.appendChild(card);

    setTimeout(function () {
      try { if (window.Sound && Sound.sfx && Sound.sfx.win) Sound.sfx.win(); } catch (e) {}
      try { confetti(); } catch (e2) {}
      try { if (navigator.vibrate) navigator.vibrate([25, 40, 25]); } catch (e3) {}
    }, 120);
    return s;
  };

  Screens.ar = function () {
    var s = el('section', 'screen');
    /* حروفي = حروف صف الطفل نفسه، مبنية من دروس منهجه (مش من فهرس ثابت) */
    /* مستوى الطفل: من بروفايله أولًا (pre/kg1/kg2)، وبعدين من فتح المستويات.
       قبل كده كان بيعتمد على Unlock.gradeIndex + state.grade، والتمهيدي كان
       بيطلع شايف عنوان «حروف منهج KG1» وقسم «كل حروف الهجاء» — عيب أمين. */
    var gid = (function () {
      try {
        var cands = [];
        try { var pr = (window.KidProfile && KidProfile.get && KidProfile.get()) || {}; cands.push(pr.level, pr.grade); } catch (e1) {}
        cands.push(state.curLevel, state.level, state.grade);
        for (var ci = 0; ci < cands.length; ci++) {
          var c = cands[ci];
          if (!c) continue;
          if (typeof CURRICULUM !== 'undefined' && CURRICULUM.some(function (x) { return x.id === c; })) return c;
        }
        if (window.Unlock && Unlock.gradeIndex && Unlock.gradeIndex() >= 0) return state.grade;
      } catch (e2) {}
      return null;
    })();
    var gLv = (gid && typeof CURRICULUM !== 'undefined')
      ? (CURRICULUM.filter(function (x) { return x.id === gid; })[0] || null) : null;
    s.appendChild(el('h1', 'page-title', '🔤 حروفي' + (gLv ? ' · ' + (gLv.short || gLv.name) : ' العربي')));
    s.appendChild(el('p', 'sub', gLv
      ? 'حروف صفّك — دوس على أي حرف تسمعه وتكتبه.'
      : 'حروف صفّك — دوس على أي حرف تسمعه وتكتبه.'));

    var grid = el('div', 'grid');
    if (gLv) {
      var made = 0;
      (gLv.subjects || []).forEach(function (su) {
        if (su.id !== 'ar-letters') return;
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (l, idx) {
            var tt = String(l.title || '').replace(/[\u064B-\u0652\u0670]/g, '');
            var m = /^\s*حرف\s*(.+)$/.exec(tt);
            if (!m) return;                       /* «الميم — أول ووسط وآخر» مش حرف جديد */
            var word = m[1].replace(/^ال/, '').trim();
            var ch = word.charAt(0);
            if (!ch) return;
            var a = el('a', 'cell' + (state.learned['dars_' + l.id] ? ' learned' : ''),
              '<span class="ch">' + ch + '</span><span class="nm">' + word + '</span>' +
              (state.learned['dars_' + l.id] ? '<span class="done">✅</span>' : ''));
            a.href = '#/dars/' + bk.id + '/' + idx;
            grid.appendChild(a);
            made++;
          });
        });
      });
      if (!made) {
        AR_LETTERS.forEach(function (L, i) {
          var a = el('a', 'cell', '<span class="ch">' + L.ch + '</span><span class="nm">' + L.name + '</span>');
          a.href = '#/ar/' + i;
          grid.appendChild(a);
        });
      }
    } else {
      AR_LETTERS.forEach(function (L, i) {
        var a = el('a', 'cell' + (state.learned['ar_' + L.ch] ? ' learned' : ''),
          '<span class="ch">' + L.ch + '</span><span class="nm">' + L.name + '</span>' +
          (state.learned['ar_' + L.ch] ? '<span class="done">✅</span>' : ''));
        a.href = '#/ar/' + i;
        grid.appendChild(a);
      });
    }
    s.appendChild(grid);

    /* «كل حروف الهجاء» مخفية للتمهيدي */
    if (gid !== 'pre') {
      s.appendChild(el('h2', 'section-title', '🔠 كل حروف الهجاء'));
      s.appendChild(el('p', 'sub', 'استكشف كل الحروف — منها اللي هتتعلمه السنة الجاية.'));
      var all = el('div', 'grid');
      AR_ALPHABET.forEach(function (ch) {
        var a = el('a', 'cell', '<span class="ch">' + ch + '</span>');
        a.href = '#/letter/' + encodeURIComponent(ch);
        all.appendChild(a);
      });
      s.appendChild(all);
    }
    return s;
  };

  function wordList(words, lang) {
    var wrap = el('div', 'word-list');
    words.forEach(function (w) {
      var row = el('div', 'word-row',
        '<span class="we">' + w.e + '</span><span class="ww">' + w.w + '</span>');
      var b = el('button', 'spk', '🔊');
      b.type = 'button';
      b.setAttribute('aria-label', 'اسمع ' + w.w);
      if (window.Voice) { Voice.bind(b, Voice.wordKey(w.w)); } else { b.style.display = 'none'; }
      row.appendChild(b);
      wrap.appendChild(row);
    });
    return wrap;
  }

  /* كارت الكلمة: كلمة واحدة بس + صورتها، نفس اللي في كليب الصوت */
  function wordCard(ch) {
    var LW = window.LETTER_WORDS || {};
    var W = LW[ch] || LW[String(ch).replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')];
    var card = el('div', 'word-card');
    if (!W) return card;
    var pic = el('div', 'wc-pic');
    if (W.svg) { pic.innerHTML = W.svg; } else { pic.textContent = W.e || ''; }
    card.appendChild(pic);
    card.appendChild(el('div', 'wc-word', W.w));
    var b = el('button', 'spk', '🔊');
    b.type = 'button';
    b.setAttribute('aria-label', 'اسمع ' + W.w);
    if (window.Voice) { Voice.bind(b, Voice.wordKey(W.w)); } else { b.style.display = 'none'; }
    card.appendChild(b);
    return card;
  }

  Screens.letter = function (idx) {
    var s = el('section', 'screen');
    var L = AR_LETTERS[+idx];
    if (!L) return Screens.ar();
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter', L.ch));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, 'حَرْف ' + L.name));
    info.appendChild(el('p', null, 'من وحدة ' + (L.unit === 'u2' ? 'أنا وأسرتي' : 'الطبيعة من حولي')));
    head.appendChild(info);
    s.appendChild(head);

    var actions = el('div', 'actions');
    var listen = el('button', 'btn', '🔊 اسمع الحرف');
    listen.type = 'button';
    if (window.Voice) {
      Voice.bind(listen, Voice.letterKey(L.ch));
    } else { listen.style.display = 'none'; }
    var trace = el('button', 'btn teal', '✍️ اكتب الحرف');
    trace.type = 'button';
    trace.onclick = function () { Sound.sfx.tap(); go('#/trace/ar/' + idx); };
    var play = el('button', 'btn purple', (window.SVGI ? SVGI('star', 18) + ' ' : '') + 'العب');
    play.type = 'button';
    play.onclick = function () { Sound.sfx.tap(); go('#/games'); };
    actions.appendChild(listen); actions.appendChild(trace); actions.appendChild(play);
    s.appendChild(actions);
    if (Screens.micBtn) { s.appendChild(Screens.micBtn(L.ch)); }

    s.appendChild(el('h2', 'section-title', '🖼️ كلمة بحرف ' + L.ch));
    s.appendChild(wordCard(L.ch));
    return s;
  };

  Screens.letterAll = function (ch) {
    var s = el('section', 'screen');
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter', ch));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, 'حَرْف ' + ch));
    info.appendChild(el('p', null, 'من حروف الهجاء'));
    head.appendChild(info);
    s.appendChild(head);
    var actions = el('div', 'actions');
    var listen = el('button', 'btn', '🔊 اسمع');
    listen.type = 'button';
    if (window.Voice) { Voice.bind(listen, Voice.letterKey(ch)); } else { listen.style.display = 'none'; }
    var trace = el('button', 'btn teal', '✍️ اكتبه');
    trace.type = 'button';
    trace.onclick = function () { go('#/trace/ch/' + encodeURIComponent(ch)); };
    actions.appendChild(listen); actions.appendChild(trace);
    s.appendChild(actions);
    if (Screens.micBtn) { s.appendChild(Screens.micBtn(ch)); }
    s.appendChild(el('h2', 'section-title', '🖼️ كلمة بحرف ' + ch));
    s.appendChild(wordCard(ch));
    return s;
  };

  Screens.num = function () {
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🔢 أرقامي'));
    s.appendChild(el('p', 'sub', 'الأرقام من ٠ لـ ١٠ من كراس الرياضيات KG1.'));
    var grid = el('div', 'grid num');
    NUMBERS.forEach(function (N, i) {
      var a = el('a', 'cell', '<span class="ch">' + arNum(N.n) + '</span><span class="nm">' + N.ar + '</span>');
      a.href = '#/number/' + i;
      grid.appendChild(a);
    });
    s.appendChild(grid);

    s.appendChild(el('h2', 'section-title', '🔷 الأشكال'));
    var shapes = el('div', 'tile-grid');
    SHAPES.forEach(function (sh) {
      var b = el('div', 'tile sun', '<span class="t-emoji">' + sh.emoji + '</span><span class="t-title">' + sh.ar + '</span><span class="t-sub">' + sh.en + '</span>');
      shapes.appendChild(b);
    });
    s.appendChild(shapes);

    s.appendChild(el('h2', 'section-title', '🎨 الألوان'));
    var colors = el('div', 'tile-grid');
    COLORS.forEach(function (c) {
      var b = el('div', 'tile color-tile',
        '<span class="t-emoji"><i style="display:inline-block;width:40px;height:40px;border-radius:50%;background:' + c.hex + '"></i></span><span class="t-title">' + c.ar + '</span><span class="t-sub">' + c.en + '</span>');
      b.type = 'button';
      colors.appendChild(b);
    });
    s.appendChild(colors);

    s.appendChild(el('h2', 'section-title', (window.SVGI ? SVGI('chart', 20) + ' ' : '') + 'ألعاب الأرقام'));
    s.appendChild(el('p', 'sub', 'سبع مهارات من كتاب أرقامي ٢.'));
    s.appendChild(gameCards('num'));
    return s;
  };

  Screens.number = function (i) {
    var s = el('section', 'screen');
    var N = NUMBERS[+i];
    if (!N) return Screens.num();
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter', arNum(N.n)));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, N.ar));
    info.appendChild(el('p', null, N.en));
    head.appendChild(info);
    s.appendChild(head);
    var p = el('div', 'prompt');
    var dots = el('div');
    dots.style.fontSize = '30px'; dots.style.letterSpacing = '6px';
    dots.textContent = new Array(N.n + 1).join('🟠');
    p.appendChild(dots);
    s.appendChild(p);
    var actions = el('div', 'actions');
    var listen = el('button', 'btn', '🔊 اسمع الرقم');
    listen.type = 'button';
    var whoNum = 'boy';
    try { if (window.PlayerVoice && PlayerVoice.girl && PlayerVoice.girl()) whoNum = 'girl'; } catch (e) {}
    bindAudio(listen, ['say-num-' + (N.n < 10 ? '0' + N.n : N.n) + '-' + whoNum, 'num-' + N.n, 'pre-num-' + N.n]);
    var trace = el('button', 'btn teal', '✍️ اكتب الرقم');
    trace.type = 'button';
    trace.onclick = function () { go('#/trace/num/' + i); };
    actions.appendChild(listen); actions.appendChild(trace);
    s.appendChild(actions);
    setTimeout(function () { Sound.say([{ t: N.ar, lang: 'ar' }]); }, 300);
    return s;
  };

  Screens.en = function () {
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', '🔠 English'));
    s.appendChild(el('p', 'sub', 'حروف وكلمات KG1 — من كتاب الوزارة.'));
    var grid = el('div', 'grid en');
    EN_LETTERS.forEach(function (L, i) {
      var a = el('a', 'cell en', '<span class="ch">' + L.ch + L.lower + '</span><span class="nm">' + L.word + '</span>');
      a.href = '#/en/' + i;
      grid.appendChild(a);
    });
    s.appendChild(grid);

    s.appendChild(el('h2', 'section-title', '💬 كلمات'));
    var words = el('div', 'word-list');
    EN_WORDS.forEach(function (w) {
      var row = el('div', 'word-row', '<span class="we">' + w.e + '</span><span class="ww">' + w.w + '<div style="font-size:13px;color:#8A7461;font-weight:600">' + w.ar + '</div></span>');
      var b = el('button', 'spk', '🔊');
      b.type = 'button';
      bindAudio(b, 'en-word-' + String(w.w).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      row.appendChild(b);
      words.appendChild(row);
    });
    s.appendChild(words);

    s.appendChild(el('h2', 'section-title', '📚 الوحدات'));
    var u = el('div', 'tile-grid');
    UNITS_EN.forEach(function (unit) {
      var b = el('button', 'tile teal', '<span class="t-emoji">' + unit.emoji + '</span><span class="t-title">' + unit.title + '</span><span class="t-sub">' + unit.ar + '</span>');
      b.type = 'button';
      b.onclick = function () {
        Sound.say([{ t: unit.title, lang: 'en' }]);
        unit.words.forEach(function (w, k) { setTimeout(function () { Sound.say([{ t: w.w, lang: 'en' }]); }, 900 + k * 900); });
      };
      u.appendChild(b);
    });
    s.appendChild(u);
    return s;
  };

  Screens.enLetter = function (i) {
    var s = el('section', 'screen');
    var L = EN_LETTERS[+i];
    if (!L) return Screens.en();
    var head = el('div', 'detail-head');
    head.appendChild(el('div', 'big-letter en', L.ch + L.lower));
    var info = el('div', 'detail-info');
    info.appendChild(el('h1', null, L.ch + ' ' + L.lower));
    info.appendChild(el('p', null, L.word));
    head.appendChild(info);
    s.appendChild(head);
    var actions = el('div', 'actions');
    var listen = el('button', 'btn teal', '🔊 Listen');
    listen.type = 'button';
    /* الملفات المتسجلة اسمها en-l1-<letter> — الشاشة كانت بتطلب en-letter-<letter> فالصوت ماكانش بيشتغل */
    bindAudio(listen, 'en-l1-' + String(L.ch).toLowerCase());
    actions.appendChild(listen);
    s.appendChild(actions);
    var p = el('div', 'prompt');
    p.appendChild(el('div', 'big-emoji', L.e));
    p.appendChild(el('div', 'q', L.word));
    s.appendChild(p);
    setTimeout(function () { Sound.say([{ t: L.ch, lang: 'en' }, { t: L.word, lang: 'en' }]); }, 320);
    return s;
  };

  Screens.units = function () { return Screens.home(false); };

  Screens.unit = function (id) {
    var s = el('section', 'screen');
    if (id === 'kg2') {
      s.appendChild(el('h1', 'page-title', '🎒 KG2'));
      var card = el('div', 'soon-card');
      card.appendChild(el('div', 'big', '🎒'));
      card.appendChild(el('h3', null, 'محتوى KG2 قريبًا'));
      card.appendChild(el('p', null, 'KG1 جاهز بالكامل وتقدر تلعب فيه دلوقتي.<br>محتوى KG2 بيتجهز من صور المنهج، وأول ما يخلص هتلاقي هنا الحروف والأرقام وألعاب KG2.'));
      var badge = el('div');
      badge.style.marginTop = '14px';
      badge.innerHTML = '<span class="badge-soon">قريبًا</span>';
      card.appendChild(badge);
      s.appendChild(card);
      var backBtn = el('button', 'btn teal wide', (window.SVGI ? SVGI('star', 18) + ' ' : '') + 'العب KG1 دلوقتي');
      backBtn.type = 'button';
      backBtn.style.marginTop = '16px';
      backBtn.onclick = function () { go('#/games'); };
      s.appendChild(backBtn);
      return s;
    }
    var u = UNITS_AR.filter(function (x) { return x.id === id; })[0];
    if (!u) return Screens.home();
    s.appendChild(el('h1', 'page-title', u.emoji + ' ' + u.title));
    s.appendChild(el('p', 'sub', u.sub));
    var list = el('div', 'word-list');
    var items = u.lessons || u.chapters || [];
    items.forEach(function (it, i) {
      var row = el('a', 'word-row');
      row.href = '#/lesson/' + u.id + '/' + i;
      row.style.textDecoration = 'none'; row.style.color = 'inherit';
      row.appendChild(el('span', 'we', it.emoji));
      var main = el('div', 'ww');
      main.innerHTML = it.title + (it.letter ? '<div style="font-size:13px;color:#8A7461;font-weight:600">حرف ' + it.letter + '</div>' : '');
      row.appendChild(main);
      row.appendChild(el('span', null, '➜'));
      list.appendChild(row);
    });
    s.appendChild(list);
    return s;
  };

  Screens.lesson = function (uid, idx) {
    var s = el('section', 'screen');
    var u = UNITS_AR.filter(function (x) { return x.id === uid; })[0];
    if (!u) return Screens.home();
    var items = u.lessons || u.chapters || [];
    var it = items[+idx];
    if (!it) return Screens.unit(uid);
    s.appendChild(el('h1', 'page-title', it.emoji + ' ' + it.title));
    s.appendChild(el('p', 'sub', u.title + ' · ' + u.sub));
    s.appendChild(wordList(it.words));
    if (it.letter) {
      var letterIdx = -1;
      AR_LETTERS.forEach(function (L, i) { if (L.ch === it.letter) letterIdx = i; });
      if (letterIdx >= 0) {
        var b = el('button', 'btn teal wide', '🔤 اتعلم حرف ' + it.letter);
        b.type = 'button';
        b.style.marginTop = '16px';
        b.onclick = function () { go('#/ar/' + letterIdx); };
        s.appendChild(b);
      }
    }
    return s;
  };

  function gameCards(group, keys, hero) {
    var g = el('div', 'game-grid');
    GAME_LIST.filter(function (x) {
      /* فلترة الصف: اللعبة بتظهر لو الدرس اللي بيفتحها في صف الطفل أو أقل */
      if (window.Unlock && Unlock.canSeeLevel) {
        var u = Unlock.unlocker ? Unlock.unlocker(x.key) : null;
        if (u && u.level && !Unlock.canSeeLevel(u.level)) return false;
      }
      if (keys) return keys.indexOf(x.key) >= 0;
      return x.group === group && x.key !== 'add';
    }).forEach(function (gm, i) {
      var a = el('a', 'game-card ' + gm.color + (hero && i === 0 ? ' hero' : ''),
        '<span class="g-emoji">' + (window.gameIcon ? gameIcon(gm.key) : '') + '</span><span class="g-name">' + gm.name + '</span><span class="g-desc">' + gm.desc + '</span>');
      a.href = '#/game/' + gm.key;
      g.appendChild(a);
    });
    return g;
  }

  /* v977: «الحروف والحركات» جوه التطبيق — مش صفحة مستقلة.
     الهيدر والفوتر وعدّاد النجوم بتاع التطبيق هما اللي بيبانوا، والمحتوى
     بيتحمّل في إطار جوه الشاشة (نفس ملف games-hub لكن من غير هيدره). */
  Screens.hub = function () {
    var s = el('section', 'screen hub-screen');
    var head = el('div', 'hub-head');
    head.appendChild(el('h1', 'page-title', 'الحروف والحركات'));
    head.appendChild(el('p', 'sub', '٧ وحدات · ١٦ درس · بالونات وصيد وذاكرة'));
    s.appendChild(head);
    var frame = document.createElement('iframe');
    frame.className = 'hub-frame';
    frame.setAttribute('title', 'الحروف والحركات');
    frame.setAttribute('loading', 'eager');
    frame.src = 'games-hub.html?embed=1&v=' + ((window.APP_VER || '') + '').replace(/[^0-9a-z]/gi, '');
    s.appendChild(frame);
    /* الإطار بياخد المساحة الحقيقية بين الهيدر والتابس — القياس بالبكسل بعد الرسم */
    var fit = function () {
      try {
        var app = document.getElementById('app');
        if (!app || !frame.isConnected) return;
        var top = app.getBoundingClientRect().top;
        var tabs = document.getElementById('tabs');
        var bot = tabs ? tabs.getBoundingClientRect().top : (window.innerHeight || 0);
        var head = s.querySelector('.hub-head');
        var hh = head ? head.getBoundingClientRect().height : 0;
        var h = Math.max(240, Math.round(bot - top - hh - 22));
        frame.style.height = h + 'px';
      } catch (e) {}
    };
    setTimeout(fit, 80); setTimeout(fit, 500);
    window.addEventListener('resize', fit);
    /* رجوع من جوّه الإطار (زرار الهب) بيرجع في التطبيق نفسه — مش بيحمّل index جوه الإطار */
    try {
      window.addEventListener('message', function (e) {
        if (e && e.data && e.data.hub === 'back') { try { if (window.Nav && Nav.back) Nav.back(); } catch (e2) {} }
      });
    } catch (e3) {}
    return s;
  };

  Screens.games = function () {
    var s = el('section', 'screen');
    var lvName = (typeof CURRICULUM !== 'undefined' && state.curLevel)
      ? (CURRICULUM.filter(function (x) { return x.id === state.curLevel; })[0] || {}).short || ''
      : '';
    s.appendChild(el('h1', 'page-title', '<span class="ttl-ico">' + (window.SVGI ? SVGI('star', 22) : '') + '</span> ألعاب حرة'));
    s.appendChild(el('p', 'sub', 'كل لعبة بتتفتح بعد درسها' + (lvName ? ' — ' + lvName : '') + '. «الذاكرة» مفتوحة دايمًا.'));
    /* قسم الحروف والحركات — الألعاب التعليمية الجديدة (games-hub) */
    var hubCard = document.createElement('a');
    hubCard.className = 'hub-card';
    hubCard.href = '#/hub';   /* v977: جوه الشل مش صفحة مستقلة */
    /* الأرقام بالحساب مش باللاتيني: ٧ وحدات · ١٦ درسًا (٦ حروف + ٣ حركات + ٢ مدود + ١ سكون + ٢ تنوين + ١ شدة + ١ وصل) */
    var hubSub = '٧ وحدات · ١٦ درسًا · بالونات وصيد وذاكرة';
    hubCard.innerHTML = '<span class="hub-card-emoji">' + (window.SVGI ? SVGI('balloon', 26) : '') + '</span><span class="hub-card-txt"><b>الحروف والحركات</b><small></small></span><span class="hub-card-go">ابدأ ➜</span>';
    hubCard.querySelector('.hub-card-txt small').textContent = hubSub;
    s.appendChild(hubCard);
    /* كل الألعاب لكل المستويات — مفيش شاشة ألعاب فاضية أبدًا */
    if (App.profiles().length > 1) {
      var quizCard = el('a', 'duel-banner quiz-banner');
      quizCard.href = '#/quiz';
      quizCard.innerHTML = '<span class="db-e">🎯</span><span class="db-t"><b>امتحان بين طفلين</b>' +
        '<span>دور ورا دور — ونتيجة لايف قدام الاتنين</span></span>';
      s.appendChild(quizCard);
      var duelCard = el('a', 'duel-banner');
      duelCard.href = '#/duel';
      duelCard.innerHTML = '<span class="db-e">⚔️</span><span class="db-t"><b>مسابقة بين طفلين</b>' +
        '<span>اللي بيلعب قبال التاني — كل واحد بدوره واسمه</span></span>';
      s.appendChild(duelCard);
    }
    /* كل لعبة هنا اتفتحت واتجربت فعلًا قبل ما تتعرض.
       «اجري واقفز» (platform) اتصلحت: بتفتح وبتتلعب — اتأكدت من جوه الإطار
       (عدّاد الحروف والأرقام بيتغيّر والقفزة بتشتغل) قبل ما تتعرض. */
    function cards(list) { return gameCards(null, list); }
    s.appendChild(el('h2', 'section-title', '🔢 أرقام'));
    s.appendChild(cards(['platform', 'arq-order', 'arq-before', 'arq-missing', 'arq-compare',
      'arq-addend', 'arq-tens', 'arq-bigger', 'count', 'add', 'train']));
    s.appendChild(el('h2', 'section-title', 'ذاكرة'));
    s.appendChild(cards(['memory', 'pairs']));
    s.appendChild(el('h2', 'section-title', '🎨 أشكال وألوان'));
    s.appendChild(cards(['shapes', 'colors', 'tools']));
    s.appendChild(el('h2', 'section-title', '📖 كلمات وحروف'));
    s.appendChild(cards(['find', 'first', 'build', 'read', 'ball', 'sling', 'catch', 'order', 'verse']));
    return s;
  };

  Screens.game = function (key) {
    var s = el('section', 'screen');
    var host = el('div', 'play');
    s.appendChild(host);
    /* مين في الحلقة دي — صور دايرية من ريندرات الحلقات نفسها */
    /* خلية واحدة: شخصية الطفل المختارة (بدل شريط التلات شخصيات) */
    var kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null;
    if (kid) {
      var cast = el('div', 'play-cast');
      var cell = el('div', 'cast-cell');
      var av = el('img', 'cast-av');
      av.src = /^data:/.test(kid.img) ? kid.img : (kid.img + '?v=' + (window.ASSET_V || '1'));
      av.alt = '';
      av.width = 50; av.height = 50;
      av.loading = 'lazy';
      cell.appendChild(av);
      var _nm = String(kid.name || kid.charName || '');
      if (_nm.length > 14) _nm = _nm.slice(0, 14).replace(/\s+$/, '') + '…';
      cell.appendChild(el('span', 'cast-n', _nm));
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('aria-label', 'تغيير الشخصية');
      cell.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); go('#/welcome/edit'); };
      cast.appendChild(cell);
      s.appendChild(cast);
    }
    Sound.stop();
    var done = function (action) {
      if (action === 'again') { Screens.render(Screens.game(key)); return; }
      /* جاي من درس؟ نرجع للدرس نفسه بدل قائمة الألعاب */
      var back = (window.__lessonGame && window.__lessonGame.back) || null;
      window.__lessonGame = null;
      if (back) { go(back); return; }
      go(state.lastBook ? '#/book/' + state.lastBook : '#/games');
    };
    setTimeout(function () { startGame(key, host, done); }, 0);
    var gm = GAME_LIST.filter(function (x) { return x.key === key; })[0];
    if (gm) document.getElementById('logo').innerHTML = gm.emoji + ' ' + gm.name + '<span class="logo-star">⭐</span>';
    return s;
  };

  /* التطبيق مش بيفتح على نص الشاشة: مفيش استرجاع سكرول تلقائي، وأول بيت دايما من فوق */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  function pinTop() {
    try {
      if ((location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] !== '') return;
      /* أكتر من محاولة: أحيانًا المتصفح بيرجّع الشاشة لتحت بعد أول paint (focus أو استرجاع) */
      var pin = function () { if (window.scrollY && window.scrollY < 120) window.scrollTo(0, 0); };
      pin();
      if (window.requestAnimationFrame) requestAnimationFrame(pin);
      [60, 200, 500, 900].forEach(function (ms) { setTimeout(pin, ms); });
    } catch (e) {}
  }

  /* ---------- خلصت المستوى؟ ---------- */
  function levelTotals(lv) {
    var total = 0, done = 0;
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls) {
          total++;
          if (state.learned['dars_' + ls.id]) done++;
        });
      });
    });
    return { total: total, done: done };
  }
  function checkLevelUp(levelId) {
    if (typeof CURRICULUM === 'undefined') return;
    var lv = null;
    for (var i = 0; i < CURRICULUM.length; i++) if (CURRICULUM[i].id === levelId) lv = CURRICULUM[i];
    if (!lv) return;
    var t = levelTotals(lv);
    if (!t.total || t.done < t.total) return;
    state.levelDone = state.levelDone || {};
    if (state.levelDone[lv.id]) return;
    state.levelDone[lv.id] = true;
    save();
    showLevelUp(lv);
  }
  function showLevelUp(lv) {
    if (window.Sound && Sound.ui) Sound.ui('levelup');
    if (window.Praise && Praise.show) { try { Praise.show(); } catch (e) {} }
    var back = document.createElement('div');
    back.className = 'lvlup-back';
    var box = document.createElement('div');
    box.className = 'lvlup';
    /* المستوى اللي بعده في المنهج — لو مفيش، آخر مستوى */
    var lvIds = CURRICULUM.map(function (x) { return x.id; });
    var lvAt = lvIds.indexOf(lv.id);
    var nextLv = (lvAt >= 0 && lvAt + 1 < CURRICULUM.length) ? CURRICULUM[lvAt + 1] : null;
    box.innerHTML =
      '<div class="lvlup-emoji">🎉</div>' +
      '<div class="lvlup-t">خلصت ' + (lv.short || lv.name) + '!</div>' +
      '<div class="lvlup-s">' + (nextLv ? ('كل دروس المستوى خلصتها — يلا نبدأ ' + (nextLv.short || nextLv.name)) : 'كل دروس المستوى خلصتها — خد نجمة كبيرة ⭐') + '</div>' +
      '<div class="lvlup-star">' +
        '<svg viewBox="0 0 24 24" width="64" height="64" aria-hidden="true">' +
        '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4 6.2 20.4l1.1-6.4L2.6 9.4l6.5-.9z" fill="#FFC53D" stroke="#F2A93B" stroke-width="1.2" stroke-linejoin="round"/>' +
        '</svg></div>';
    var b = document.createElement('button');
    b.className = 'btn coral wide';
    b.type = 'button';
    b.textContent = nextLv ? 'المستوى اللي بعده ←' : 'رجوع للمستويات ←';
    b.onclick = function (e) {
      e.preventDefault();
      back.remove();
      if (nextLv) {
        state.curLevel = nextLv.id;
        save();
        go('#/level/' + nextLv.id);
      } else {
        go('#/home');
      }
    };
    box.appendChild(b);
    back.appendChild(box);
    back.onclick = function (e) { if (e.target === back) back.remove(); };
    document.body.appendChild(back);
  }
  window.__checkLevelUp = checkLevelUp;

  /* ---------------- الراوتر ---------------- */
  var currentTab = 'home';
  function parse() {
    var h = (location.hash || '#/home').replace(/^#\/?/, '');
    return h.split('/').map(decodeURIComponent);
  }

  function go(hash) {
    /* v972: التنقّل كله من مكان واحد — Nav بيسجّل الستاك ويحافظ على التاريخ */
    if (window.Nav && Nav.go) { Nav.go(hash); return; }
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  /* أي تنقّل: كل صوت شغال يتوقف ويرجع من أوله */
  function stopAllAudio() {
    /* مؤقتات الصوت المجدولة (زي guard الـ6 ثواني في playLetter) لازم تتلغي
       عند أي تنقّل — وإلا بترجع تشغّل كليب الدرس القديم على شاشة تانية. */
    try { if (window.AudioBus && AudioBus.stopAll) AudioBus.stopAll(); } catch (eAB) {}
    try { if (window.clearAudioTimers) window.clearAudioTimers(); } catch (eT) {}
    try { if (window.HeroVoice && HeroVoice.stop) HeroVoice.stop(); } catch (e) {}
    try { if (window.SuraAudio && SuraAudio.stop) SuraAudio.stop(); } catch (eSA) {}
    try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e) {}
    try { if (window.Sound && Sound.stop) Sound.stop(); } catch (e) {}
    try {
      var as = document.querySelectorAll('audio');
      for (var i = 0; i < as.length; i++) { try { as[i].pause(); as[i].currentTime = 0; } catch (e) {} }
    } catch (e) {}
  }
  window.__playingAudio = function () {
    if (window.AudioBus && AudioBus.playingCount) return AudioBus.playingCount();
    var as = document.querySelectorAll('audio'), n = 0;
    for (var i = 0; i < as.length; i++) if (!as[i].paused && as[i].currentTime > 0) n++;
    return n;
  };

  function render() {
    /* بره شاشة الاختبار: عدّاد النجوم بيرجع لإجمالي الطفل */
    try { if (!/^#\/(test|bridge)\//.test(String(location.hash || ''))) window.__testStars = null; } catch (eTS0) {}
    /* أول رسم: نشيل سكيلتون الإقلاع (بيترسم قبل أي JS) */
    try { var _bs = document.getElementById('boot-skel'); if (_bs && _bs.parentNode) _bs.parentNode.removeChild(_bs); } catch (eBS) {}
    /* أوفيرلاي الاحتفال بيتركّب على body ومابيتشالش لوحده — كان بيفضل عالق فوق
       صفحة الدروس بعد ما الطفل يرجع من اللعبة. أي تنقّل بينضّفه. */
    try {
      var _ovs = document.querySelectorAll('.cel-overlay');
      for (var _oi = 0; _oi < _ovs.length; _oi++) { if (_ovs[_oi].parentNode) _ovs[_oi].parentNode.removeChild(_ovs[_oi]); }
      if (document.body && document.body.style && document.body.style.overflow === 'hidden') document.body.style.overflow = '';
    } catch (eOv) {}
    var p = parse();
    var name = p[0] || 'home';
    /* أول مرة: مفيش شخصية محفوظة → شاشة الاختيار، إلا لو رايح لوحة الأبوين */
    if (window.KidProfile && !KidProfile.has() && name !== 'welcome' && name !== 'parents' && name !== 'hw' && name !== 'homework' && name !== 'revision' && name !== 'test' && name !== 'exam' && name !== 'tests') name = 'welcome';
    /* بوابة الجاهزية: مفيش رسم لأي شاشة دروس قبل ما مستوى الطفل يتحمّل —
       كان بيحصل إن الشاشة ترسم مستوى افتراضي وتتحوّل بعده (قفزة أول ثانية) */
    var lessonScreens = { home: 1, level: 1, subject: 1, book: 1, dars: 1, unit: 1, lesson: 1, ar: 1, letter: 1, num: 1, number: 1 };
    if (lessonScreens[name] && state.curLevel == null) {
      if (!window.__levelWait) {
        window.__levelWait = true;
        var tries = 0;
        (function waitLevel() {
          if (state.curLevel != null || ++tries > 60) { window.__levelWait = false; render(); return; }
          setTimeout(waitLevel, 50);
        })();
      }
      var sk = document.createElement('section');
      sk.className = 'screen screen-skeleton';
      sk.setAttribute('aria-busy', 'true');
      sk.innerHTML = '<div class="sk-card"></div><div class="sk-card"></div><div class="sk-card"></div>';
      currentTab = 'home';
      var _app = document.getElementById('app');
      if (_app) { _app.innerHTML = ''; _app.appendChild(sk); }
      return;
    }
    stopAllAudio();
    var view;
    switch (name) {
      case '': case 'home': view = Screens.home(); currentTab = 'home'; break;
      case 'ar': view = p[1] != null ? Screens.letter(p[1]) : Screens.ar(); currentTab = 'ar'; break;
      case 'letter': view = Screens.letterAll(p[1]); currentTab = 'ar'; break;
      case 'num': view = p[1] != null ? Screens.number(p[1]) : Screens.num(); currentTab = 'num'; break;
      case 'number': view = Screens.number(p[1]); currentTab = 'num'; break;
      case 'en': view = p[1] != null ? Screens.enLetter(p[1]) : Screens.en(); currentTab = 'en'; break;
      case 'done': view = Screens.done(); currentTab = 'home'; break;
      case 'unit': view = Screens.unit(p[1]); currentTab = 'home'; break;
      case 'lesson': view = Screens.lesson(p[1], p[2]); currentTab = 'home'; break;
      case 'sections': view = Screens.sections ? Screens.sections() : Screens.games(); currentTab = 'games'; break;
      case 'section': view = Screens.section ? Screens.section(p[1]) : Screens.games(); currentTab = 'games'; break;
      case 'games': view = Screens.games(); currentTab = 'games'; break;
      case 'hub': view = Screens.hub(); currentTab = 'games'; break;
      case 'welcome': view = (window.KidProfile ? KidProfile.screen(p[1] === 'edit') : Screens.home()); currentTab = 'home'; break;
      case 'duel': view = Screens.duel ? Screens.duel() : Screens.home(); currentTab = 'games'; break;
      case 'quiz': view = Screens.quiz ? Screens.quiz() : Screens.home(); currentTab = 'games'; break;
      case 'review': view = Screens.review ? Screens.review(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'videos': view = Screens.videos ? Screens.videos() : Screens.home(); currentTab = 'videos'; break;
      case 'watch': view = Screens.watch ? Screens.watch(p[1]) : Screens.home(); currentTab = 'videos'; break;
      case 'hikayat':
        view = Screens.hikayat
          ? (p[2] != null ? Screens.hikayatScene(p[1], p[2])
            : (p[1] ? Screens.hikayatEp(p[1]) : Screens.hikayat()))
          : Screens.home();
        currentTab = 'videos'; break;
      case 'level': view = Screens.level ? Screens.level(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'subject': view = Screens.subject ? Screens.subject(p[1], p[2]) : Screens.home(); currentTab = 'home'; break;
      case 'book': view = Screens.book ? Screens.book(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'write': view = Screens.write ? Screens.write(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'sura': view = Screens.sura ? Screens.sura(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'bridge':
        view = Screens.bridge ? Screens.bridge(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'test':
        view = Screens.test ? Screens.test(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'exam':
        view = Screens.exam ? Screens.exam(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'tests':
        view = Screens.testsHome ? Screens.testsHome() : Screens.home(); currentTab = 'home'; break;
      case 'revision':
        view = Screens.revision ? Screens.revision(p[1], p[2]) : Screens.home(); currentTab = 'home'; break;
      case 'hw':
        view = Screens.homework ? Screens.homework(p[1]) : Screens.home(); currentTab = 'home'; break;
      case 'homework':
        view = Screens.homeworkManager ? Screens.homeworkManager() : Screens.home(); currentTab = 'home'; break;
      case 'dars':
        /* درس فوق صف الطفل؟ توست ويرجع زي شاشة المستوى */
        if (window.Unlock && Unlock.canSeeLevel && typeof CURRICULUM !== 'undefined') {
          var bkLv = null, bkId = p[1] || '';
          CURRICULUM.forEach(function (lv) {
            (lv.subjects || []).forEach(function (su) {
              (su.books || []).forEach(function (bk) { if (bk.id === bkId) bkLv = lv.id; });
            });
          });
          /* دروس صف الطفل نفسه مسموحة دايمًا — الشارة ما تظهرش على صفه */
          var ownLv = (state && (state.grade || state.curLevel)) || '';
          try {
            if (!ownLv && window.KidProfile && KidProfile.get) ownLv = String((KidProfile.get() || {}).level || '');
          } catch (eOwn) {}
          if (bkLv && ownLv && String(bkLv) === String(ownLv)) bkLv = null;
          if (bkLv && !Unlock.canSeeLevel(bkLv)) {
            if (App.toast) App.toast('الدرس ده فوق صفك');
            try { location.hash = '#/home'; } catch (e) {}
            view = Screens.home(); currentTab = 'home'; break;
          }
        }
        view = Screens.dars ? Screens.dars(p[1], p[2]) : Screens.home(); currentTab = 'home';
        if (window.Usage && window.CURRICULUM) {
          try {
            var _bk = null;
            CURRICULUM.forEach(function (lv) { (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (b) { if (b.id === p[1]) _bk = b; }); }); });
            var _ls = _bk && _bk.lessons ? _bk.lessons[+p[2]] : null;
            if (_ls) Usage.lesson(_ls.id, _ls.title);
          } catch (e) {}
        }
        break;
      case 'lessons': view = Screens.lessonsTab ? Screens.lessonsTab() : Screens.home(); currentTab = 'lessons'; break;
      case 'game': view = Screens.game(p[1]); currentTab = 'games'; break;
      case 'trace': view = Screens.trace(p[1], p[2]); currentTab = 'ar'; break;
      case 'parents': view = Screens.parents(); currentTab = 'parents'; break;
      case 'report': view = Screens.report ? Screens.report() : Screens.parents(); currentTab = 'parents'; break;
      case 'roster': view = Screens.roster ? Screens.roster() : Screens.parents(); currentTab = 'parents'; break;
      case 'board': view = Screens.board ? Screens.board() : Screens.home(); currentTab = 'home'; break;
      case 'admin': view = Screens.admin ? Screens.admin() : Screens.parents(); currentTab = 'parents'; break;
      case 'stats': view = Screens.stats ? Screens.stats() : Screens.parents(); currentTab = 'parents'; break;
      case 'duel-online': view = Screens['duel-online'] ? Screens['duel-online']() : Screens.home(); currentTab = 'games'; break;
      case 'privacy': view = Screens.privacy ? Screens.privacy() : Screens.home(); currentTab = 'parents'; break;
      case 'terms': view = Screens.terms ? Screens.terms() : Screens.home(); currentTab = 'parents'; break;
      case 'cert': view = Screens.cert(); currentTab = 'cert'; break;
      case 'album': view = Screens.album ? Screens.album() : Screens.cert(); currentTab = 'cert'; break;
      case 'journey': view = Screens.journey ? Screens.journey() : Screens.home(); currentTab = 'home'; break;
      default: view = Screens.home(); currentTab = 'home';
    }
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(view);
    /* #app هو اللي بيسكرول، مش النافذة: من غير السطر ده الشاشة الجديدة بتفتح على سكرول اللي قبلها.
       النتيجة كانت: تاب «الدروس» بيفتح مزحلق ٩٧px، ففلتر المراحل بيقعد تحت الهيدر واللمسة بتروح للهيدر. */
    var routeKey = name + '|' + p.slice(1).join('/');
    if (render.__route !== routeKey) { render.__route = routeKey; app.scrollTop = 0; }
    /* كروت الألعاب المقفولة: بتقول اسم الدرس اللي بيفتحها وبتوّدي عليه */
    if (window.Unlock && Unlock.decorate) { try { Unlock.decorate(app); } catch (e) {} }
    /* ترحيب حمزة وتسنيم: يبدأ من الأول كل مرة ترجع للرئيسية */
    if ((name === 'home' || name === '') && window.HeroVoice && HeroVoice.start) { try { HeroVoice.start(); } catch (e) {} }
    /* حمزة وتسنيم جوّه شاشة اللعب */
    if (name === 'game' && window.Characters) {
      /* بوابة الصوت بس — الشخصيات المرسومة اتشالت من شاشة اللعب (شكلها ماكانش لايق) */
      try { Characters.hook(); } catch (e) {}
    }
    document.body.classList.toggle('game-mode', name === 'game');
    document.body.classList.toggle('dars-mode', name === 'dars');
    document.body.classList.toggle('videos-mode', name === 'videos');
    document.body.classList.toggle('watch-mode', name === 'watch');
    document.body.classList.toggle('sec-mode', name === 'sections' || name === 'section');
    document.body.classList.toggle('home-mode', name === 'home' || name === '');
    document.body.classList.toggle('browse-mode',
      ['home', 'level', 'subject', 'book', 'games', 'videos', 'dars', 'duel', 'roster', 'quiz', 'board', 'admin', 'stats', 'duel-online'].indexOf(name) >= 0);
    window.scrollTo(0, 0); pinTop();
    // التابات
    Array.prototype.forEach.call(document.querySelectorAll('#tabs a'), function (a) {
      a.classList.toggle('active', a.dataset.tab === currentTab);
    });
    // زر الرجوع
    var back = document.getElementById('btn-back');
    var isRoot = ['home', 'ar', 'num', 'en', 'games', 'videos'].indexOf(name) >= 0 && p[1] == null;
    back.classList.toggle('hidden', isRoot);
    // اللوجو
    document.getElementById('logo').innerHTML = '<span class="logo-wrap">عالم حمزة<span class="logo-sub">تعلّم والعب</span></span><span class="logo-star">⭐</span>';
    // النجمة
    starsLoad();
    /* الرقم العربي ٥ بيترسم دايرة في الخط ده وبيتقري ٠ — العدّاد لاتيني معزول */
    var _scEl = document.getElementById('star-count');
    /* الطفل بيقرا العدّاد — بالكلام: «نجمة واحدة» بدل «1» */
    _scEl.textContent = starsAr(starsTotal());
    Sound.stop();
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'file:') return;
    window.addEventListener('load', function () {
      /* updateViaCache:'none' = المتصفح يسأل عن sw.js نفسه دايمًا، والريلود منسّق من selfupdate.js فقط */
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    });
  }

  function init() {
    load();
    /* تثبيت هوية الجلسة مرة واحدة: currentId لو صالح، وإلا أول بروفايل. */
    try {
      var _id0 = String(store.currentId || '');
      if (!_id0 || !profileById(_id0)) _id0 = String(((store.profiles || [])[0] || {}).id || '');
      window.__sid = _id0 || null;
      if (_id0 && store.currentId !== _id0) { store.currentId = _id0; try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (eS3) {} }
    } catch (eS4) {}
    registerSW();
    if (window.Mascot) Mascot.mountHeader();
    /* «الشل الفاضي»: على بروفايل جديد نافذة «مين بيلعب؟» بتفضل مفتوحة فوق أي
       مسار مباشر (#/dars، #/test…) فالمستخدم يشوف شاشة فاضية وراها.
       أول ما المسار يبقى درس/اختبار/كتابة بنقفلها. */
    try {
      var _closePickerOnRoute = function () {
        if (!/^#\/(dars|test|write|bridge)\//.test(String(location.hash || ''))) return;
        var nm = document.getElementById('name-modal');
        if (nm && nm.parentNode) { nm.classList.remove('show'); nm.parentNode.removeChild(nm); }
      };
      window.addEventListener('hashchange', _closePickerOnRoute);
      setTimeout(_closePickerOnRoute, 600);
    } catch (eNP) {}
    window.addEventListener('hashchange', function (e) {
      /* الرجوع من درس ممنوع يرمي الطفل على شاشة قفل الأبوين (#/parents). */
      var _from = ''; try { _from = e && e.oldURL ? new URL(e.oldURL).hash : ''; } catch (e9) {}
      var _to = location.hash || '';
      if (/^#\/(dars|letter|game|test|bridge|write|sura)\//.test(_from) && /^#\/parents\b/.test(_to)) {
        try { location.replace(location.pathname + location.search + '#/lessons'); } catch (e8) { location.hash = '#/lessons'; }
        return;
      }
      /* قفل الدوس بعد التنقّل: دوسة واحدة ماتنزلش على تايل في الشاشة الجديدة. */
      /* أي تنقّل بيوقف كل صوت شغال — كليب الدرس كان بيكمّل على الرئيسية
         وعلى اللعبة وعلى صفحة السورة بعد الخروج. */
      try { if (window.AudioBus && AudioBus.stopAll) AudioBus.stopAll(); } catch (eAB) {}
      window.__navLockUntil = Date.now() + 280;
      if (window.__clearAutoNext) { try { window.__clearAutoNext(); } catch (e) {} }
      if (window.Sound && Sound.ui) Sound.ui('nav');
      render();
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      /* قفل الدوس: أول ٢٨٠ مللي بعد التنقّل بتتبلع (الضغطة اللي عدّت على تايل تحتها). */
      if (window.__navLockUntil && Date.now() < window.__navLockUntil && t && t.closest && t.closest('.cell, .tile, .game-card, .lv-card')) {
        e.preventDefault(); e.stopPropagation(); return;
      }
      if (t && t.closest && t.closest('button, a, .cell, .opt, .tile, .game-card, .lv-card')) {
        if (window.Sound && Sound.ui) Sound.ui('click');
      }
    }, true);
    if (window.Sound && Sound.uiLoad) { try { Sound.uiLoad(); } catch (e) {} }
    document.getElementById('btn-back').addEventListener('click', function () {
      Sound.sfx.tap();
      /* v972: زرار الرجوع كله على دالة واحدة — Nav.back()
         (ستاك واحد لكل الشاشات: الدرس خطوة خطوة · الجسر · اللعبة · الفيديو · الامتحان) */
      if (window.Nav && Nav.back) { try { Nav.back(); } catch (eNB) {} return; }
      /* «←» بيروح لوالد ثابت — history.back() كان بيرجع لللي دخل منه الطفل:
         من الجسر كان بيرجع للعبة من جولة ١، ومن خطوة ١ بيروح للجسر. */
      var _h = String(location.hash || '');
      var _m = /^#\/dars\/([^\/?]+)/.exec(_h);
      if (_m) {
        /* إحنا أصلًا في قائمة الكتاب؟ يبقى الرجوع للتاب «الدروس» مش لنفس الصفحة
           (كان زرار ميت: بيحط نفس الـhash فمافيش تنقّل). */
        if (!/\/\d+/.test(_h)) { go('#/lessons'); return; }
        go('#/dars/' + _m[1]); return;
      }
      if (/^#\/(bridge|test)\//.test(_h)) {
        /* شاشة الاختبار/النتيجة: نرجع لقائمة دروس الكتاب اللي الدرس بتاعه —
           كانت بتروح #/home. بنوصل من id الدرس لـid الكتاب. */
        var _lid = String(_h).split('/')[2] || '';
        var _bk2 = '';
        try {
          (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []).forEach(function (L) {
            (L.subjects || []).forEach(function (su) {
              (su.books || []).forEach(function (b) {
                (b.lessons || []).forEach(function (ls) { if (String(ls.id) === _lid) _bk2 = b.id; });
              });
            });
          });
        } catch (eBk) {}
        go(_bk2 ? ('#/dars/' + _bk2) : '#/home'); return;
      }
      /* ممنوع history.back(): كان بيرجّع الطفل لـ#/parents (بوابة الأهل بسؤال
         رياضيات) لو دي كانت الشاشة اللي قبلها. الرجوع بقى ثابت لكل مسار. */
      if (/^#\/game\//.test(_h) || /^#\/write\//.test(_h)) { go('#/lessons'); return; }
      if (/^#\/lessons/.test(_h)) { go('#/home'); return; }
      if (/^#\/parents/.test(_h)) { go('#/home'); return; }
      go('#/home');
    });
    document.getElementById('btn-parents').addEventListener('click', function () {
      Sound.sfx.tap();
      go('#/parents');
    });
    document.body.addEventListener('touchstart', function () { Sound.unlock(); }, { once: true });
    document.body.addEventListener('click', function () { Sound.unlock(); }, { once: true });
    render();
    /* أول مرة: شاشة اختيار الشخصية قبل أي حاجة */
    try { if (window.KidProfile && !KidProfile.has()) go('#/welcome'); } catch (e) {}
  }

  return {
    init: init, go: go, render: render, addStars: addStars, switchChild: switchChild, arNum: arNum, lessonCount: lessonCount, checkLevelUp: checkLevelUp,
    profiles: profiles, fullProfiles: fullProfiles, addProfile: addProfile, switchProfile: switchProfile, clearBoardFlags: clearBoardFlags,
    deleteProfile: deleteProfile, currentProfileId: currentProfileId,
    exportProfile: exportProfile, importProfile: importProfile,
    AVATARS: AVATARS, COLORS: AV_COLORS,
    settings: settings, save: save, state: state, markLearned: markLearned, awardDone: awardDone, numBdi: numBdi, stars: starsTotal,
    el: el, toast: toast, confetti: confetti, mascotSVG: mascotSVG, Screens: Screens, hydrateProgress: hydrateProgress,
    lettersAr: lettersAr, starsAr: starsAr, countAr: countAr,
    refreshStars: function () {
      var e0 = document.getElementById('star-count'); if (!e0) return;
      e0.setAttribute('dir', 'ltr');
      /* في وسط الاختبار العدّاد بيعرض نجوم الاختبار (window.__testStars) —
         إعادة رسم الهيدر كانت بترجّعه ٠ فبيبان واقف طول الأسئلة. */
      /* v968: لو مفيش اختبار شغال، العدّاد يقرا من نفس مصدر الشهادة (starsTotal) مش من undefined */
      var ov = (window.__testStars != null) ? window.__testStars : starsTotal();
      /* الطفل بيقرا العدّاد — بالكلام مش أرقام (٥ الصغيرة بتتقري ٠) */
      e0.textContent = starsAr(ov);
    }
  };
})();

window.confetti = function (n) { App.confetti(n); };
window.praise = window.praise || function () { return 'أحسنت!'; };

document.addEventListener('DOMContentLoaded', App.init);
/* التحديث الذاتي ومراقبة controllerchange موحّدين في selfupdate.js (v1048) —
   ممنوع وجود مستمعين متكررين هنا أو مسح كاش السور الأوفلاين (rodaty-sura-audio). */

/* ==== طابور تسجيل الدروس (أوفلاين-فيرست) ====
   الدرس بيتحفظ في طابور محلي أول ما الطفل يخلّصه، وبيتبعت للسيرفر لما النت يبقى موجود.
   قبل كده كان نداء واحد بـ.catch فاضي: لو النت وقع، الدرس يضيع من السيرفر للأبد. */
(function () {
  if (!window.fetch) return;
  function key(code) { return 'rodaty.srv.pending.' + String(code || '').toUpperCase(); }
  function read(code) { try { return JSON.parse(localStorage.getItem(key(code)) || '[]') || []; } catch (e) { return []; } }
  function write(code, arr) { try { localStorage.setItem(key(code), JSON.stringify(arr.slice(-300))); } catch (e) {} }
  function tokenOf(code) {
    try { return (JSON.parse(localStorage.getItem('rodaty.srv.tok.' + String(code).toUpperCase()) || '{}') || {}).t || ''; } catch (e) { return ''; }
  }
  /* عدّاد محاولات لكل درس — عشان ٤٠١ مايتجرّبش في كل لوب */
  function tkey(code) { return 'rodaty.srv.pending.tries.' + String(code || '').toUpperCase(); }
  function tries(code) { try { return JSON.parse(localStorage.getItem(tkey(code)) || '{}') || {}; } catch (e) { return {}; } }
  function bumpTry(code, lid) {
    try {
      var t = tries(code); t[lid] = (+t[lid] || 0) + 1;
      localStorage.setItem(tkey(code), JSON.stringify(t));
      return t[lid];
    } catch (e) { return 0; }
  }
  function clearTry(code, lid) {
    try { var t = tries(code); delete t[lid]; localStorage.setItem(tkey(code), JSON.stringify(t)); } catch (e) {}
  }
  /* محاولة تجديد توكن الطفل مرة واحدة (دخول بالكود) */
  function refreshToken(code) {
    return fetch('/api/child/login', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: code })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.token) return false;
        try { localStorage.setItem('rodaty.srv.tok.' + String(code).toUpperCase(), JSON.stringify({ t: j.token })); } catch (e) {}
        return true;
      }).catch(function () { return false; });
  }
  function post(code, lid) {
    var tk = tokenOf(code);
    var hd = { 'content-type': 'application/json' };
    if (tk) hd.authorization = 'Bearer ' + tk;
    return fetch('/api/kid/lesson-done', {
      method: 'POST', headers: hd,
      body: JSON.stringify({ code: code, lesson_id: String(lid) })
    });
  }
  function send(code, lid, retried) {
    /* الدرس مايتشالش من الطابور غير بإرسال ناجح (٢٠٠/٤٠٩). أي فشل = يفضل. */
    return post(code, lid).then(function (r) {
      if (r && (r.ok || r.status === 409)) {
        write(code, read(code).filter(function (x) { return x !== String(lid); }));
        clearTry(code, lid);
        return r;
      }
      if (r && r.status === 401 && !retried) {
        /* ٤٠١: جرّب تجديد التوكن مرة واحدة وبعدها ابعت تاني */
        return refreshToken(code).then(function (ok) {
          if (ok) return send(code, lid, true);
          bumpTry(code, lid);
          return r;
        });
      }
      if (r && r.status === 401) {
        /* فشل التجديد: الصف يفضل في الطابور، ومحاولة تانية في الفتح الجاي بس */
        bumpTry(code, lid);
        paused[lid] = true;
        return r;
      }
      bumpTry(code, lid);
      return r;
    }).catch(function (e) { bumpTry(code, lid); throw e; });
  }
  var paused = {};
  var Q = {
    add: function (code, lid) {
      if (!code || !lid) return;
      var arr = read(code);
      if (arr.indexOf(String(lid)) < 0) arr.push(String(lid));
      write(code, arr);
      send(code, lid).catch(function () {});
    },
    flush: function (code) {
      if (!code) return;
      if (window.navigator && navigator.onLine === false) return;
      read(code).forEach(function (lid) {
        /* اللي فشل توكنه في الفتح ده مايتجرّبش تاني لحد الفتح الجاي */
        if (paused[lid]) return;
        send(code, lid).catch(function () {});
      });
    },
    count: function (code) { return read(code).length; },
    tries: function (code) { return tries(code); },
    waiting: function (code) { return read(code).length; }
  };
  window.KidQueue = Q;
  window.addEventListener('online', function () {
    try {
      var cf = JSON.parse(localStorage.getItem('rodaty.srv.cfg') || 'null');
      if (cf && cf.kid) Q.flush(String(cf.kid).toUpperCase());
    } catch (e) {}
  });
  /* عند فتح التطبيق: تفضية أي دروس اتسجلت أوفلاين */
  setTimeout(function () {
    try {
      var cf = JSON.parse(localStorage.getItem('rodaty.srv.cfg') || 'null');
      if (cf && cf.kid) Q.flush(String(cf.kid).toUpperCase());
    } catch (e) {}
  }, 2500);
})();

