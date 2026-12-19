/* #7: البانر بيتشال بالكامل لما تسيب الشاشة اللي طلع فيها — ومش بنلمس نصه. */
(function () {
  var SEL = '.par-hw-bad, .par-hw-stale, .hw-top-bad';
  function clean() {
    var h = location.hash || '';
    if (h.indexOf('#/parents') >= 0) return;
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e && e.parentNode) e.parentNode.removeChild(e);
    }
  }
  window.__bannerClean = clean;
  window.addEventListener('hashchange', function () { setTimeout(clean, 40); });
})();
