/* عالم حمزة — التعرّف على الكلام على سيرفرنا (whisper.cpp) بدل خدمة المتصفح.
   الطفل بيدوس، بنسجّل ثانيتين wav 16kHz mono، بنبعتهم لـ/api/asr، والسيرفر بيرجّع
   { ok, text, heard, ms }. المحرّك على السيرفر قابل للتبديل — الصفحة مش عارفة عنه حاجة.
   مفيش نجاح كدب: لو السيرفر قال ok:false، إحنا بنقول جرّب تاني. */
(function () {
  'use strict';

  var state = { checked: false, ready: false, checking: null };

  function check() {
    if (state.checking) return state.checking;
    state.checking = fetch('/api/asr/health', { cache: 'no-store' })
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
    if (!window.AudioRec) return Promise.resolve({ ok: false, error: 'unsupported' });
    if (window.AudioRec.insecure()) return Promise.resolve({ ok: false, error: 'insecure' });
    return recordUtterance(cb).then(function (rec) {
      if (!rec || rec.ok === false) return rec;
      if (cb.onDiag) cb.onDiag('wav ' + Math.round((rec.wav || '').length / 1365) + 'kb · ' + Math.round(rec.ms) + 'ms · صوت ' + Math.round(rec.voicedMs) + 'ms');
      /* مفيش حكم على السكوت من الكلاينت: لو المقياس قرا صفر والسجل فيه صوت، السيرفر هو الحكم.
         بنبعت إلا لو الملف نفسه فاضي/معدوم. */
      if (!rec.wav) return { ok: false, error: 'silent', heard: '', why: rec.why };
      try { beacon(); } catch (eB1) {}
      return fetch('/api/asr', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ audio: rec.wav, target: target, accept: accept, voicedMs: Math.round(rec.voicedMs || 0), sentMs: Math.round(rec.sentMs || rec.ms || 0) })
      }).then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          if (!j) return { ok: false, error: 'network' };
          if (j.ok) return { ok: true, heard: j.text || '', text: j.text || '', ms: j.ms, near: !!j.near };
          return { ok: false, error: j.error || 'nomatch', heard: j.text || '', text: j.text || '', near: !!j.near, ms: j.ms };
        })
        .catch(function () { return { ok: false, error: 'network' }; });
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
    try { fetch('/api/beacon?v=' + encodeURIComponent(appVer()) + '&kid=' + encodeURIComponent(kidId()), { cache: 'no-store' }).catch(function () {}); } catch (e) {}
  }
  try { setTimeout(beacon, 400); } catch (eB0) {}
  window.Asr = { check: check, usable: usable, listen: listen, beacon: beacon, state: state };
})();
