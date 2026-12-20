/* عالم حمزة — تحديث ذاتي: الجهاز مايفضلش على نسخة قديمة.
   الفكرة: رقم النسخة اللي بيشتغل بيها الجهاز = window.APP_VER (بيتولد من CACHE
   في sw.js وقت البناء). بنقارنه بـversion.json اللي على السيرفر بـno-store.
   لو مختلف: بنحدّث الـSW ونستنى controllerchange (أو ٣ ثواني) وبعدها ريلود مرة
   واحدة بس لكل نسخة. مفيش ريلود وسط درس أو لعبة، ومفيش أي حاجة بتمنع التطبيق
   من الشغل لو الملف مش موجود أو الشبكة واقعة. */
(function () {
  'use strict';
  var KEY = 'hamza.selfupd.';
  var pending = null;
  function ver() { return String(window.APP_VER || ''); }
  function mark(v) { try { sessionStorage.setItem(KEY + v, '1'); } catch (e) {} }
  function marked(v) { try { return sessionStorage.getItem(KEY + v) === '1'; } catch (e) { return false; } }
  function busy() {
    try {
      var h = location.hash || '';
      if (/^#\/(dars|game|write|test|sura)\//.test(h)) return true;
      if (document.querySelector('.mic-round.is-listening')) return true;
    } catch (e) {}
    return false;
  }
  /* حارس مشترك مع app.js: ريلود واحد كل ٣٠ ثانية بالكتير — مهما كان مين اللي
     نادى الأول (app.js بيريلود على controllerchange قبلي). */
  function recent() {
    try { return (Date.now() - (+(sessionStorage.getItem('hamza.sw.reloadedAt') || 0))) < 30000; } catch (e) { return false; }
  }
  function doReload(v) {
    if (!v || marked(v) || recent()) return;
    if (busy()) { pending = v; return; }   /* بعد الدرس/اللعبة */
    mark(v);
    /* علامة app.js بتاع التحديث الذاتي كمان — عشان مايحصلش ريلودين متتاليين */
    try { sessionStorage.setItem('hamza.sw.reloaded', '1'); sessionStorage.setItem('hamza.sw.reloadedAt', String(Date.now())); } catch (e3) {}
    try { console.log('selfupd reload', v, 'from', ver()); } catch (e) {}
    try { location.reload(); } catch (e) {}
  }
  function check() {
    var cur = ver();
    if (!cur) return;
    var url = 'version.json?_=' + Date.now();
    var p;
    try { p = fetch(url, { cache: 'no-store' }); } catch (e) { return; }
    if (!p || !p.then) return;
    p.then(function (r) { return r && r.ok ? r.json() : null; }).then(function (j) {
      try { window.__suDbg = { cur: cur, server: j && j.ver }; } catch (eD) {}
      if (!j || !j.ver || j.ver === cur) return;
      var done = false;
      var go = function () { if (done) return; done = true; doReload(j.ver); };
      try {
        if (navigator.serviceWorker) {
          navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
          var reg = navigator.serviceWorker.getRegistration && navigator.serviceWorker.getRegistration();
          if (reg && reg.then) reg.then(function (r) { if (r && r.update) r.update(); }).catch(function () {});
        }
      } catch (e2) {}
      setTimeout(go, 3000);
    }).catch(function () {});
  }
  function later() {
    if (pending) { doReload(pending); return; }
    check();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 1200); });
  else setTimeout(check, 1200);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') later(); });
  window.addEventListener('hashchange', function () { if (pending) later(); });
  window.__selfUpdate = check;
})();
