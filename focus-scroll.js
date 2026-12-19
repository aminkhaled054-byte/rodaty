/* #6: أي حقل بيتفتح بيتوسّط الشاشة */
(function () {
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    setTimeout(function () {
      try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { try { t.scrollIntoView(); } catch (e2) {} }
    }, 250);
  }, true);
})();
