/* وضع تشخيص: ?diag=1 — شريط أرقام فوق الشاشة، مايغيّرش أي تخطيط */
(function () {
  if (!/[?&]diag=1/.test(location.search)) return;
  var bar = document.createElement('div');
  bar.id = 'diag-bar';
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#000;color:#0f0;' +
    'font:700 11px/1.5 monospace;padding:6px 8px;direction:ltr;text-align:left;white-space:pre-wrap;pointer-events:none';
  document.body.appendChild(bar);
  function num(v) { return Math.round(v); }
  function tick() {
    var vv = window.visualViewport ? window.visualViewport.height : 0;
    var t = document.getElementById('tabs');
    var tr = t ? t.getBoundingClientRect() : null;
    var app = document.getElementById('app');
    var bodyPos = getComputedStyle(document.body).position;
    var tabsPos = t ? getComputedStyle(t).position : '-';
    bar.textContent =
      'innerH ' + num(window.innerHeight) + '  vvH ' + num(vv) + '  clientH ' + num(document.documentElement.clientHeight) + '\n' +
      'appH ' + (app ? num(app.offsetHeight) : '-') + '  appPos ' + (app ? getComputedStyle(app).position : '-') + '  bodyPos ' + bodyPos + '\n' +
      'tabsTop ' + (tr ? num(tr.top) : '-') + '  tabsBottom ' + (tr ? num(tr.bottom) : '-') + '  tabsH ' + (tr ? num(tr.height) : '-') + '  tabsPos ' + tabsPos + '\n' +
      'dpr ' + (window.devicePixelRatio || 1) + '  screenH ' + (screen.height || 0) + '  standalone ' + (window.matchMedia('(display-mode: standalone)').matches ? 1 : 0) +
      '  scrollY ' + num(window.scrollY) + '  appScroll ' + (app ? num(app.scrollTop) : 0);
  }
  setInterval(tick, 300);
  tick();
})();
