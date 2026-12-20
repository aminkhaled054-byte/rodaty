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

  /* Float32 (أي sampleRate) → wav 16kHz mono 16-bit، base64 */
  function toWavBase64(samples, srcRate) {
    var rate = 16000;
    var ratio = (srcRate || rate) / rate;
    var n = Math.floor(samples.length / ratio);
    var buf = new ArrayBuffer(44 + n * 2);
    var v = new DataView(buf);
    function w(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE');
    w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, n * 2, true);
    var o = 44;
    for (var i = 0; i < n; i++) {
      var s = samples[Math.floor(i * ratio)] || 0;
      if (s > 1) s = 1; if (s < -1) s = -1;
      v.setInt16(o, Math.round(s * 32767), true);
      o += 2;
    }
    var bytes = new Uint8Array(buf), bin = '';
    for (var k = 0; k < bytes.length; k += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(k, k + 8192));
    return btoa(bin);
  }

  /* تسجيل ثانيتين → { ok, heard, text, ms, error } — نفس شكل Mic.listen */
  function listen(targets, cb) {
    cb = cb || {};
    if (typeof targets === 'string') targets = [targets];
    targets = targets || [];
    var target = String(targets[0] || '');
    var ms = opts.ms || 2000;
    if (insecure()) return Promise.resolve({ ok: false, error: 'insecure' });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve({ ok: false, error: 'unsupported' });

    return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
      .then(function (stream) {
        return new Promise(function (resolve) {
          var AC = window.AudioContext || window.webkitAudioContext;
          var ac = new AC();
          var src = ac.createMediaStreamSource(stream);
          var bufSize = 4096;
          var node = ac.createScriptProcessor(bufSize, 1, 1);
          var chunks = [], total = 0, stopped = false;
          var closeAll = function () {
            try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e0) {}
            try { node.disconnect(); src.disconnect(); } catch (e1) {}
            try { ac.close(); } catch (e2) {}
          };
          node.onaudioprocess = function (ev) {
            if (stopped) return;
            var inp = ev.inputBuffer.getChannelData(0);
            var copy = new Float32Array(inp.length);
            copy.set(inp);
            chunks.push(copy); total += inp.length;
            if (cb.onLevel) {
              var sum = 0;
              for (var i = 0; i < inp.length; i += 4) sum += inp[i] * inp[i];
              cb.onLevel(Math.min(1, Math.sqrt(sum / (inp.length / 4)) * 6));
            }
          };
          src.connect(node); node.connect(ac.destination);
          setTimeout(function () {
            stopped = true;
            closeAll(); /* الستريم بيتقفل قبل أي حاجة تانية */
            var all = new Float32Array(total), off = 0;
            for (var i = 0; i < chunks.length; i++) { all.set(chunks[i], off); off += chunks[i].length; }
            var peak = 0;
            for (var j = 0; j < all.length; j += 8) peak = Math.max(peak, Math.abs(all[j]));
            if (peak < 0.012) return resolve({ ok: false, error: 'no-speech' });
            resolve({ audio: toWavBase64(all, ac.sampleRate), peak: peak });
          }, ms);
        });
      })
      .then(function (rec) {
        if (rec.error) return rec;
        if (cb.onDiag) cb.onDiag('wav ' + Math.round(rec.audio.length / 1024) + 'kb');
        return fetch('/api/asr', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ audio: rec.audio, target: target })
        }).then(function (r) { return r.json().catch(function () { return null; }); })
          .then(function (j) {
            if (!j) return { ok: false, error: 'network' };
            if (j.ok) return { ok: true, heard: j.text || '', text: j.text || '', ms: j.ms, weak: !!j.weak };
            return { ok: false, error: j.error || 'nomatch', heard: j.text || '', text: j.text || '', ms: j.ms };
          });
      })
      .catch(function (e) {
        var name = (e && e.name) || '';
        if (name === 'NotAllowedError' || name === 'SecurityError') return { ok: false, error: 'not-allowed' };
        if (name === 'NotFoundError' || name === 'OverconstrainedError') return { ok: false, error: 'no-device' };
        if (name === 'NotReadableError' || name === 'AbortError') return { ok: false, error: 'busy-device' };
        return { ok: false, error: 'gum-failed' };
      });
  }

  window.Asr = { check: check, usable: usable, listen: listen, state: state };
})();
