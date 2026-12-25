/* عالم حمزة — التعرّف على الكلام على سيرفرنا (whisper.cpp) بدل خدمة المتصفح.
   الطفل بيدوس، بنسجّل ثانيتين wav 16kHz mono، بنبعتهم لـ/api/asr، والسيرفر بيرجّع
   { ok, text, heard, ms }. المحرّك على السيرفر قابل للتبديل — الصفحة مش عارفة عنه حاجة.
   مفيش نجاح كدب: لو السيرفر قال ok:false، إحنا بنقول جرّب تاني. */
(function () {
  'use strict';

  /* على استضافة ساكنة (GitHub Pages) مفيش سيرفر: مفيش base = مفيش نداء،
     بدل ما كل درس يرمي 404 في الكونسول. */
  function apiBase() {
    try { return (window.KidHW && KidHW.base) ? String(KidHW.base) : ''; } catch (e) { return ''; }
  }

  var state = { checked: false, ready: false, checking: null };

  function check() {
    if (state.checking) return state.checking;
    if (!apiBase()) { state.ok = false; state.checking = Promise.resolve(false); return state.checking; }
    state.checking = fetch(apiBase() + '/api/asr/health', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        state.checked = true;
        state.ready = !!(j && j.enabled);
        return state.ready;
      })
      .catch(function () { state.checked = true; state.ready = false; return false; });
    return state.checking;
  }

  /* متاح؟ (سؤال واحد عند التحميل، والقرار بيتقرا بعد كده من غير انتظار) */
  function usable() { return state.ready; }
  function insecure() { return !(window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'); }

  /* نافذة التسجيل: بنسجّل من أول دوسة، وبنسيب التسجيل يطول لحد ما الطفل يخلص كلامه.
     مش بنحكم على السكوت قبل ما يبقى فيه كلام فعلًا: بنستنى بداية صوت (نسبة لأرضية الضجيج)،
     وبعدها ٤٠٠ms هدوء، وبسقف ٥ ثواني. المقياس بيفضل شغال طول الوقت عشان الطفل يشوفه. */
  var CAP_MS = 5000;      /* سقف التسجيل */
  var ONSET_MS = 4000;    /* لو مفيش صوت خالص في ٤ ثواني → تسجيل فاضي */
  var QUIET_MS = 400;     /* هدوء بعد الكلام = خلص */

  function recordUtterance(cb) {
    var startedAt = 0, onsetAt = 0, stopped = false, hard = 0;
    return window.AudioRec.start({ maxMs: CAP_MS, onLevel: cb.onLevel })
      .then(function (st) {
        if (!st.ok) return st;
        startedAt = Date.now();
        return new Promise(function (resolve) {
          /* شبكة أمان: السقف بيتنفّذ حتى لو القياس بايظ أو الصفحة اتلخبطت */
          hard = setTimeout(function () { if (!stopped) { stopped = true; clearInterval(tick); resolve('hard'); } }, CAP_MS + 150);
          var tick = setInterval(function () {
            if (stopped) return;
            var S = window.AudioRec.state;
            var now = Date.now();
            var voiced = (S.voicedMs || 0) >= 100;   /* ١٠٠ms صوت فعلي = بدأ يتكلم */
            if (!onsetAt && voiced) onsetAt = now;
            var quiet = onsetAt ? (now - (S.lastVoiceAt || now)) : 0;
            if (onsetAt && quiet >= QUIET_MS) { stopped = true; clearInterval(tick); clearTimeout(hard); resolve('quiet'); return; }
            if (now - startedAt >= CAP_MS) { stopped = true; clearInterval(tick); clearTimeout(hard); resolve('cap'); return; }
            if (!onsetAt && now - startedAt >= ONSET_MS) { stopped = true; clearInterval(tick); clearTimeout(hard); resolve('silent'); return; }
          }, 60);
        }).then(function (why) {
          clearTimeout(hard);
          return window.AudioRec.stop().then(function (r) { r.why = why; return r; });
        });
      });
  }


  /* ===== المرجع الصوتي للتحقق (DTW): كليب الحرف نفسه بيتحوّل wav 16k mono ===== */
  var REF_CACHE = {};
  function resample16k(f32, rate) {
    if (!rate || Math.abs(rate - 16000) < 1) return f32;
    var n = Math.max(1, Math.round(f32.length * 16000 / rate)), out = new Float32Array(n), step = rate / 16000;
    for (var i = 0; i < n; i++) {
      var x = i * step, i0 = Math.floor(x), i1 = Math.min(f32.length - 1, i0 + 1), f = x - i0;
      out[i] = (f32[i0] || 0) * (1 - f) + (f32[i1] || 0) * f;
    }
    return out;
  }
  function wavB64(f32) {
    var n = f32.length, buf = new ArrayBuffer(44 + n * 2), dv = new DataView(buf);
    function str(off, t) { for (var i = 0; i < t.length; i++) dv.setUint8(off + i, t.charCodeAt(i)); }
    str(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 16000, true); dv.setUint32(28, 32000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, n * 2, true);
    for (var i2 = 0; i2 < n; i2++) {
      var v = Math.max(-1, Math.min(1, f32[i2]));
      dv.setInt16(44 + i2 * 2, v < 0 ? v * 0x8000 : v * 0x7FFF, true);
    }
    var bytes = new Uint8Array(buf), bin = '';
    for (var b = 0; b < bytes.length; b += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(b, b + 8192));
    return btoa(bin);
  }
  function refWavFor(chOrKey) {
    var key = null;
    try {
      var s = String(chOrKey || '').trim();
      /* v1040: ممكن ييجي مفتاح كليب جاهز («pre-let-0-word») مش اسم حرف. */
      if (/^(letter|word|dars|pre|kg|en|ar)-/.test(s)) key = s;
      else if (window.Voice && Voice.letterKey) key = Voice.letterKey(s);
    } catch (e) {}
    if (!key) return Promise.resolve(null);
    if (REF_CACHE[key] !== undefined) return Promise.resolve(REF_CACHE[key]);
    return fetch('assets/sounds/' + key + '.mp3', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.arrayBuffer() : null; })
      .then(function (buf) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!buf || !AC) return null;
        var ac = new AC();
        return ac.decodeAudioData(buf).then(function (ab) {
          try { ac.close(); } catch (e) {}
          var wav = wavB64(resample16k(ab.getChannelData(0), ab.sampleRate));
          REF_CACHE[key] = wav;
          return wav;
        }).catch(function () { return null; });
      })
      .catch(function () { return null; });
  }

  /* ---------- v959: تعرّف كروم مباشر (Google) أولًا، وwhisper fallback ---------- */
  function webRec() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; } catch (e) { return null; }
  }
  function webAvailable() { return !!webRec() && !window.__ASR_NO_WEB; }
  function webListen(cb) {
    return new Promise(function (resolve) {
      var R = webRec();
      if (!R) return resolve(null);
      var r;
      try { r = new R(); } catch (e) { return resolve(null); }
      r.lang = 'ar-EG';
      r.continuous = false;
      r.interimResults = true;   /* v961: النص يظهر وهو بيتكلم */
      r.maxAlternatives = 1;
      var done = false, t0 = Date.now();
      function finish(res) {
        if (done) return;
        done = true;
        try { r.onresult = r.onerror = r.onend = null; } catch (e0) {}
        try { r.stop(); } catch (e1) {}
        try { r.abort(); } catch (e2) {}
        try { window.__asrEngine = 'google'; } catch (e3) {}
        resolve(res);
      }
      r.onresult = function (ev) {
        var t = '', fin = false;
        try {
          t = (ev.results[0][0].transcript || '').trim();
          fin = !!ev.results[0].isFinal;
        } catch (e4) {}
        if (!fin) {
          try { if (cb && cb.onHeard) cb.onHeard(t); } catch (eH) {}
          try { window.__asrHeard = t; } catch (eH2) {}
          return;
        }
        finish({ ok: true, heard: t, text: t, ms: Date.now() - t0, engine: 'google' });
      };
      r.onerror = function (ev) {
        var e = (ev && ev.error) || 'error';
        if (e === 'not-allowed' || e === 'service-not-allowed') {
          return finish({ ok: false, error: 'mic-blocked', heard: '', text: '', engine: 'google' });
        }
        if (e === 'no-speech') {
          return finish({ ok: false, error: 'no-speech', heard: '', text: '', engine: 'google' });
        }
        if (e === 'aborted') {
          return finish({ ok: false, error: 'aborted', heard: '', text: '', engine: 'google' });
        }
        /* أي فشل تاني (شبكة/خدمة) = روحة لـwhisper */
        finish({ ok: false, error: 'webfail:' + e, heard: '', text: '', engine: 'google', fallback: true });
      };
      r.onend = function () { finish({ ok: false, error: 'no-result', heard: '', text: '', engine: 'google' }); };
      try { window.__asrEngine = 'google'; } catch (eEng) {}
      try { r.start(); } catch (e5) { return resolve(null); }
      setTimeout(function () {
        finish({ ok: false, error: 'timeout', heard: '', text: '', engine: 'google' });
      }, 6000);
    });
  }

  /* v961: تسخين المايك مرة واحدة عند فتح الدرس — الإذن والجهاز يجهزوا قبل أول دوسة */
  var warmed = false;
  function warm() {
    if (warmed) return;
    warmed = true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e0) {}
        try { window.__micWarm = 'ok'; } catch (e1) {}
      }).catch(function (e) {
        try { window.__micWarm = 'blocked:' + ((e && e.name) || 'err'); } catch (e2) {}
      });
    } catch (e3) {}
  }

  function listen(targets, cb) {
    cb = cb || {};
    if (typeof targets === 'string') targets = [targets];
    targets = targets || [];
    /* في درس الحرف: الطفل بيقول الكلمة («أسد»)، فالكلمة هي الهدف والحرف مقبول لوحده. */
    var list = targets.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    var word = list[0] || '';
    if (list.length > 1 && list[0].length === 1) {
      for (var i = 1; i < list.length; i++) { if (list[i].length > 1) { word = list[i]; break; } }
    }
    var target = word;
    var accept = list.filter(function (x) { return x !== word; });
    /* v959: كروم/أندرويد → تعرّف جوجل مباشر. لو مش موجود أو فشل فشل شبكة → whisper. */
    if (webAvailable()) {
      return webListen(cb).then(function (wr) {
        if (wr && !wr.fallback) return wr;
        window.__ASR_NO_WEB = 1;
        try { window.__asrEngine = 'whisper'; } catch (eW2) {}
        return listen(targets, cb);
      });
    }
    if (!window.AudioRec) return Promise.resolve({ ok: false, error: 'unsupported' });
    if (window.AudioRec.insecure()) return Promise.resolve({ ok: false, error: 'insecure' });
    window.__asrAttempts = (window.__asrAttempts || 0) + 1;
    var _att = window.__asrAttempts;
    return recordUtterance(cb).then(function (rec) {
      if (!rec || rec.ok === false) { if (rec && rec.error === 'short') window.__asrAttempts = _att; return rec; }
      /* أول صوت = بداية العدّاد اللي أمين بيحسه */
      var _tFirst = rec.onsetAt || (Date.now() - (rec.ms || 0));
      if (cb.onDiag) cb.onDiag('wav ' + Math.round((rec.wav || '').length / 1365) + 'kb · ' + Math.round(rec.ms) + 'ms · صوت ' + Math.round(rec.voicedMs) + 'ms');
      /* مفيش حكم على السكوت من الكلاينت: لو المقياس قرا صفر والسجل فيه صوت، السيرفر هو الحكم.
         بنبعت إلا لو الملف نفسه فاضي/معدوم. */
      if (!rec.wav) return { ok: false, error: 'silent', heard: '', why: rec.why };
      /* أقل من ٦٠٠ms صوت = المايك قفل بدري: ما نبعتهاش، نسيب الطفل يكمّل */
      if ((rec.voicedMs || 0) < 600) return { ok: false, error: 'short', heard: '', voicedMs: Math.round(rec.voicedMs || 0) };
      try { beacon(); } catch (eB1) {}
      /* العرض: whisper. الحكم: DTW على كليب الحرف نفسه. الاتنين مع بعض. */
      var asrP = apiBase() ? fetch(apiBase() + '/api/asr', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ audio: rec.wav, target: target, accept: accept, voicedMs: Math.round(rec.voicedMs || 0), sentMs: Math.round(rec.sentMs || rec.ms || 0), mic: rec.settings || null, gain: rec.gain || 1, peak: Math.round((rec.peak || 0) * 1000) / 1000 })
      }).then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          if (!j) return { ok: false, error: 'network' };
          try {
            window.__asrLast = { totalMs: Date.now() - _tFirst, serverMs: j.ms || 0,
              voicedMs: Math.round(rec.voicedMs || 0), attempts: _att, heard: j.text || '', ok: !!j.ok };
            console.log('[ASR-T] ' + JSON.stringify(window.__asrLast));
            /* عنصر مخفي يقراه وكيل الجهاز من الـDOM */
            try {
              var _el = document.getElementById('asr-t');
              if (!_el) { _el = document.createElement('div'); _el.id = 'asr-t';
                _el.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden';
                document.body.appendChild(_el); }
              _el.textContent = JSON.stringify(window.__asrLast);
            } catch (eEl) {}
          } catch (eT) {}
          if (j.ok) return { ok: true, heard: j.text || '', text: j.text || '', ms: j.ms, near: !!j.near };
          return { ok: false, error: j.error || 'nomatch', heard: j.text || '', text: j.text || '', near: !!j.near, ms: j.ms };
        })
        .catch(function () { return { ok: false, error: 'network' }; }) : Promise.resolve({ ok: false, error: 'no-server' });
      /* المرجع لازم يكون كليب الكلمة اللي الشاشة طالباها («أَسَد»)،
         مش اسم الحرف (accept[0] = «أ») — كان بيخلي الإجابة الصح تترفض (dist 0.39). */
      var refP = refWavFor((cb && cb.refKey) || word || target || accept[0] || '').then(function (ref) {
        if (!ref) return { skipped: true };
        if (!apiBase()) return { skipped: true };
        return fetch(apiBase() + '/api/verify', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ audio: rec.wav, ref: ref, target: target })
        }).then(function (r) { return r.json().catch(function () { return null; }); })
          .then(function (v) { return v || { error: 'network' }; })
          .catch(function () { return { error: 'network' }; });
      });
      /* الحكم ما يستناش whisper: DTW بيرد في مللي ثانية، والسقف ٢٥٠٠ms بعدها بنكمّل بالحكم المحلي */
      var early = false, asrLate = null;
      var asrSettled = asrP.then(function (a) {
        if (early && a && (a.text || a.heard) && typeof cb.onHeard === 'function') {
          try { cb.onHeard(String(a.text || a.heard)); } catch (eH1) {}
        }
        asrLate = a;
        return a;
      }, function () { return { ok: false, error: 'network' }; });
      var verP = Promise.race([
        refP,
        new Promise(function (r) { setTimeout(function () { r({ timeout: true }); }, 1500); })
      ]);
      return verP.then(function (ver) {
        if (ver && typeof ver.ok === 'boolean') {
          /* نطاقات مبنية على قياس المراجع:
             صح: 0.0602 (واطي) · 0.1288 (تأخير) · 0.1397 (سكوت)
             غلط: 0.3537 (بطة) · false accept: «أسمعه» 0.1962
             → <0.18 قبول فوري · 0.18–0.30 whisper · >0.30 رفض فوري */
          var _d0 = (typeof ver.dist === 'number') ? ver.dist : null;
          if (ver.ok === true && _d0 !== null && _d0 < 0.18) {
            early = true;
            return { ok: true, heard: '', text: '', gate: 'verify-confident', error: null, msg: '',
              dist: _d0, threshold: (typeof ver.threshold === 'number') ? ver.threshold : null, asrOk: null, ms: ver.ms };
          }
          if (ver.ok === true && (_d0 === null || _d0 >= 0.18)) {
            /* مطابقة مش مؤكدة → whisper يقول الكلمة الأخيرة */
            early = true;
            return Promise.race([
              asrSettled,
              new Promise(function (r) { setTimeout(function () { r(null); }, 1500); })
            ]).then(function (asr) {
              if (asr && asr.ok) {
                return { ok: true, heard: asr.text || asr.heard || '', text: asr.text || asr.heard || '',
                  gate: 'whisper', error: null, msg: '', dist: _d0,
                  threshold: (typeof ver.threshold === 'number') ? ver.threshold : null, asrOk: true, ms: asr.ms };
              }
              return { ok: false, heard: '', text: '', gate: 'verify', error: 'far',
                msg: 'مش سامع الكلمة صح — جرّب تاني', dist: _d0,
                threshold: (typeof ver.threshold === 'number') ? ver.threshold : null, asrOk: null, ms: ver.ms };
            });
          }
          early = true;
          if (_d0 !== null && _d0 > 0.30) {
            var _e = ver.error || 'far';
            return { ok: false, heard: '', text: '', gate: 'verify', error: _e,
              msg: (_e === 'too_short') ? 'قرب من الميك وقولها تاني' : 'مش سامع الكلمة صح — جرّب تاني',
              dist: _d, threshold: (typeof ver.threshold === 'number') ? ver.threshold : null,
              asrOk: null, ms: ver.ms };
          }
          /* whisper هو الحكم النهائي في النطاق الحدودي: لو طلع الكلمة صح بنقبلها
             حتى لو DTW رفض. */
          return Promise.race([
            asrSettled,
            new Promise(function (r) { setTimeout(function () { r(null); }, 1500); })
          ]).then(function (asr) {
            if (asr && asr.ok) {
              return { ok: true, heard: asr.text || asr.heard || '', text: asr.text || asr.heard || '',
                gate: 'whisper', error: null, msg: '', dist: (typeof ver.dist === 'number') ? ver.dist : null,
                threshold: (typeof ver.threshold === 'number') ? ver.threshold : null, asrOk: true, ms: asr.ms };
            }
            var errV = ver.error || 'far';
            return { ok: false, heard: '', text: '', gate: 'verify', error: errV,
              msg: (errV === 'too_short') ? 'قرب من الميك وقولها تاني' : 'مش سامع الكلمة صح — جرّب تاني',
              dist: (typeof ver.dist === 'number') ? ver.dist : null,
              threshold: (typeof ver.threshold === 'number') ? ver.threshold : null,
              asrOk: null, ms: ver.ms };
          });
        }
        if (ver && typeof ver.ok === 'boolean') {
          early = true;
          var passV = ver.ok === true;
          var errV = passV ? null : (ver.error || 'far');
          return { ok: passV, heard: '', text: '', gate: 'verify', error: errV,
            msg: passV ? '' : ((errV === 'too_short') ? 'قرب من الميك وقولها تاني' : 'مش سامع الكلمة صح — جرّب تاني'),
            dist: (typeof ver.dist === 'number') ? ver.dist : null,
            threshold: (typeof ver.threshold === 'number') ? ver.threshold : null,
            asrOk: null, ms: ver.ms };
        }
        /* مفيش حكم سريع (مفيش مرجع/تأخر/شبكة): الحكم المحلي زي ما كان */
        return asrSettled.then(function (asr) {
          var heard = String((asr && (asr.text || asr.heard)) || '');
          return { ok: !!(asr && asr.ok), heard: heard, text: heard, gate: 'asr',
            error: (asr && asr.ok) ? null : ((asr && asr.error) || 'nomatch'), msg: '', asrOk: !!(asr && asr.ok), ms: asr && asr.ms };
        });
      });
    }).catch(function () { return { ok: false, error: 'gum-failed' }; });
  }

  /* نبضة نسخة: بتقول للسيرفر الموبايل شغّال على أنهي SW — من غير أي بيانات شخصية */
  function appVer() {
    try { var m = document.querySelector('meta[name="app-ver"]'); return m ? String(m.content) : ''; } catch (e) { return ''; }
  }
  function kidId() {
    try { return (window.App && App.state && App.state.name) ? String(App.state.name).slice(0, 24) : ''; } catch (e) { return ''; }
  }
  function beacon() {
    try {
      if (apiBase()) {
        /* cid = معرّف الطفل الثابت (مش الاسم) · stars = رصيده · lstar = آخر درس خد نجمة */
        var _q = '?v=' + encodeURIComponent(appVer()) + '&kid=' + encodeURIComponent(kidId());
        /* cid عمره ما يبقى null: لو الهوية لسه ماتعملتش، بنعملها قبل النداء */
        try {
          if (!window.__sid && window.App && window.App.ensureProfile) { try { window.App.ensureProfile(); } catch (eEP) {} }
          if (window.__sid) _q += '&cid=' + encodeURIComponent(window.__sid);
        } catch (e1) {}
        try { if (window.App && App.state && typeof App.state.stars === 'number') _q += '&stars=' + encodeURIComponent(App.state.stars); } catch (e2) {}
        try {
          var _sc = (typeof window.childScope === 'function') ? window.childScope() : '';
          var _pre = 'rodaty_lstar_' + _sc + '__';
          var _last = '';
          for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i) || ''; if (k.indexOf(_pre) === 0) _last = k.slice(_pre.length); }
          if (_last) _q += '&lstar=' + encodeURIComponent(_last);
        } catch (e3) {}
        fetch(apiBase() + '/api/beacon' + _q, { cache: 'no-store' }).catch(function () {});
      }
    } catch (e) {}
  }
  try { setTimeout(beacon, 400); } catch (eB0) {}
  window.Asr = { check: check, usable: usable, listen: listen, beacon: beacon, state: state, warm: warm, web: webAvailable };
})();
