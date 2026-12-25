/* عالم حمزة — منسّق التحديث الذاتي الوحيد (v1048):
   مصدر واحد لإدارة تحديثات الـSW والكاش بدل ٤ مستمعين متعارضين:
   - يقارن APP_VER مع version.json (no-store) عند الفتح، وعند العودة للتطبيق، وكل دقيقتين.
   - يحترم حالة الطفل (busy): ممنوع الريلود وسط درس/لعبة/كتابة/امتحان/سورة/مايك/احتفال.
   - يمسح كاش النسخ القديمة (hamza-v*) فقط ويحافظ دايمًا على كاش السور أوفلاين (rodaty-sura-audio).
   - يمنع أي ريلود متكرر بحارس نسخة في sessionStorage/localStorage + فاصل ٣٠ ثانية. */
(function () {
  'use strict';
  if (window.__selfUpdateWired) return;
  window.__selfUpdateWired = true;

  var KEY = 'hamza.selfupd.';
  var LS_KEY = 'rodaty_selfheal_for';
  var AT_KEY = 'hamza.sw.reloadedAt';
  var KEEP_CACHES = ['rodaty-sura-audio'];
  var pending = null;
  var reloading = false;
  var hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);

  function ver() {
    if (window.APP_VER) return String(window.APP_VER);
    try {
      var m = document.querySelector('meta[name="app-ver"]');
      if (m && m.content) return String(m.content);
    } catch (e) {}
    return '';
  }
  function mark(v) {
    try { sessionStorage.setItem(KEY + v, '1'); } catch (e) {}
    try { localStorage.setItem(LS_KEY, v); } catch (e2) {}
  }
  function marked(v) {
    try { if (sessionStorage.getItem(KEY + v) === '1') return true; } catch (e) {}
    try { if (localStorage.getItem(LS_KEY) === v && ver() !== v) return true; } catch (e2) {}
    return false;
  }
  function busy() {
    try {
      var h = location.hash || '';
      if (/^#\/(dars|game|write|test|sura|lesson)\//.test(h)) return true;
      if (document.querySelector('.mic-round.is-listening, .cel-overlay, .cel-fly')) return true;
    } catch (e) {}
    return false;
  }
  function recent() {
    try { return (Date.now() - (+(sessionStorage.getItem(AT_KEY) || 0))) < 30000; } catch (e) { return false; }
  }
  function clearStaleCaches(targetVer) {
    try {
      if (!window.caches || !caches.keys) return Promise.resolve();
      return caches.keys().then(function (ks) {
        return Promise.all(
          ks.filter(function (k) {
            return k !== targetVer && KEEP_CACHES.indexOf(k) < 0 && /^hamza-v/.test(k);
          }).map(function (k) { return caches.delete(k); })
        );
      }).catch(function () {});
    } catch (e) { return Promise.resolve(); }
  }
  function triggerReload() {
    if (typeof window.__selfUpdateReloadHook === 'function') {
      window.__selfUpdateReloadHook(pending || ver());
      return;
    }
    try { location.reload(); } catch (e) {}
  }
  function doReload(v) {
    if (reloading || !v || marked(v) || recent()) return false;
    if (busy()) { pending = v; return false; }   /* يتأجّل لبعد الدرس/اللعبة */
    reloading = true;
    pending = null;
    mark(v);
    try { sessionStorage.setItem('hamza.sw.reloaded', '1'); sessionStorage.setItem(AT_KEY, String(Date.now())); } catch (e3) {}
    try { console.log('selfupd reload', v, 'from', ver()); } catch (e) {}
    clearStaleCaches(v).then(triggerReload, triggerReload);
    return true;
  }
  function requestSwUpdate() {
    try {
      if (!navigator.serviceWorker || !navigator.serviceWorker.getRegistration) return;
      navigator.serviceWorker.getRegistration().then(function (r) {
        if (!r) return;
        if (r.waiting) { try { r.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (eW) {} }
        if (r.update) { try { r.update(); } catch (eU) {} }
      }).catch(function () {});
    } catch (e) {}
  }
  function check() {
    var cur = ver();
    if (!cur) return Promise.resolve(false);
    var url = 'version.json?_=' + Date.now();
    var p;
    try { p = fetch(url, { cache: 'no-store' }); } catch (e) { return Promise.resolve(false); }
    if (!p || !p.then) return Promise.resolve(false);
    return p.then(function (r) { return r && r.ok ? r.json() : null; }).then(function (j) {
      var srv = String((j && (j.ver || j.version)) || '');
      try { window.__suDbg = { cur: cur, server: srv, busy: busy(), pending: pending }; } catch (eD) {}
      if (!srv || srv === cur) {
        /* النسخة وصلت فعلاً — ننضّف علامة selfheal القديمة عشان التحديث الجاي يعدّي */
        try { if (localStorage.getItem(LS_KEY) === cur) localStorage.removeItem(LS_KEY); } catch (eC) {}
        return false;
      }
      if (busy()) {
        pending = srv;
        try { window.__suDbg.pending = pending; } catch (eD2) {}
        requestSwUpdate();
        return false;
      }
      requestSwUpdate();
      var done = false;
      var go = function () { if (done) return; done = true; doReload(srv); };
      try {
        if (navigator.serviceWorker) {
          navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
        }
      } catch (e2) {}
      setTimeout(go, 1800);
      return true;
    }).catch(function () { return false; });
  }
  function later() {
    if (pending) {
      if (!busy()) doReload(pending);
      return;
    }
    requestSwUpdate();
    check();
  }

  /* مستمع واحد فقط لـ controllerchange في التطبيق كله */
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController) { hadController = true; return; }   /* أول تثبيت مش محتاج ريلود فجائي */
        if (pending) { doReload(pending); return; }
        check();
      });
    }
  } catch (eCC) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 1200); });
  else setTimeout(check, 1200);
  setInterval(later, 120000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') later(); });
  window.addEventListener('hashchange', function () { if (pending && !busy()) doReload(pending); });

  window.__selfUpdate = check;
  window.__selfUpdateState = function () { return { cur: ver(), pending: pending, busy: busy(), reloading: reloading }; };
})();
