/* عالم حمزة: مؤثرات الواجهة. الصوت المنطوق من ملفات Voice فقط. */
const Sound = (function () {
  var enabled = true;
  var ctx = null;
  var unlocked = false;

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { ctx = new AC(); } catch (e) { ctx = null; } }
    }
    if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  /* تتبع الأوسيلاتورات: stopAll كان بيوقف Voice والـUI وسpeechSynthesis
     بس مش النغمات، فنغمة الواجهة كانت بتشتغل فوق أول ٥٠ مللي من نطق الحرف. */
  var _oscs = [];

  function tone(freq, dur, delay, type, vol) {
    if (!enabled) return;
    /* v939: ممنوع أي نغمة مولّدة جوه الدرس — أمين: «أصوات غريبة مش أصواتنا».
       كليبات assets/sfx و assets/sounds بتفضل شغالة. سطر واحد بيقفل الـ٣١ نداء. */
    try {
      var b = document.body;
      if (b && (b.hasAttribute('data-dars') || b.classList.contains('dars-mode') || b.classList.contains('in-lesson'))) return;
    } catch (e0) {}
    var c = ensureCtx(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol == null ? 0.16 : vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    try {
      _oscs.push(osc);
      osc.onended = function () { var i = _oscs.indexOf(osc); if (i >= 0) _oscs.splice(i, 1); };
    } catch (eT) {}
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  /* «حاول تاني» المسجّل — مصدر واحد لكل مسارات الغلط (٣٥ موقع). */
  var _tryAgain = null, _wrongAt = 0;
  function softTone() { tone(392, 0.12, 0, 'sine', 0.09); tone(330, 0.16, 0.1, 'sine', 0.08); }
  function wrongVoice() {
    /* مفيش كليب هنا خالص: «جرّب تاني» المسجّل بيتنطق مرة واحدة بس من
       playWrong (voice.js) في آخر التسلسل. هنا نغمة ناعمة + هزة بس،
       عشان مايبقاش فيه مسار تاني بينطق نفس الجملة. */
    if (!enabled) return;
    try { if (window.Haptic && Haptic.soft) Haptic.soft(); } catch (eWV0) {}
    softTone();
  }

  var sfx = {
    tap: function () { tone(520, 0.06, 0, 'triangle', 0.1); },
    tick: function () { tone(880, 0.05, 0, 'square', 0.06); },
    star: function () { tone(1046, 0.07, 0, 'sine', 0.12); tone(1318, 0.09, 0.06, 'sine', 0.1); },
    correct: function () { tone(659, 0.09, 0, 'sine', 0.14); tone(880, 0.09, 0.08); tone(1174, 0.16, 0.16); },
    /* نغمة ناعمة + هزة بس. كليب «جرّب تاني» المسجّل ممنوع يتشغّل من هنا —
       مكانه الوحيد آخر تسلسل playWrong. */
    softWrong: wrongVoice,
    pop: function () { tone(660, 0.09, 0, 'triangle', 0.12); },
    /* نغمة النقطة في التتبع — نفس نغمة شاطر: 520Hz · 0.08s · triangle */
    popDot: function () { tone(520, 0.08, 0, 'triangle', 0.12); },
    /* نهاية الضربة: أعلى شوية عشان تبان مختلفة عن النقط */
    popEnd: function () { tone(780, 0.10, 0, 'triangle', 0.14); },
    good: function () { tone(659, 0.1, 0); tone(784, 0.1, 0.09); tone(988, 0.18, 0.18); },
    /* bad = إجابة غلط (٣٥ موقع كلهم إجابات). بقت نفس «حاول تاني» الناعم —
       كانت موجة سنّ منشار حادة، والطفل بيسمعها كصوت عطل مش تشجيع. */
    bad: wrongVoice,
    win: function () { tone(523, 0.12, 0); tone(659, 0.12, 0.1); tone(784, 0.12, 0.2); tone(1046, 0.3, 0.3); },
    /* v939: كان مفيش lock في الكائن — النداء كان بياخد tap (نغمة) بدل ما يبقى ساكت */
    lock: function () {}
  };

  /* ---- أصوات الواجهة (ملفات ogg مسجّلة، مفيش حقوق) ---- */
  var UI = {};
  var UI_VOL = 0.4;
  var uiCur = null;
  var UI_FILES = { click: 'ui-click', nav: 'ui-nav', star: 'ui-star', levelup: 'ui-levelup' };
  function uiLoad() {
    Object.keys(UI_FILES).forEach(function (k) {
      if (UI[k]) return;
      try {
        var el2 = new Audio('assets/sfx/' + UI_FILES[k] + '.ogg?v=' + (window.ASSET_V || '1'));
        el2.preload = 'auto';
        el2.volume = UI_VOL;
        UI[k] = el2;
      } catch (e) {}
    });
  }
  /* صوت واحد بس في نفس اللحظة: لو دوس مرتين بسرعة، الأول يتقطع */
  function uiPlay(k) {
    if (!enabled) return;
    uiLoad();
    var s2 = UI[k];
    if (!s2) return;
    try {
      /* v913: وقّف كل أصوات الواجهة مش آخر واحد بس — كان اتنين بيلعبوا مع بعض */
      Object.keys(UI).forEach(function (kk) {
        var e3 = UI[kk];
        if (e3 && e3 !== s2 && !e3.paused) { try { e3.pause(); e3.currentTime = 0; } catch (e4) {} }
      });
      if (!s2.paused) { try { s2.pause(); } catch (e5) {} }
      s2.currentTime = 0;
    } catch (e) {}
    uiCur = s2;
    try { var p = s2.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* Sound.say كان no-op تمامًا (٢٨ نداء في التطبيق بيطلبوا نطق ومش بيحصل حاجة).
     ممنوع TTS، فبنوصّل النص لكليب موجود: حرف واحد → كليب الحرف، وإلا كليب الكلمة.
     لو مفيش كليب، بيرجع null من غير صوت (والزرار اللي بيعتمد عليه يفضل زي ما هو). */
  function sayText(list, opts) {
    try {
      if (!window.Voice) { if (opts && opts.onEnd) opts.onEnd(); return Promise.resolve(null); }
      var text = Array.isArray(list) ? list.map(function (x) { return (x && x.t) || ''; }).join(' ').trim() : String(list || '').trim();
      if (!text) { if (opts && opts.onEnd) opts.onEnd(); return Promise.resolve(null); }
      var keys = [];
      var isEn = !/[\u0600-\u06FF]/.test(text);
      if (isEn) {
        /* إنجليزي: حرف → en-l1-a · كلمة → en-word-<lower> · رقم → en-num-N */
        if (text.length === 1) keys.push('en-l1-' + text.toLowerCase());
        if (/^[0-9]+$/.test(text)) keys.push('en-num-' + text);
        else keys.push('en-word-' + text.toLowerCase().replace(/\s+/g, ' '));
      } else {
        if (text.length === 1 && Voice.letterKey) keys.push(Voice.letterKey(text));
        if (Voice.wordKey) keys.push(Voice.wordKey(text));
        if (/^[\u0660-\u0669]+$/.test(text)) {
          var n = +text.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
          if (n >= 1 && n <= 10) keys.push('ar-num-l' + ('0' + n).slice(-2));
        }
      }
      var p = Voice.playFirst(keys.filter(Boolean));
      if (opts && opts.onEnd) p.then(function (k) { if (!k) opts.onEnd(); });
      return p;
    } catch (e) { return Promise.resolve(null); }
  }
  function silent(_text, opts) { if (opts && opts.onEnd) opts.onEnd(); }
  function stop() {}
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ensureCtx();
  }

  function stopOscs() {
    try { for (var i = 0; i < _oscs.length; i++) { try { _oscs[i].stop(); } catch (e0) {} } _oscs.length = 0; } catch (e1) {}
  }

  return {
    say: sayText,
    speak: sayText,
    stop: stop,
    sfx: sfx,
    unlock: unlock,
    setEnabled: function (v) { enabled = !!v; if (!v) { if (window.Voice) Voice.stop(); if (uiCur) { try { uiCur.pause(); uiCur.currentTime = 0; } catch (e) {} } } },
    ui: uiPlay,
    uiLoad: uiLoad,
    isEnabled: function () { return enabled; },
    stopOscs: stopOscs,
    /* وقف كل صوت شغال — قبل أي صوت جديد */
    stopAll: function () {
      try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e) {}
      try { if (uiCur) { uiCur.pause(); uiCur.currentTime = 0; uiCur = null; } } catch (e) {}
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
      stopOscs();
    }
  };
})();
/* الملف بيعرّف const Sound — من غير السطر ده كل الحمايات window.Sound كانت ميتة */
window.Sound = Sound;
