/* D21: البانر الأحمر المعلّق — بيتشال أول ما الطفل يسيب الشاشة اللي طلع فيها.
   البانرات دي مالهاش معنى في شاشة تانية، وكانت بتغطي الهيدر في الدرس. */
(function () {
  var SEL = '.par-hw-bad, .par-hw-stale, .warn-card, .hw-top-bad';
  function clean() {
    var h = location.hash || '';
    if (h.indexOf('#/parents') >= 0) return;      /* جوه لوحة الأهل: البانر ليه معنى */
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e && e.parentNode) e.parentNode.removeChild(e);
    }
  }
  window.addEventListener('hashchange', function () { setTimeout(clean, 30); setTimeout(clean, 400); });
  /* المراقب: أي بانر بيتحط وهو إحنا بره لوحة الأهل بيتشال فورًا */
  try {
    new MutationObserver(function () { clean(); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () { setTimeout(clean, 600); });
})();
