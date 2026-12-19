/* #7: البانر بيتشال بالكامل عند أي انتقال بين الشاشات — من أي شاشة. */
(function () {
  var SEL = '.par-hw-bad, .par-hw-stale, .hw-top-bad, .warn-card';
  function clean() {
    var h = location.hash || '';
    if (h.indexOf('#/parents') >= 0) return;
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e && e.parentNode) e.parentNode.removeChild(e);
    }
    var all = document.body.querySelectorAll('div,section,aside');
    for (var k = 0; k < all.length; k++) {
      var n = all[k];
      var t = n.textContent || '';
      if (t.length < 200 && /الكود ده مش موجود|كود الطفل مش موجود/.test(t)) {
        if (n.parentNode) n.parentNode.removeChild(n);
      }
    }
  }
  window.__bannerClean = clean;
  window.addEventListener('hashchange', function () { setTimeout(clean, 40); setTimeout(clean, 350); });
})();
