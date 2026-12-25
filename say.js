/* عالم حمزة — قناة صوت واحدة.
   كل صوت في الدرس بيمر من هنا: أول حاجة بنسكّت أي صوت شغّال، وبعدها نداء واحد بس،
   وقفل ٤٠٠ مللي يمنع أي نداء تاني (إلا لو جاي من دوسة زرار).
   السبب: كان أكتر من مصدر (نطق الحرف + الكلمة + تلميح + ماسكوت) بيشتغلوا ورا بعض. */
(function () {
  'use strict';
  var LOCK_MS = 400;
  var lastAt = 0, currentEl = null;

  function gesture() {
    /* نقطة اختبار: تثبيت الحالة على «مفيش دوسة» عشان نقيس القفل */
    if (window.__sayNoGesture === true) return false;
    try { return !!(navigator.userActivation && navigator.userActivation.isActive); } catch (e) { return false; }
  }

  /* يسكّت كل حاجة شغّالة: النطق الآلي + أي عنصر صوت + أصوات التطبيق */
  function stopAll() {
    if (window.AudioBus && AudioBus.stopAll) {
      try { AudioBus.stopAll(); } catch (eAB) {}
    } else {
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e0) {}
      try {
        var els = document.querySelectorAll('audio,video');
        for (var i = 0; i < els.length; i++) { try { els[i].pause(); els[i].currentTime = 0; } catch (e1) {} }
      } catch (e2) {}
      try { if (window.Sound && Sound.stopAll) Sound.stopAll(); } catch (e4) {}
    }
    if (currentEl) { try { currentEl.pause(); currentEl.currentTime = 0; } catch (e3) {} }
  }

  /* نداء واحد: بنسكّت الأول، وبنرفض أي نداء جاي في خلال ٤٠٠ مللي من غير دوسة */
  function sayNow(play, opts) {
    opts = opts || {};
    var now = Date.now();
    if (!opts.force && !gesture() && now - lastAt < LOCK_MS) {
      try { window.__sayLocked = (window.__sayLocked || 0) + 1; } catch (e) {}
      return false;
    }
    stopAll();
    lastAt = now;
    try { if (typeof play === 'function') play(); } catch (e5) {}
    return true;
  }

  window.SayNow = { sayNow: sayNow, stopAll: stopAll, LOCK_MS: LOCK_MS };
})();
