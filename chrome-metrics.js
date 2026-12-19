/* ارتفاع الشريط العلوي والسفلي الفعلي → متغيرات CSS */
(function () {
  function set() {
    var top = document.getElementById('topbar');
    var tabs = document.getElementById('tabs');
    var nav = document.querySelector('.m-nav');
    var r = document.documentElement;
    if (top) r.style.setProperty('--top-h', Math.round(top.getBoundingClientRect().height) + 'px');
    var bot = tabs || nav;
    if (bot) r.style.setProperty('--bottom-h', Math.round(bot.getBoundingClientRect().height) + 'px');
  }
  set();
  window.addEventListener('resize', set);
  window.addEventListener('load', set);
  document.addEventListener('DOMContentLoaded', set);
  setInterval(set, 1200);
})();
