/* عالم حمزة — أوفلاين بسيط: الملفات الأساسية بتتخزن، والصفحة بتشتغل من الكاش لو النت قطع.
   الإستراتيجية: network-first للـHTML، cache-first لبقية الملفات، ومن غير أي تدخل في طلبات /api. */
var CACHE = 'hamza-v1037';
var CORE = ['./', './index.html', './manager.html', './style.css', './app.js', './nav-back.js', './curriculum.js', './data.js', './suraaudio.js', './assets/img/index.js', './assets/strokes-shater.js', './assets/strokes-extra.js', './kg1-extra-letters.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/api/') >= 0) return;
  if (req.mode === 'navigate') {
    /* صفحة بعينها (manager.html) مايترجعش مكانها index.html أبدًا —
       ده اللي كان بيخلي المديرة تفتح اللوحة فتطلع واجهة الطفل. */
    var isIndex = /\/(index\.html)?$/.test(url.pathname);
    e.respondWith(fetch(req).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        return isIndex ? caches.match('./index.html') : new Response('<!doctype html><meta charset="utf-8"><title>أوفلاين</title><p style="font-family:sans-serif;text-align:center;padding:40px">مفيش نت — افتح الصفحة تاني لما الشبكة ترجع.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
      });
    }));
    return;
  }
  /* ملفات النسخة لازم تتقرا من الشبكة دايمًا: لو اتخدمت من الكاش، الصفحة
     بتشغّل كود قديم وبتقول رقم جديد — وكل قياس يبقى في الضلمة. */
  var isVer = /\/version\.json$/.test(url.pathname) || /\/app-ver\.js$/.test(url.pathname);
  if (isVer) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(function (res) {
      try { var c2 = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, c2); }); } catch (err2) {}
      return res;
    }).catch(function () { return caches.match(req); }));
    return;
  }
  var isCode = /\.(js|css|html|json)$/.test(url.pathname) || req.mode === 'navigate';
  /* network-first للكود والصفحة: الإصلاح يوصل على طول، والكاش بس لما النت يقطع */
  if (isCode) {
    e.respondWith(fetch(req).then(function (res) {
      try { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } catch (err) {}
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    }));
    return;
  }
  /* الصور: cache-first كانت بتخلّي الصورة القديمة تعيش للأبد (عيب «فتح بصورة قديمة»).
     بقت stale-while-revalidate: بنسلّم اللي في الكاش فورًا ونجيب الأحدث في الخلفية،
     فأول ما الصورة تتغير على السيرفر الطفل يشوفها من التحميل اللي بعده. */
  var isImg = /\.(png|jpe?g|webp|svg|gif|ico|avif)$/i.test(url.pathname);
  if (isImg) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          try { if (res && res.ok) c.put(req, res.clone()); } catch (e1) {}
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      try { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } catch (err) {}
      return res;
    });
  }));
});

/* ===== إشعارات الواجب: push من السيرفر + فتح شاشة الواجب عند الضغط ===== */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: (e.data && e.data.text && e.data.text()) || '' }; }
  var title = d.title || 'واجب النهاردة';
  var body = d.body || 'فيه واجب جديد من الحضانة — اضغط تشوفه';
  var url = d.url || (d.hw ? ('./index.html#/hw/' + d.hw) : './index.html#/home');
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    dir: 'rtl',
    lang: 'ar',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.tag || 'hw',
    renotify: true,
    data: { url: url }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = (e.notification.data && e.notification.data.url) || './index.html#/home';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf('index.html') >= 0 || c.url.indexOf('/#/') >= 0) {
        try { c.navigate(target); } catch (err) {}
        return c.focus();
      }
    }
    return clients.openWindow(target);
  }));
});
