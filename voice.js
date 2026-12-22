/* عالم حمزة — صوت التطبيق: ملفات مسجّلة بصوت واحد ثابت (مفيش TTS بتاع المتصفح خالص)
   كل كليب بيتحمّل وقت الحاجة بس، وبيتكاش أوفلاين بعد أول تشغيل.
   لو الكليب مش موجود، الزرار 🔊 بيختفي بدل ما يشغّل صوت تاني. */
const Voice = (function () {
  var BASE = 'assets/sounds/';
  /* ?v= على كل كليب: الملفات بتتبدّل بنفس الاسم، فالكاش القديم مايتخدمش */
  function clipURL(key) { return BASE + key + '.mp3?v=' + (window.ASSET_V || '1'); }
  /* مفيش كاش دائم للفهرس: بنقراه من الشبكة كل تحميل (١٠ كيلو) وبنسكنه في الذاكرة للصفحة.
     كده مستحيل يفضل فهرس قديم محبوس في المتصفح مهما اتبنى الفهرس من جديد. */
  function LS() { return null; }
  var index = null;
  var loading = null;
  var current = null;
  var KEY = {
    'ا': 'alef', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jeem', 'ح': 'hha', 'خ': 'kha',
    'د': 'dal', 'ذ': 'thal', 'ر': 'ra', 'ز': 'zay', 'س': 'seen', 'ش': 'sheen', 'ص': 'sad',
    'ض': 'dad', 'ط': 'taa', 'ظ': 'zaa', 'ع': 'ain', 'غ': 'ghain', 'ف': 'fa', 'ق': 'qaf',
    'ك': 'kaf', 'ل': 'lam', 'م': 'meem', 'ن': 'noon', 'ه': 'ha', 'و': 'waw', 'ي': 'ya',
    /* الحروف الزيادة (قسم «الهمزات وألف المد»): كان مالهمش مفتاح خالص،
       فـletterKey بترجّع null ومفيش صوت بيتطلب أصلًا. */
    'ء': 'hamza', 'ؤ': 'waw-hamza', 'ئ': 'ya-hamza', 'آ': 'alef-madda'
  };

  function readLS() { /* اتشال: مفيش كاش دائم */ }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch(BASE + 'index.json?v=' + (window.ASSET_V || '1'), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        index = {};
        (list || []).forEach(function (k) { index[k] = 1; });
        /* مفيش كتابة في localStorage */
        return index;
      })
      .catch(function () { if (!index) index = {}; return index; });
    return loading;
  }

  function has(key) {
    if (!index) readLS();
    return !!(index && index[key]);
  }

  /* منع البدء المزدوج لنفس الكليب: الرندر بيتنادى مرتين فبيتولد استدعاءين
     متتاليين لنفس المفتاح (١٧ مللي بينهم) والطفل بيسمع أول مقطع مرتين. */
  var _lastStart = { key: '', t: 0, audio: null };

  /* «الصوت مش جاهز» — قبل كده أي مفتاح ناقص أو خطأ تحميل كان بيسيب الطفل في صمت
     تام: play() بترجع false ومفيش أي حاجة على الشاشة. دلوقتي الحالة بتبان. */
  var _toastEl = null, _toastT = 0;
  function notReady() {
    /* مفيش توست تقني للطفل في المسار العادي: «الصوت مش جاهز» بيقوله إن التطبيق
       باظ. بيظهر بس في وضع الفحص ?qa=1. */
    try { if (!new URLSearchParams(location.search).has('qa')) return; } catch (eNR) { return; }
    try {
      if (!_toastEl) {
        _toastEl = document.createElement('div');
        _toastEl.className = 'voice-toast';
        _toastEl.setAttribute('role', 'status');
        _toastEl.setAttribute('dir', 'rtl');
        document.body.appendChild(_toastEl);
      }
      /* نص ودود مش تقني: الطفل مايقولوش «الصوت مش جاهز» كأن التطبيق باظ */
      _toastEl.textContent = '🔇 استنى ثانية…';
      _toastEl.classList.add('is-on');
      clearTimeout(_toastT);
      _toastT = setTimeout(function () { try { _toastEl.classList.remove('is-on'); } catch (e) {} }, 2600);
    } catch (e) {}
  }
  window.__voiceNotReady = notReady;

  /* مصدر واحد لتسلسل «إجابة غلط» — يستخدمه الاختبار واللعبة مع بعض:
     غلط · ده حرف (اللي داس عليه) · وإحنا بندور على حرف (الصح) · جرّب تاني
     pressedKey/correctKey = مفاتيح كليبات (letter-* أو name-*). */
  /* نص الشريط الموحّد للإجابة الغلط — نفس الصيغة في كل شاشة.
     isLetter=false للأسئلة اللي إجابتها كلمة مش حرف. */
  window.wrongStrip = function (pressedLabel, correctLabel, isLetter) {
    var P = String(pressedLabel == null ? '' : pressedLabel).trim();
    var C = String(correctLabel == null ? '' : correctLabel).trim();
    /* «حرف» في الجزء الأول بس: الكليب المسجّل بيقول «ده حرف» + اسم الحرف،
       وبعدها «وإحنا بندور على» + الاسم من غير «حرف». النص لازم يطابق الصوت
       كلمة بكلمة. مسار الكلمات مابيقولش «ده حرف» أصلًا (isLetter === false). */
    var kind = (isLetter === false) ? '' : 'حرف ';
    if (!P && !C) return 'غلط — جرّب تاني';
    /* مسار الكلمات: الأوديو بيقول «غلط» + الكلمة على طول (مفيش كليب «ده»)،
       فالنص مايقولش «ده» عشان يطابق الصوت. */
    var lead = (isLetter === false) ? '' : 'ده ';
    if (!P) return 'غلط — وإحنا بندور على «' + C + '»';
    if (!C) return 'غلط — ' + lead + kind + '«' + P + '»';
    return 'غلط — ' + lead + kind + '«' + P + '»، وإحنا بندور على «' + C + '»';
  };

  /* تحميل كليبات تسلسل الغلط مقدّمًا: أول ضغطة غلط كانت بتاخد ~٢ ثانية
     قبل ما تسمع حاجة (الطفل بيفتكر البرنامج باظ). */
  window.warmWrong = function (extra) {
    try {
      var ks = ['ui-wrong2', 'conn-deh-harf', 'conn-bendawwar', 'game-try-again'];
      (extra || []).forEach(function (k) { if (k) ks.push(k); });
      ks.forEach(function (k) { try { if (Voice.warm) Voice.warm(k); } catch (e) {} });
      if (Voice.loadIndex) { try { Voice.loadIndex(); } catch (e2) {} }
    } catch (e) {}
  };

  window.playWrong = function (pressedKey, correctKey, o) {
    o = o || {};
    var _done = false;
    var _fire = function () { if (_done) return; _done = true; try { if (o.onEnd) o.onEnd(); } catch (e) {} };
    var seq = ['ui-wrong2'];
    if (o.letters) {
      seq.push('conn-deh-harf');
      if (pressedKey) seq.push(pressedKey);
      seq.push('conn-bendawwar');
      if (correctKey) seq.push(correctKey);
    } else if (pressedKey) {
      seq.push(pressedKey);
      /* مسار الكلمات: لازم يقول كمان «وإحنا بندور على (الإجابة الصح)» —
         كان النص مكتوب والصوت مش بينطقه، والطفل اللي مش بيقرا يضيع. */
      if (correctKey) { seq.push('conn-bendawwar'); seq.push(correctKey); }
    }
    seq.push('game-try-again');
    try {
      var plan = seq.filter(function (k) { return k && (!window.Voice || !Voice.has || Voice.has(k)); });
      if (Voice.seq && plan.length) {
        /* الحارس جوه seq لكل كليب (مدته الفعلية + ١.٥ث) — مفيش سقف ثابت هنا */
        Voice.seq(plan, { onEnd: _fire });
        return;
      }
      if (Voice.play) { Voice.play('ui-wrong2', { onEnd: _fire }); setTimeout(_fire, 4000); return; }
    } catch (e) {}
    return null;
  };

  function play(key, opts) {
    opts = opts || {};
    try {
      if (_lastStart.key === key && _lastStart.audio && !_lastStart.audio.paused &&
          (performance.now() - _lastStart.t) < 500) {
        if (opts.onEnd) { _lastStart.audio.addEventListener('ended', function () { try { opts.onEnd(); } catch (eE) {} }, { once: true }); }
        return Promise.resolve(true);
      }
    } catch (eD) {}
    if (window.Sound && !Sound.isEnabled()) { if (opts.onEnd) opts.onEnd(); return Promise.resolve(false); }
    return loadIndex().then(function (ix) {
      if (!ix[key]) { if (!opts.silent) notReady(); if (opts.onEnd) opts.onEnd(); return false; }
      return new Promise(function (res) {
        var done = false;
        function finish(ok) {
          if (done) return;
          done = true;
          if (opts.onEnd) opts.onEnd();
          res(ok);
        }
        try {
          stop();
          /* نفس العنصر يتعاد استخدامه لو الكليب متحمّل قبل كده (warm) */
          var a = warmCache[key] || new Audio(clipURL(key));
          a.preload = 'auto';
          try { a.currentTime = 0; } catch (e) {}
          current = a;
          try { window.__voiceAudio = a; } catch (e) {}
          a.addEventListener('playing', function () {
            if (window.__avLog) window.__avLog.push({ ev: 'playing', key: key, t: Math.round(performance.now()*10)/10, ct: Math.round(a.currentTime*1000)/1000 });
            if (opts.onStart) { try { opts.onStart(a); } catch (e) {} }
          }, { once: true });
          a.onended = function () { finish(true); };
          a.onerror = function () { if (!opts.silent) notReady(); finish(false); };
          try { _lastStart = { key: key, t: performance.now(), audio: a }; } catch (eLS) {}
          var pr = a.play();
          /* لو التشغيل اتقطع (AbortError من stop() بتاع كليب تاني) السلسلة تكمّل مش تقف */
          if (pr && pr.catch) pr.catch(function () { finish(false); });
        } catch (e) { finish(false); }
      });
    });
  }

  /* تحميل كليب قبل ما نعرض الفقاعة: عشان الصوت يبدأ في نفس لحظة الظهور */
  var warmCache = {};
  function warm(key) {
    return loadIndex().then(function (ix) {
      if (!ix[key]) return false;
      var a = warmCache[key];
      if (!a) { try { a = new Audio(clipURL(key)); a.preload = 'auto'; a.load(); } catch (e) { return false; } warmCache[key] = a; }
      if (a.readyState >= 2) return true;
      return new Promise(function (res) {
        var done = false;
        function fin(v) { if (done) return; done = true; res(v); }
        a.addEventListener('canplay', function () { fin(true); }, { once: true });
        a.addEventListener('canplaythrough', function () { fin(true); }, { once: true });
        a.addEventListener('error', function () { fin(false); }, { once: true });
        setTimeout(function () { fin(a.readyState >= 2); }, 2500);
      });
    });
  }

  function stop() {
    if (current) { try { current.pause(); current.currentTime = 0; } catch (e) {} current = null; }
  }

  /* زرار 🔊: يختفي لو الكليب مش موجود */
  function bind(btn, key, after, onStart) {
    if (!btn) return btn;
    var keys = Object.prototype.toString.call(key) === '[object Array]' ? key.filter(Boolean) : [key];
    btn.style.display = 'none';
    loadIndex().then(function (ix) {
      var hit = null;
      for (var i = 0; i < keys.length; i++) { if (keys[i] && ix[keys[i]]) { hit = keys[i]; break; } }
      if (!hit) return;
      btn.style.display = '';
      btn.onclick = function (e) {
        e.preventDefault();
        if (window.Sound) Sound.unlock();
        play(hit, { onEnd: after, onStart: onStart });
      };
    });
    return btn;
  }

  /* تشغيل كليب ورا كليب (جملة = كليبين/تلاتة مسجّلين) */
  function seq(keys, opts) {
    var list = (keys || []).filter(Boolean);
    if (!list.length) { if (opts && opts.onEnd) opts.onEnd(); return; }
    loadIndex().then(function (ix) {
      var playable = list.filter(function (k) { return ix[k]; });
      if (!playable.length) { if (opts && opts.onEnd) opts.onEnd(); return; }
      var i = 0;
      /* حارس لكل كليب: لو ended ماجاش (فشل تحميل/المتصفح وقف)، نكمّل بعد
         مدة الكليب الفعلية + ١.٥ ثانية — مش برقم ثابت للتسلسل كله. */
      function next() {
        if (i >= playable.length) { if (opts && opts.onEnd) opts.onEnd(); return; }
        var key = playable[i++];
        var moved = false;
        var timer = null;
        var go = function () { if (moved) return; moved = true; if (timer) clearTimeout(timer); next(); };
        /* حارس ابتدائي لو الكليب مبدأش أصلًا (تحميل معلّق): ٨ ثواني وبعدها نكمّل */
        timer = setTimeout(go, 8000);
        var o2 = {
          onEnd: go,
          onStart: function (a) {
            var ms = (a && isFinite(a.duration) && a.duration > 0 ? a.duration * 1000 : 4000) + 1500;
            if (timer) clearTimeout(timer);
            timer = setTimeout(go, ms);
          }
        };
        /* ٢٢٠ مللي سكوت بين كل كليبين — طفل ٤ سنين محتاج لحظة يهضم فيها */
        var gap = (i > 1) ? 220 : 0;
        if (gap) setTimeout(function () { if (!moved) play(key, o2); }, gap);
        else play(key, o2);
      }
      next();
    });
  }

  function bareChar(ch) {
    return String(ch || '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
  }
  function letterKey(ch) {
    var k = KEY[ch] || KEY[bareChar(ch)];
    return k ? 'letter-' + k : null;
  }

  /* مفتاح كلمة: من غير تشكيل */
  function wordKey(w) { return 'word-' + String(w || '').replace(/[\u064B-\u0652\u0670]/g, ''); }

  /* أول مفتاح موجود فعلاً من قايمة مرتّبة (المسجّل القديم الأول، المولّد بعده) */
  function pick(keys) {
    var list = (keys || []).filter(Boolean);
    return loadIndex().then(function (ix) {
      for (var i = 0; i < list.length; i++) if (ix[list[i]]) return list[i];
      return null;
    });
  }
  /* يشغّل أول مفتاح متاح؛ بيرجّع Promise<key|null> */
  function playFirst(keys) {
    return pick(keys).then(function (k) { if (k) play(k); return k; });
  }
  return { loadIndex: loadIndex, play: play, warm: warm, seq: seq, stop: stop, bind: bind, has: has, letterKey: letterKey, wordKey: wordKey, pick: pick, playFirst: playFirst, KEY: KEY };
})();

/* const at top level is not a window property — expose it for the app code */
window.Voice = Voice;

/* مساعدات الصوت المسجّل: مفتاح الرقم + نطق جملة من كليبات */
window.numKey = function (n) {
  n = Number(n);
  if (n === 0) return 'num-0';
  if (n >= 1 && n <= 10) return 'pre-num-' + n;
  if (n >= 11 && n <= 20) return 'num-' + n;
  return null;
};
window.Say = function (keys) {
  if (!window.Voice) return;
  var list = (Array.isArray(keys) ? keys : [keys]).map(function (k) {
    if (typeof k === 'number') return window.numKey(k);
    return k;
  }).filter(Boolean);
  Voice.seq(list);
};