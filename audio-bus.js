/* قناة صوت واحدة للتطبيق كله.
   أي صوت (Audio أو speechSynthesis) بيسكّت اللي قبله قبل ما يشتغل،
   وأي تنقّل بين الخطوات أو خروج من الصفحة بيسكّت كل حاجة. */
(function () {
  var live = [];
  var scheduled = [];
  var NativeAudio = window.Audio;

  function uniq(list) { return list.filter(function (x, i) { return x && list.indexOf(x) === i; }); }
  function all() {
    var inDom = [];
    try { inDom = [].slice.call(document.querySelectorAll('audio,video')); } catch (e) {}
    return uniq(live.concat(inDom));
  }
  function stopExcept(keep) {
    all().forEach(function (el) {
      if (!el || el === keep) return;
      try { if (!el.paused) { el.pause(); try { el.currentTime = 0; } catch (e1) {} } } catch (e0) {}
    });
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e2) {}
    try { if (window.Sound && Sound.stopAll) Sound.stopAll(); } catch (e3) {}
  }
  function stopAll() {
    scheduled.forEach(function (t) { try { clearTimeout(t); } catch (e) {} });
    scheduled = [];
    stopExcept(null);
  }
  if (NativeAudio) {
    window.Audio = function (src) { var el = new NativeAudio(src); live.push(el); return el; };
    window.Audio.prototype = NativeAudio.prototype;
  }
  try {
    var origPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { stopExcept(this); return origPlay.apply(this, arguments); };
  } catch (eP) {}
  try {
    if (window.speechSynthesis && speechSynthesis.speak) {
      var origSpeak = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = function (u) { stopExcept(null); return origSpeak(u); };
    }
  } catch (eS) {}
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopAll(); });
  window.addEventListener('pagehide', stopAll);
  window.AudioBus = { stopAll: stopAll, stopExcept: stopExcept, all: all,
    count: function () { return all().length; } };
})();
