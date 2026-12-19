/* شريط كروم أندرويد السفلي بيقص الشريط: بنقيس الارتفاع الحقيقي بـvisualViewport */
(function () {
  function setH() {
    var h = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 0;
    if (h > 0) document.documentElement.style.setProperty('--app-h', Math.round(h) + 'px');
  }
  setH();
  window.addEventListener('resize', setH);
  window.addEventListener('load', setH);
  window.addEventListener('orientationchange', function () { setTimeout(setH, 120); });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', setH);
    window.visualViewport.addEventListener('scroll', setH);
  }
})();
