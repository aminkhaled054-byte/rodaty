/* قناة صوت واحدة للتطبيق كله.
   أي صوت (Audio أو speechSynthesis) بيسكّت اللي قبله قبل ما يشتغل،
   وأي تنقّل بين الخطوات أو خروج من الصفحة بيسكّت كل حاجة بما فيها المؤقّتات والتسلسلات. */
(function () {
  var active = [];
  var scheduled = [];
  var stopListeners = [];
  var gen = 0;
  var NativeAudio = window.Audio;

  function uniq(list) { return list.filter(function (x, i) { return x && list.indexOf(x) === i; }); }
  function untrack(el) {
    var idx = active.indexOf(el);
    if (idx >= 0) active.splice(idx, 1);
  }
  function track(el) {
    if (!el) return;
    if (active.indexOf(el) < 0) active.push(el);
    if (!el.__abWired) {
      el.__abWired = true;
      var drop = function () { untrack(el); };
      try {
        el.addEventListener('ended', drop);
        el.addEventListener('error', drop);
        el.addEventListener('pause', drop);
      } catch (eW) {}
    }
  }
  function all() {
    var inDom = [];
    try { inDom = [].slice.call(document.querySelectorAll('audio,video')); } catch (e) {}
    return uniq(active.concat(inDom));
  }
  function playingCount() {
    var list = all(), n = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      try { if (el && !el.paused && !el.ended) n++; } catch (e) {}
    }
    return n;
  }
  function clearScheduled() {
    var list = scheduled.slice();
    scheduled = [];
    for (var i = 0; i < list.length; i++) { try { clearTimeout(list[i]); } catch (e) {} }
    try { if (window.clearAudioTimers) window.clearAudioTimers(); } catch (eCT) {}
  }
  function schedule(fn, ms) {
    var myGen = gen;
    var id = setTimeout(function () {
      var idx = scheduled.indexOf(id);
      if (idx >= 0) scheduled.splice(idx, 1);
      if (myGen !== gen) return;
      try { if (typeof fn === 'function') fn(); } catch (e) {}
    }, ms);
    scheduled.push(id);
    return id;
  }
  function onStop(fn) {
    if (typeof fn === 'function' && stopListeners.indexOf(fn) < 0) stopListeners.push(fn);
  }
  function stopExcept(keep) {
    gen++;
    all().forEach(function (el) {
      if (!el || el === keep) return;
      try {
        if (!el.paused) { el.pause(); }
        try { el.currentTime = 0; } catch (e1) {}
      } catch (e0) {}
      untrack(el);
    });
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e2) {}
    /* وقّف نغمات WebAudio بس من غير ما نلغي Voice.current بتاع الصوت اللي لسه بيبدأ */
    try {
      if (window.Sound && Sound.stopOscs) Sound.stopOscs();
      else if (!keep && window.Sound && Sound.stopAll) Sound.stopAll();
    } catch (e3) {}
  }
  function stopAll() {
    gen++;
    clearScheduled();
    for (var i = 0; i < stopListeners.length; i++) {
      try { stopListeners[i](); } catch (eL) {}
    }
    stopExcept(null);
    try { if (window.Sound && Sound.stopAll) Sound.stopAll(); } catch (eS) {}
  }
  if (NativeAudio) {
    window.Audio = function (src) {
      var el = arguments.length ? new NativeAudio(src) : new NativeAudio();
      return el;
    };
    window.Audio.prototype = NativeAudio.prototype;
  }
  try {
    var origPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      stopExcept(this);
      track(this);
      var pr = origPlay.apply(this, arguments);
      var self = this;
      if (pr && pr.catch) {
        pr.catch(function () { if (self.paused) untrack(self); });
      }
      return pr;
    };
  } catch (eP) {}
  try {
    if (window.speechSynthesis && speechSynthesis.speak) {
      var origSpeak = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = function (u) { stopExcept(null); return origSpeak(u); };
    }
  } catch (eS) {}
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopAll(); });
  window.addEventListener('pagehide', stopAll);
  window.AudioBus = {
    stopAll: stopAll,
    stopExcept: stopExcept,
    all: all,
    schedule: schedule,
    onStop: onStop,
    gen: function () { return gen; },
    playingCount: playingCount,
    count: function () { return all().length; }
  };
})();
