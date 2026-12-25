/* عالم حمزة — شاشة البداية: ٢٫٥ ثانية أو لحد ما صوت الترحيب يخلص، وأي دوسة بتعدّيها */
(function () {
  'use strict';
  if (window.__hzSplash) return;
  window.__hzSplash = true;
  var SPLASH_MS = 1800;
  var el = document.createElement('div');
  el.id = 'hz-splash';
  el.setAttribute('role', 'presentation');
  var img = document.createElement('div'); img.className = 'hz-sp-img'; el.appendChild(img);
  var sun = document.createElement('div'); sun.className = 'hz-sp-sun'; el.appendChild(sun);
  [[14, 18, 0], [78, 12, 0.5], [22, 74, 0.9], [86, 68, 1.3]].forEach(function (p) {
    var s = document.createElement('div'); s.className = 'hz-sp-star';
    s.style.left = p[0] + '%'; s.style.top = p[1] + '%';
    s.style.animationDelay = p[2] + 's';
    el.appendChild(s);
  });
  function mount() { if (!document.body) { document.addEventListener('DOMContentLoaded', mount); return; } document.body.appendChild(el); }
  mount();

  var audio = null, done = false, timer = null;
  function finish() {
    if (done) return; done = true;
    if (timer) clearTimeout(timer);
    /* التلاشي كان ٤٢٠ مللي والسبلاش فوق الدرس بشفافية = شاشتين مع بعض.
       دلوقتي بيتشال من الـDOM فورًا (≤٣٠٠ مللي كحد أقصى للحركة). */
    el.classList.add('is-out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    try { document.removeEventListener('pointerdown', onFirst, true); document.removeEventListener('keydown', onFirst, true); } catch (e) {}
  }
  function playWelcome() {
    try {
      var known = '';
      try { known = localStorage.getItem('rodaty.srv.hw') || ''; } catch (e) {}
      var src = known ? 'assets/sounds/welcome-hamza.mp3' : 'assets/sounds/welcome-generic.mp3';
      audio = new Audio(src);
      audio.volume = 0.9;
      audio.onended = finish;
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function () { /* الصوت اتمنع — بنكمّل عادي */ });
    } catch (e) {}
  }
  function onFirst(e) {
    /* أول تفاعل: لو الدوسة على شاشة البداية نفسها (ومش على زرار/درس تحتها ومفيش صوت تاني شغال) نشغّل الترحيب */
    var onSplash = !!(e && e.target && el.contains && el.contains(e.target));
    var otherPlaying = !!(window.AudioBus && AudioBus.playingCount && AudioBus.playingCount() > 0);
    if (!done && onSplash && !audio && !otherPlaying) playWelcome();
    finish();
  }
  /* المدة من أول تحميل الصفحة، مش من لحظة تشغيل السكربت */
  var elapsed = (window.performance && performance.now) ? performance.now() : 0;
  timer = setTimeout(finish, Math.max(0, SPLASH_MS - elapsed));
  try { document.addEventListener('pointerdown', onFirst, true); document.addEventListener('keydown', onFirst, true); } catch (e) {}
})();
