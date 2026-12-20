/* عالم حمزة — نظام الصوت الواحد لكل الدروس والمواد.
   مسؤول عن حاجة واحدة بس: إن صوت الطفل يتسجل ويتسمع ويتقاس. مش بيعرف أي حاجة عن
   الحروف ولا عن المحرّكات (Web Speech / whisper / أي محرّك تاني) — دي طبقة لوحدها فوقه.
   - getUserMedia بيفتح المايك، وAnalyserNode بيقيس مستوى الصوت الحقيقي.
   - MediaRecorder بيسجّل (بأول صيغة يدعمها الجهاز: webm/opus → mp4 → ogg) للتشغيل.
   - ScriptProcessor بيجمع PCM عشان نبني wav 16kHz mono للسيرفر (whisper).
   - الستريم بيتقفل بعد التسجيل دايمًا، وجلسة واحدة بس في المرة. */
(function () {
  'use strict';

  var S = {
    stream: null, ac: null, an: null, raf: null,
    mr: null, chunks: [], pcm: [], pcmLen: 0, srcRate: 0,
    blobUrl: null, blob: null, mime: '', busy: false,
    audioEl: null, startedAt: 0, peak: 0, voicedMs: 0, lastVoiceAt: 0,
    onLevel: null, maxMs: 8000
  };

  function insecure() {
    try {
      return window.isSecureContext === false && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    } catch (e) { return false; }
  }

  /* أول صيغة تسجيل يدعمها الجهاز — كروم webm/opus، سفاري mp4/aac */
  function pickMime() {
    var cands = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
    try {
      for (var i = 0; i < cands.length; i++) {
        if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(cands[i])) return cands[i];
      }
    } catch (e) {}
    return '';
  }

  function releaseStream() {
    try { if (S.stream) S.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); } catch (e0) {}
    S.stream = null;
  }

  function stopMeter() {
    try { if (S.raf) cancelAnimationFrame(S.raf); } catch (e0) {}
    S.raf = null;
    try { if (S.an) S.an.disconnect(); } catch (e1) {}
    S.an = null;
  }

  function closeCtx() {
    try { if (S.ac && S.ac.state !== 'closed') S.ac.close(); } catch (e) {}
    S.ac = null;
  }

  /* يسكّت أي صوت شغّال قبل فتح المايك — وإلا الصوت بيتسجل جوه محاولة الطفل */
  function silenceAll() {
    try {
      var els = document.querySelectorAll('audio,video');
      for (var i = 0; i < els.length; i++) { try { els[i].pause(); els[i].currentTime = 0; } catch (e) {} }
    } catch (e0) {}
    try { if (window.Sound && Sound.stopAll) Sound.stopAll(); } catch (e1) {}
    try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e2) {}
    try { if (window.Praise && Praise.stop) Praise.stop(); } catch (e3) {}
    try { if (S.audioEl) { S.audioEl.pause(); S.audioEl.currentTime = 0; } } catch (e4) {}
  }

  /* يفتح المايك ويبدأ القياس والتسجيل. بيرجّع { ok } أو { ok:false, error } */
  function start(opts) {
    /* عتبة «فيه صوت» بتتحسب من أرضية الضجيج بتاعة المكان، مش رقم ثابت */

    opts = opts || {};
    if (S.busy) return Promise.resolve({ ok: false, error: 'busy' });
    if (insecure()) return Promise.resolve({ ok: false, error: 'insecure' });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve({ ok: false, error: 'unsupported' });
    S.busy = true;
    S.onLevel = opts.onLevel || null;
    S.maxMs = opts.maxMs || 8000;
    S.pcm = []; S.pcmLen = 0; S.chunks = []; S.peak = 0; S.voicedMs = 0; S.lastVoiceAt = 0;
    S.marks = [];   /* لكل بلوك: فيه صوت ولا لأ — بنستخدمه نقصّ السكوت الزيادة */
    S.noise = null; S.frames = 0; S.threshold = 0.02;
    S.mime = pickMime();
    S.__done = false;   /* كل جلسة جديدة لازم تقدر تقفل وتسلّم ملفها */
    silenceAll();       /* ممنوع أي صوت شغّال يتسجل مع صوت الطفل */
    /* أندرويد كروم مع echoCancellation/noiseSuppression الافتراضيين بيرجّع صوت شبه صامت (rms 0.0003)
       مع ٤ ثواني كلام. بنقفلهم، ونسيب autoGainControl شغال. */
    var want = { audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } };
    return navigator.mediaDevices.getUserMedia(want)
      .catch(function (e0) {
        var n = (e0 && e0.name) || '';
        /* بعض الأجهزة بترفض القيود — بنجرّب من غيرها بدل ما نقول للطفل إن المايك بايظ */
        if (n === 'OverconstrainedError' || n === 'TypeError' || n === 'NotSupportedError') return navigator.mediaDevices.getUserMedia({ audio: true });
        throw e0;
      })
      .then(function (st) {
        S.stream = st;
        S.startedAt = Date.now();
        /* القيم اللي الموبايل قبِلها فعلًا — مش اللي طلبناها */
        try {
          var _tr = st.getAudioTracks && st.getAudioTracks()[0];
          if (_tr && _tr.getSettings) {
            S.settings = _tr.getSettings();
            try { console.log('[mic] settings ' + JSON.stringify(S.settings)); } catch (eLg) {}
          }
        } catch (eSet) {}
        var AC = window.AudioContext || window.webkitAudioContext;
        try {
          S.ac = new AC();
          if (S.ac.state === 'suspended') { try { S.ac.resume(); } catch (eR) {} }
          S.srcRate = S.ac.sampleRate;
          var src = S.ac.createMediaStreamSource(st);
          S.an = S.ac.createAnalyser();
          S.an.fftSize = 1024;
          S.an.smoothingTimeConstant = 0.6;
          src.connect(S.an);
          var buf = new Uint8Array(S.an.fftSize);
          (function loop() {
            if (!S.an || !S.busy) return;
            S.an.getByteTimeDomainData(buf);
            var sum = 0;
            for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
            var rms = Math.sqrt(sum / buf.length);
            if (rms > S.peak) S.peak = rms;
            S.frames++;
            /* أول ~٣٠٠ms بنقيسهم كأرضية ضجيج المكان (مروحة/شارع/تكييف) */
            if (S.noise === null || S.frames < 20) S.noise = (S.noise === null) ? rms : Math.min(S.noise, rms);
            if (S.frames === 20) S.threshold = Math.max(0.012, Math.min(0.08, (S.noise || 0.01) * 3 + 0.008));
            /* «فيه صوت» نسبة من أعلى مستوى اتسجل، مش عتبة ثابتة: إشارة واطية (أندرويد)
               كانت بتتحسب سكوت كامل (voicedMs=0) وهي فيها كلام. */
            var _gate = Math.max(0.01, (S.peak || 0) * 0.15);
            if (rms >= _gate) { S.voicedMs += 16; S.lastVoiceAt = Date.now(); }
            if (S.onLevel) { try { S.onLevel(Math.min(1, rms * 4)); } catch (eL) {} }
            S.raf = requestAnimationFrame(loop);
          })();
          /* PCM للسيرفر: ScriptProcessor متاح في كل المتصفحات، مش زي AudioWorklet */
          var sp = S.ac.createScriptProcessor(4096, 1, 1);
          sp.onaudioprocess = function (ev) {
            if (!S.busy) return;
            var inp = ev.inputBuffer.getChannelData(0);
            var copy = new Float32Array(inp.length);
            copy.set(inp);
            /* صوت البلوك ده — للمقصّ */
            var sq = 0;
            for (var bi = 0; bi < inp.length; bi += 4) sq += inp[bi] * inp[bi];
            var brms = Math.sqrt(sq / Math.max(1, inp.length / 4));
            S.marks.push(brms > (S.threshold || 0.02));
            S.pcm.push(copy); S.pcmLen += inp.length;
          };
          try { src.connect(sp); sp.connect(S.ac.destination); } catch (eSP) {}
          S.sp = sp;
        } catch (eC) {}
        /* MediaRecorder للتشغيل */
        try {
          if (window.MediaRecorder) {
            S.mr = S.mime ? new MediaRecorder(st, { mimeType: S.mime }) : new MediaRecorder(st);
            S.mr.ondataavailable = function (e) { if (e.data && e.data.size) S.chunks.push(e.data); };
            S.mr.start(250);
          }
        } catch (eM) { S.mr = null; }
        /* سقف صلب جوّه الموديول: لو أي حاجة برّه اتلخبطت، التسجيل يقفل والمايك يتقفل */
        try {
          if (S.capTimer) clearTimeout(S.capTimer);
          S.capTimer = setTimeout(function () {
            try { if (S.busy) { window.__micAutoStopped = true; stop(); } } catch (eC) {}
          }, Math.max(1000, S.maxMs + 100));
        } catch (eT) {}
        return { ok: true };
      })
      .catch(function (e) {
        S.busy = false;
        releaseStream(); stopMeter(); closeCtx();
        var n = (e && e.name) || '';
        var code = (n === 'NotAllowedError' || n === 'SecurityError') ? 'not-allowed'
          : (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') ? 'no-device'
            : (n === 'NotReadableError' || n === 'AbortError') ? 'busy-device' : 'gum-failed';
        try { window.__micLastError = n + ' | ' + String((e && e.message) || e).slice(0, 120); } catch (eX) {}
        return { ok: false, error: code };
      });
  }

  /* wav 16kHz mono — بنقصّ السكوت الزيادة من الأول والآخر (أول وآخر بلوك فيه صوت) */
  function wavBase64() {
    var rate = 16000;
    var ratio = (S.srcRate || rate) / rate;
    var blocks = S.pcm.length;
    if (!blocks) return '';
    var first = -1, last = -1;
    for (var k = 0; k < blocks; k++) { if (S.marks[k]) { if (first < 0) first = k; last = k; } }
    /* مفيش صوت خالص: بنبعت المقطع زي ما هو والسيرفر يقول */
    if (first < 0) { first = 0; last = blocks - 1; }
    else { first = Math.max(0, first - 1); last = Math.min(blocks - 1, last + 1); }
    var from = first * S.pcm[0].length, to = Math.min(S.pcmLen, (last + 1) * S.pcm[0].length);
    var n = Math.floor((to - from) / ratio);
    if (n <= 0) return '';
    var src = new Float32Array(to - from), off = 0;
    for (var i = first; i <= last; i++) { src.set(S.pcm[i], off); off += S.pcm[i].length; }
    if (off > src.length) src = src.subarray(0, src.length);
    /* تطبيع قبل الإرسال: لو الصوت واطي جدًا نكبّره بدل ما نبع صمت للسيرفر */
    var _pk = 0;
    for (var _i = 0; _i < src.length; _i++) { var _a = src[_i] < 0 ? -src[_i] : src[_i]; if (_a > _pk) _pk = _a; }
    var _gain = 1;
    if (_pk > 0 && _pk < 0.02) _gain = Math.min(8, 0.2 / _pk);
    S.gain = _gain;
    try { if (_gain > 1) console.log('[mic] gain x' + Math.round(_gain * 100) / 100 + ' (peak ' + Math.round(_pk * 1000) / 1000 + ')'); } catch (eLg2) {}
    var buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function w(o, s2) { for (var k2 = 0; k2 < s2.length; k2++) v.setUint8(o + k2, s2.charCodeAt(k2)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE');
    w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, n * 2, true);
    var o = 44;
    for (var j = 0; j < n; j++) {
      var sm = (src[Math.floor(j * ratio)] || 0) * _gain;
      if (sm > 1) sm = 1; if (sm < -1) sm = -1;
      v.setInt16(o, Math.round(sm * 32767), true); o += 2;
    }
    var bytes = new Uint8Array(buf), bin = '';
    for (var b = 0; b < bytes.length; b += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(b, b + 8192));
    return btoa(bin);
  }

  /* يقفل التسجيل ويرجّع { ok, wav, url, mime, ms, peak, voicedMs } */
  function stop() {
    return new Promise(function (resolve) {
      if (!S.busy) { releaseStream(); stopMeter(); closeCtx(); return resolve({ ok: false, error: 'idle' }); }
      var ms = Date.now() - S.startedAt;
      S.busy = false;
      stopMeter();
      var wav = '';
      try { wav = wavBase64(); } catch (eW) {}
      var doneMr = function () {
        if (S.__done) return; S.__done = true;
        try { if (S.capTimer) { clearTimeout(S.capTimer); S.capTimer = null; } } catch (eCT) {}
        try { if (S.sp) S.sp.disconnect(); } catch (eSp) {}
        /* قفل مضمون: كل تراكات الستريم + الـAudioContext */
        releaseStream(); closeCtx();
        /* sentMs = طول المقطع اللي اتبعت فعلاً (من أول التسجيل لآخر لحظة) — ده اللي بيقرر */
        var out = { ok: true, wav: wav, mime: S.mime, ms: ms, sentMs: ms, peak: S.peak, voicedMs: S.voicedMs, url: S.blobUrl, settings: S.settings || null, gain: S.gain || 1 };
        if (S.onLevel) { try { S.onLevel(0); } catch (e0) {} }
        resolve(out);
      };
      try {
        if (S.mr && S.mr.state && S.mr.state !== 'inactive') {
          S.mr.onstop = function () {
            try {
              var type = S.mime || (S.chunks[0] && S.chunks[0].type) || 'audio/webm';
              S.blob = new Blob(S.chunks, { type: type });
              if (S.blob.size > 600) {
                if (S.blobUrl) { try { URL.revokeObjectURL(S.blobUrl); } catch (eR) {} }
                S.blobUrl = URL.createObjectURL(S.blob);
              }
            } catch (eB) {}
            S.mr = null;
            doneMr();
          };
          S.mr.stop();
          /* لو onstop ما جاش (بعض المتصفحات) — منستناش للأبد */
          /* لو onstop ما جاش (موبايلات كتير): نقفل بالعافية بعد ٩٠٠ms */
          setTimeout(function () { try { doneMr(); } catch (eF) {} }, 900);
          return;
        }
      } catch (eS) {}
      doneMr();
    });
  }

  function hasRecording() { return !!S.blobUrl; }

  /* تشغيل التسجيل — بصوت واضح، ومن غير ما نفتح مايك */
  function play() {
    if (!S.blobUrl) return Promise.resolve(false);
    try {
      if (!S.audioEl) {
        S.audioEl = new Audio();
        S.audioEl.setAttribute('playsinline', '');
        S.audioEl.volume = 1;
      }
      S.audioEl.src = S.blobUrl;
      var p = S.audioEl.play();
      return Promise.resolve(p).then(function () { return true; }).catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function active() {
    try { return !!(S.stream && S.stream.getTracks && S.stream.getTracks().some(function (t) { return t.readyState === 'live'; })); } catch (e) { return false; }
  }

  function abort() {
    try { if (S.mr && S.mr.state && S.mr.state !== 'inactive') S.mr.stop(); } catch (e) {}
    S.mr = null; S.busy = false;
    stopMeter(); releaseStream(); closeCtx();
  }

  /* إغلاق فوري ومضمون لكل حاجة — بيتنادى لما الصفحة تتخفي أو الطفل يسيب الشاشة */
  function stopAll() {
    try { if (S.mr && S.mr.state && S.mr.state !== 'inactive') S.mr.stop(); } catch (e0) {}
    S.mr = null; S.busy = false;
    try { if (S.capTimer) { clearTimeout(S.capTimer); S.capTimer = null; } } catch (e1) {}
    stopMeter(); releaseStream(); closeCtx();
  }
  try {
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopAll(); });
    window.addEventListener('pagehide', stopAll);
  } catch (eVis) {}

  window.AudioRec = {
    start: start, stop: stop, play: play, abort: abort,
    hasRecording: hasRecording, active: active, insecure: insecure, stopAll: stopAll, silenceAll: silenceAll,
    pickMime: pickMime, state: S
  };
})();
