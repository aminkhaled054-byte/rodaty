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

  /* التسجيل كله في AudioRec (طبقة لوحدها) — هنا بس المحرّك: نبعت ونستقبل ونقارن */
  function listen(targets, cb) {
    cb = cb || {};
    if (typeof targets === 'string') targets = [targets];
    targets = targets || [];
    /* في درس الحرف: الطفل بيقول الكلمة («أسد»)، فالكلمة هي الهدف والحرف بيتبقى مقبول لوحده.
       قبل كده كان الهدف هو الحرف، فكان بيسمع «أسد» صح ويقول nomatch. */
    var list = targets.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    var word = list[0] || '';
    if (list.length > 1 && list[0].length === 1) {
      for (var i = 1; i < list.length; i++) { if (list[i].length > 1) { word = list[i]; break; } }
    }
    var target = word;
    var accept = list.filter(function (x) { return x !== word; });
    if (!window.AudioRec) return Promise.resolve({ ok: false, error: 'unsupported' });
    if (window.AudioRec.insecure()) return Promise.resolve({ ok: false, error: 'insecure' });
    return window.AudioRec.start({ maxMs: 2000, onLevel: cb.onLevel })
      .then(function (st) {
        if (!st.ok) return st;
        return new Promise(function (resolve) {
          setTimeout(function () { resolve(); }, 2000);
        }).then(function () { return window.AudioRec.stop(); });
      })
      .then(function (rec) {
        if (!rec || rec.ok === false) return rec;
        if (cb.onDiag) cb.onDiag('wav ' + Math.round((rec.wav || '').length / 1365) + 'kb · ' + Math.round(rec.ms) + 'ms');
        /* مفيش صوت خالص: ممنوع نبعت للسيرفر وممنوع نقول للطفل إنه قال حاجة */
        if (!rec.wav || rec.voicedMs < 120) return { ok: false, error: 'no-speech', silent: true };
        return fetch('/api/asr', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ audio: rec.wav, target: target, accept: accept })
        }).then(function (r) { return r.json().catch(function () { return null; }); })
          .then(function (j) {
            if (!j) return { ok: false, error: 'network' };
            if (j.ok) return { ok: true, heard: j.text || '', text: j.text || '', ms: j.ms, near: !!j.near };
            return { ok: false, error: j.error || 'nomatch', heard: j.text || '', text: j.text || '', near: !!j.near, ms: j.ms };
          })
          .catch(function () { return { ok: false, error: 'network' }; });
      })
      .catch(function () { return { ok: false, error: 'gum-failed' }; });
  }

  window.Asr = { check: check, usable: usable, listen: listen, state: state };
})();
