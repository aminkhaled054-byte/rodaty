/* عالم حمزة — أوفلاين وتحديث موثوق:
   الإستراتيجية: network-first (مع revalidation) للـHTML والكود والـJSON،
   stale-while-revalidate للصور، cache-first للأصول الثابتة، من غير أي تدخل في /api،
   ومع الحفاظ على كاش السور المحمّلة أوفلاين (rodaty-sura-audio). */
var CACHE = 'hamza-v1052';
var KEEP_CACHES = ['rodaty-sura-audio'];
var CORE = [
  './app.bundle.js', './app.bundle.css',
  './', './index.html', './manager.html', './style.css', './responsive.css', './v978-fixes.css',
  './app-ver.js', './selfupdate.js', './audio-bus.js', './audio.js', './voice.js', './praise.js',
  './app.js', './nav-back.js', './steps.js', './curriculum.js', './data.js',
  './trace-guided.js', './pre-bookpage.js', './suraaudio.js', './manager-users.js',
  './assets/img/index.js', './assets/strokes-shater.js', './assets/strokes-extra.js', './kg1-extra-letters.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return fetch(u, { cache: 'no-cache' }).then(function (res) {
          if (res && res.ok) return c.put(u, res);
        }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE && KEEP_CACHES.indexOf(k) < 0; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  try {
    if (e && e.data && (e.data === 'SKIP_WAITING' || e.data.type === 'SKIP_WAITING')) {
      self.skipWaiting();
    }
  } catch (err) {}
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/api/') >= 0) return;

  if (req.mode === 'navigate') {
    /* صفحة بعينها (manager.html) مايترجعش مكانها index.html أبدًا */
    var isIndex = /\/(index\.html)?$/.test(url.pathname);
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(function (res) {
        try { if (res && res.ok) { var cNav = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cNav); }); } } catch (eN) {}
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          return isIndex
            ? caches.match('./index.html')
            : new Response('<!doctype html><meta charset="utf-8"><title>أوفلاين</title><p style="font-family:sans-serif;text-align:center;padding:40px">مفيش نت — افتح الصفحة تاني لما الشبكة ترجع.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
        });
      })
    );
    return;
  }

  /* ملفات النسخة وفهرس الصوت لازم تتقرا من الشبكة دايمًا بـno-store */
  var isVer = /\/version\.json$/.test(url.pathname) || /\/app-ver\.js$/.test(url.pathname) || /\/sw\.js$/.test(url.pathname);
  if (isVer) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (res) {
        try { if (res && res.ok && !/\/sw\.js$/.test(url.pathname)) { var c2 = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, c2); }); } } catch (err2) {}
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  var isCode = /\.(js|css|html|json)$/.test(url.pathname);
  /* network-first مع revalidation للكود: الإصلاح يوصل على طول، ولا نخزّن أخطاء 404/500
     ولا نرجّع index.html أبدًا مكان ملف JS/CSS/JSON */
  if (isCode) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(function (res) {
        try { if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } } catch (err) {}
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          return new Response('', { status: 503, statusText: 'Offline' });
        });
      })
    );
    return;
  }

  /* الصور: stale-while-revalidate */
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
      try { if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } } catch (err) {}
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
