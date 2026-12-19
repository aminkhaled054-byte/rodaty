/* #7: البانر الأحمر المعلّق — بيتشال من جذر المستند عند أي انتقال. */
(function () {
  var SEL = '.par-hw-bad, .par-hw-stale, .warn-card, .hw-top-bad, .warn-bar';
  function clean() {
    var h = location.hash || '';
    if (h.indexOf('#/parents') >= 0) return;
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e && e.parentNode) e.parentNode.removeChild(e);
    }
    var all = document.body.querySelectorAll('div,section,p');
    for (var k = 0; k < all.length; k++) {
      var n = all[k];
      if (n.children.length === 0 && /الكود ده مش موجود/.test(n.textContent || '')) {
        var host = (n.closest && n.closest('.par-hw-bad,.warn-card,.hw-top-bad')) || n;
        if (host.parentNode) host.parentNode.removeChild(host);
      }
    }
  }
  window.__bannerClean = clean;
  window.addEventListener('hashchange', function () { setTimeout(clean, 30); setTimeout(clean, 300); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(clean, 500); });
  try { new MutationObserver(function () { clean(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
