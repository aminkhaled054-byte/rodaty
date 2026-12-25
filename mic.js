/* عالم حمزة — «قول الحرف»: الطفل بيتكلم والتطبيق بيسمع ويتحقق
   بيستخدم Web Speech API (كروم على أندرويد). لو مش متاح، الزرار بيختفي.
   قاعدة مهمة: إحنا مش بنقول للطفل إنه غلط — بنشجعه ونقبل بعد محاولتين. */
const Mic = (function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;
  var busy = false;

  function hasGUM() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function supported() { return hasGUM() || !!SR; }
  function srAvailable() { return !!SR; }

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[إأآٱا]/g, 'ا')
      .replace(/[ىي]/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z]/g, '')
      .toLowerCase();
  }

  /* كل الطرق اللي الطفل ممكن يقول بيها الحرف */
  var AR = {
    'ا': ['ألف', 'ألف', 'الف', 'alef', 'alif', 'a'],
    'ب': ['باء', 'با', 'ب', 'beh', 'ba', 'b'],
    'ت': ['تاء', 'تا', 'ت', 'teh', 'ta', 't'],
    'ث': ['ثاء', 'ثا', 'ث', 'theh', 'tha', 'th'],
    'ج': ['جيم', 'جي', 'ج', 'jeem', 'jim', 'j'],
    'ح': ['حاء', 'حا', 'ح', 'hah', 'haa', 'h'],
    'خ': ['خاء', 'خا', 'خ', 'khah', 'kha', 'kh'],
    'د': ['دال', 'دا', 'د', 'dal', 'd'],
    'ذ': ['ذال', 'ذا', 'ذ', 'thal', 'dhal', 'dh'],
    'ر': ['راء', 'را', 'ر', 'reh', 'ra', 'r'],
    'ز': ['زاي', 'زا', 'ز', 'zay', 'zain', 'z'],
    'س': ['سين', 'سي', 'س', 'seen', 'sin', 's'],
    'ش': ['شين', 'شي', 'ش', 'sheen', 'shin', 'sh'],
    'ص': ['صاد', 'صا', 'ص', 'sad', 'saad', 's'],
    'ض': ['ضاد', 'ضا', 'ض', 'dad', 'daad', 'd'],
    'ط': ['طاء', 'طا', 'ط', 'tah', 'taa', 't'],
    'ظ': ['ظاء', 'ظا', 'ظ', 'zah', 'zaa', 'z'],
    'ع': ['عين', 'عي', 'ع', 'ain', 'ayn'],
    'غ': ['غين', 'غي', 'غ', 'ghain', 'ghayn', 'gh'],
    'ف': ['فاء', 'فا', 'ف', 'feh', 'fa', 'f'],
    'ق': ['قاف', 'قا', 'ق', 'qaf', 'q'],
    'ك': ['كاف', 'كا', 'ك', 'kaf', 'k'],
    'ل': ['لام', 'لا', 'ل', 'lam', 'l'],
    'م': ['ميم', 'مي', 'م', 'meem', 'mim', 'm'],
    'ن': ['نون', 'نو', 'ن', 'noon', 'nun', 'n'],
    'ه': ['هاء', 'ها', 'ه', 'hah', 'ha', 'h'],
    'و': ['واو', 'وا', 'و', 'waw', 'w'],
    'ي': ['ياء', 'يا', 'ي', 'yeh', 'ya', 'y']
  };

  function variantsFor(ch) {
    if (Object.prototype.toString.call(ch) === '[object Array]') {
      var out = [];
      for (var k = 0; k < ch.length; k++) out = out.concat(variantsFor(ch[k]));
      return out;
    }
    var up = String(ch || '').toUpperCase();
    if (/^[A-Z]$/.test(up)) {
      return [up.toLowerCase(), up, up.toLowerCase() + 'h', up.toLowerCase() + 'ay', up.toLowerCase() + 'y'];
    }
    /* الهمزات: المفتاح في الجدول «ا» والدرس بيدي «أ» — كان بيرجّع [«أ»] بس،
       فالطفل يقول «ألف» صح ويسمع «قربت جرّب تاني». بنطبّع (أ إ آ ٱ ← ا). */
    var norm = String(ch || '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
    return AR[norm] || AR[ch] || [ch];
  }

  /* مسافة تعديل بسيطة — عشان نقبل نطق الطفل القريب من اسم الحرف */
  function lev(a, b) {
    a = String(a || ''); b = String(b || '');
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur[0] = i;
      for (j = 1; j <= b.length; j++) {
        var cost = (a.charAt(i - 1) === b.charAt(j - 1)) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      for (j = 0; j <= b.length; j++) prev[j] = cur[j];
    }
    return prev[b.length];
  }

  function stripAl(x) {
    var v = String(x || '');
    return (v.length > 3 && v.indexOf('ال') === 0) ? v.slice(2) : v;
  }

  /* هل النص المسموع فيه الحرف؟ */
  function matches(heard, ch) {
    var h = norm(heard);
    if (!h) return false;
    var h2 = stripAl(h);
    var vs = variantsFor(ch);
    for (var i = 0; i < vs.length; i++) {
      var v = norm(vs[i]);
      if (!v) continue;
      if (h === v) return true;
      if (h2 === stripAl(v)) return true;
      /* اسم الحرف جوه الكلام («قلت ألف») — ٣ حروف أو أكتر بس */
      if (v.length >= 3 && h.indexOf(v) >= 0) return true;
      if (v.length >= 3 && h2.indexOf(stripAl(v)) >= 0) return true;
      /* تسامح مع نطق الطفل: فرق حرف واحد في اسم الحرف (الف/ألف، باء/با) */
      if (v.length >= 3 && h.length >= 3 && lev(h, v) <= 1) return true;
    }
    /* الحرف نفسه: نقبله لو النطق قصير جدًا (حرف أو حرفين) وبيبدأ بالحرف.
       قبل كده كان أي كلمة فيها «ا» بتعدّي — عشان كده المايك كان بيخرف. */
    var letter = norm(Object.prototype.toString.call(ch) === '[object Array]' ? ch[0] : ch);
    if (letter.length === 1 && h.length <= 2 && h.charAt(0) === letter) return true;
    return false;
  }

  var LANG_TRY = ['ar-EG', 'ar-SA', 'ar', 'en-US'];
  /* كائن SR واحد يتعمل مرة واحدة وبيتعاد استخدامه */
  var SR_ONE = null;
  var langIdx = 0;
  function langFor(ch) {
    var c = Object.prototype.toString.call(ch) === '[object Array]' ? ch[0] : ch;
    return /^[A-Za-z]$/.test(String(c || '')) ? 'en-US' : 'ar-EG';
  }

  /* يستمع مرة واحدة ويرجّع {ok, heard, error}
     مهم: بنفتح المايك بـgetUserMedia الأول — عشان الصلاحية تبان وللطفل/الأهل سبب واضح،
     ولأن مؤشر الصوت (الموجة) بيشتغل من نفس الستريم حتى لو التعرّف على الكلام مش متاح. */
  var stream = null, actx = null, raf = null;
  /* تسجيل صوت الطفل فعليًا (مش بس عدّ ثواني) — بيشتغل على نفس الستريم بتاع المايك */
  var mr = null, mchunks = [];

  function startRec(st) {
    try {
      if (!window.MediaRecorder || !st) return;
      mchunks = [];
      mr = new MediaRecorder(st);
      mr.ondataavailable = function (e) { if (e.data && e.data.size) mchunks.push(e.data); };
      mr.onstop = function () {
        try {
          var b = new Blob(mchunks, { type: (mchunks[0] && mchunks[0].type) || 'audio/webm' });
          if (b.size > 1200) {
            if (Mic._url) { try { URL.revokeObjectURL(Mic._url); } catch (eR) {} }
            Mic._url = URL.createObjectURL(b);
          }
        } catch (eB) {}
      };
      mr.start();
    } catch (eS) { mr = null; }
  }
  function stopRec() {
    try { if (mr && mr.state && mr.state !== 'inactive') mr.stop(); } catch (eT) {}
    mr = null;
  }
  function playLast() {
    if (!Mic._url) return false;
    try { var a = new Audio(Mic._url); a.play(); return true; } catch (eP) { return false; }
  }

  function stopAudio() {
    try { if (raf) cancelAnimationFrame(raf); } catch (e0) {}
    raf = null;
    try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e1) {}
    stream = null;
    try { if (actx && actx.state !== 'closed') actx.close(); } catch (e2) {}
    actx = null;
  }

  /* المايك مفتوح دلوقتي؟ (بنسأله بعد كل محاولة عشان نتأكد إن الستريم اتقفل) */
  function active() {
    try { return !!(stream && stream.getTracks && stream.getTracks().some(function (t) { return t.readyState === 'live'; })); } catch (e) { return false; }
  }

  function listen(ch, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      if (busy) return resolve({ ok: false, error: 'busy' });
      /* الموقع لازم https (أو localhost) — غير كده المتصفح مش هيدّي مايك أصلًا */
      try {
        if (window.isSecureContext === false && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
          return resolve({ ok: false, error: 'insecure' });
        }
      } catch (eSec) {}
      busy = true;
      var done = false, heard = '', gotVoice = false, lastVoice = Date.now(), t0 = Date.now();
      var SILENCE = opts.silence || 1100;      /* ١٫١ ثانية سكوت بعد آخر صوت — ٣٫٢ كانت بتقطع الكلام */
      var CAP = opts.timeout || 4000;          /* سقف كلي ٤ ثواني — ٩ كانت بتخلّي الطفل يستنى بلا داعي */
      var tick = null, srErr = null;
      /* فشل التعرّف على الكلام مش معناه إن المايك مقفول: الستريم مفتوح والموجة شغالة.
         بنسيب الجلسة تكمل ٤ ثواني (الطفل يشوف المايك فتح) وبعدها نقول السبب. */
      function srFail(e) {
        if (done) return;
        srErr = e || 'no-speech';
      }
      function finish(res) {
        if (done) return;
        done = true; busy = false;
        if (tick) { clearInterval(tick); tick = null; }
        try { if (rec && rec.abort) rec.abort(); } catch (e0) {}
        rec = null;
        stopRec();
        stopAudio();
        if (opts.onLevel) { try { opts.onLevel(0); } catch (e1) {} }
        resolve(res);
      }
      function okNow(t) {
        /* الشرط الحقيقي: الكلام لازم يطابق الحرف أو كلمته. مفيش «أي كلام = نجاح». */
        if (matches(t, ch) || matches(heard, ch)) { finish({ ok: true, matched: true, heard: (heard || t || '').trim() }); return true; }
        return false;
      }

      function startSR() {
        if (!SR) return;
        try {
          rec = SR_ONE || (SR_ONE = new SR());
          rec.lang = LANG_TRY[langIdx] || langFor(ch);   /* ar-EG → ar-SA → ar */
          rec.interimResults = true;
          rec.continuous = false;          /* على أندرويد continuous بيفصل فورًا */
          rec.maxAlternatives = 5;
          rec.onresult = function (ev) {
            lastVoice = Date.now(); gotVoice = true;
            var interim = '';
            for (var i = ev.resultIndex; i < ev.results.length; i++) {
              var r = ev.results[i];
              for (var j = 0; j < r.length; j++) {
                var t = (r[j] && r[j].transcript) || '';
                interim += ' ' + t;
                if (r.isFinal) heard += ' ' + t;
              }
            }
            var all = (heard + ' ' + interim).replace(/\s+/g, ' ').trim();
            if (opts.onHeard) { try { opts.onHeard(all); } catch (e0) {} }
            okNow(all);
          };
          rec.onerror = function (ev) {
            var e = (ev && ev.error) || 'error';
            try { if (opts.onDiag) opts.onDiag('SR.onerror=' + e); } catch (eD) {}
            if (e === 'no-speech' || e === 'aborted') return;   /* مش خطأ للطفل */
            if (e === 'not-allowed' || e === 'service-not-allowed') return srFail('not-allowed');
            if (e === 'language-not-supported' && langIdx < LANG_TRY.length - 1) { langIdx++; try { rec.abort(); } catch (eL) {} startSR(); return; }
            if (e === 'network') return srFail('network');
            /* audio-capture هنا معناه إن المخدم مش قادر يقرأ الصوت — مش إن مفيش مايك */
            if (e === 'audio-capture') return srFail('no-speech');
            srFail('nomatch');
          };
          rec.onend = function () {
            if (done) return;
            if (okNow(heard)) return;
            srFail(gotVoice ? 'nomatch' : 'no-speech');
          };
          rec.start();
        } catch (e) { rec = null; }
      }

      function startMeter(st) {
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          actx = new AC();
          var src = actx.createMediaStreamSource(st);
          var an = actx.createAnalyser();
          an.fftSize = 512;
          src.connect(an);
          var buf = new Uint8Array(an.fftSize);
          (function loop() {
            if (done || !an) return;
            an.getByteTimeDomainData(buf);
            var sum = 0;
            for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
            var rms = Math.sqrt(sum / buf.length);
            if (rms > 0.045) { lastVoice = Date.now(); gotVoice = true; }
            if (opts.onLevel) { try { opts.onLevel(Math.min(1, rms * 3.4)); } catch (e) {} }
            raf = requestAnimationFrame(loop);
          })();
        } catch (e) {}
      }

      /* ١) مسار التعرّف: Web Speech لوحده.
         على أندرويد كروم، ستريم getUserMedia مفتوح في نفس الوقت بيخنق التعرّف
         فبيرجع «no-speech» رغم إن المايك شغال — كان ده سبب المشكلة على موبايل أمين.
         فممنوع نفتح الاتنين مع بعض: SR هنا، وgetUserMedia في المسار التاني بس. */
      if (SR) {
        startSR();
        tick = setInterval(function () {
          if (okNow(heard)) return;
          if (gotVoice && Date.now() - lastVoice >= SILENCE) return finish({ ok: false, error: 'nomatch', heard: heard.trim() });
          if (Date.now() - t0 >= CAP) finish({ ok: false, error: gotVoice ? 'nomatch' : 'no-speech', heard: heard.trim() });
        }, 200);
        return;
      }
      if (!hasGUM()) return finish({ ok: false, error: 'unsupported' });
      /* بعض الأجهزة بترفض قيود الصوت (OverconstrainedError) — بنجرّب القيود وبعدها {audio:true} */
      var gum = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
        .catch(function (e0) {
          var n0 = (e0 && e0.name) || '';
          if (n0 === 'OverconstrainedError' || n0 === 'TypeError' || n0 === 'NotSupportedError') return navigator.mediaDevices.getUserMedia({ audio: true });
          throw e0;
        });
      gum.then(function (st) {
        if (done) { try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} return; }
        stream = st;
        startMeter(st);
        startRec(st);
        startSR();
        tick = setInterval(function () {
          var now = Date.now();
          if (okNow(heard)) return;
          if (gotVoice && now - lastVoice >= SILENCE) return finish({ ok: false, error: 'nomatch', heard: heard.trim() });
          if (now - t0 >= CAP) finish({ ok: false, error: gotVoice ? 'nomatch' : 'no-speech', heard: heard.trim() });
        }, 150);
      }).catch(function (err) {
        stopAudio();
        var n = (err && err.name) || '';
        try { if (opts.onDiag) opts.onDiag('getUserMedia=' + (n || 'unknown')); } catch (eD2) {}
        try { window.__micLastError = n + ' | ' + String(err && err.message || err).slice(0, 120); } catch (eX) {}
        var e = (n === 'NotAllowedError' || n === 'SecurityError') ? 'not-allowed'
          : (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') ? 'no-device'
            : (n === 'NotReadableError' || n === 'TrackStartError') ? 'busy-device' : 'gum-failed';
        finish({ ok: false, error: e });
      });
    });
  }

  /* تسخين المايك: بنفتح الستريم مرة واحدة أول ما شاشة الدرس تفتح وبعدين نقفله فورًا،
     عشان إذن المايك والجهاز يبقوا جاهزين قبل ما الطفل يضغط. مش بنسيب الستريم مفتوح
     لأن ستريم مفتوح مع SR بيكتم التعرّف على أندرويد كروم. */
  var warmed = false, warming = null;
  function warm() {
    if (warmed) return Promise.resolve(true);
    if (warming) return warming;
    try {
      if (!hasGUM()) return Promise.resolve(false);
      if (window.isSecureContext === false && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return Promise.resolve(false);
    } catch (eW0) { return Promise.resolve(false); }
    warming = navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (eW1) {}
      warmed = true; warming = null; return true;
    }).catch(function () { warming = null; return false; });
    return warming;
  }

  return { supported: supported, srAvailable: srAvailable, listen: listen, matches: matches, norm: norm, variantsFor: variantsFor, warm: warm,
    playLast: playLast, hasRecording: function () { return !!Mic._url; }, active: active,
    stopAll: function () { try { stopAudio(); stopRec(); } catch (e) {} } };
})();
window.Mic = Mic;

/* تسخين أول ما شاشة الدرس تفتح — مش عند الضغط.
   v1040: بس لو الإذن مسموح خلاص. طلب من غير دوسة بيرفضه كروم فورًا،
   وكان بيتزاحم مع طلبين تانيين فبيخلي الواجهة تقول «مش مسموح» من غير ما تسأل أصلًا. */
try {
  var warmIfLesson = function () {
    try {
      if ((location.hash || '').indexOf('#/dars/') !== 0 || !window.Mic || !window.Mic.warm) return;
      if (!(navigator.permissions && navigator.permissions.query)) return;
      navigator.permissions.query({ name: 'microphone' }).then(function (st) {
        if (st && st.state === 'granted') { try { window.Mic.warm(); } catch (eW2) {} }
      }).catch(function () {});
    } catch (eL1) {}
  };
  window.addEventListener('hashchange', warmIfLesson);
  if (document.readyState === 'complete') setTimeout(warmIfLesson, 600);
  else window.addEventListener('load', function () { setTimeout(warmIfLesson, 600); });
} catch (eL0) {}
