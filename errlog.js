/* عالم حمزة — سجل أخطاء عام (v1007)
   السبب: استثناء واحد (arr.some is not a function) قفل بناء خطوة الحرف في صمت،
   والطفل شاف درس من غير لعبة ومحدش عرف. أي استثناء بيوصل للطفل لازم يوصل حد.
   مفيش أي إرسال لأي مكان — كله في الذاكرة + كونسول، وشاشة للمطوّر بـ?dev=1 */
(function () {
  var MAX = 60;
  window.__errs = window.__errs || [];
  window.__errCount = window.__errCount || 0;

  function push(kind, msg, extra) {
    try {
      window.__errCount++;
      var row = {
        n: window.__errCount,
        kind: kind,
        msg: String(msg || '').slice(0, 400),
        at: new Date().toISOString(),
        page: (location.hash || '#/').slice(0, 60)
      };
      if (extra) for (var k in extra) { if (extra[k] != null) row[k] = String(extra[k]).slice(0, 300); }
      window.__errs.push(row);
      if (window.__errs.length > MAX) window.__errs.shift();
      try { console.error('[err]', kind, row.msg, row.page); } catch (e0) {}
      paint();
    } catch (e1) {}
  }

  function paint() {
    try {
      if (!/dev=1/.test(location.search)) return;
      var box = document.getElementById('err-panel');
      if (!box) {
        box = document.createElement('div');
        box.id = 'err-panel';
        /* v1010: البانل كان بيمنع دوس «التالي» (ثابت فوق الفوتر) — أداة مراجعة بتمنع
           الاستخدام أداة غلط. بقى مش بيمسك أي دوسة، وبينفتح بالكامل بالدوس على العنوان. */
        box.style.cssText = 'position:fixed;inset:auto 0 0 0;max-height:30vh;overflow:auto;z-index:99999;' +
          'background:rgba(27,27,27,.92);color:#FFD9D3;font:11px/1.5 monospace;direction:ltr;padding:4px 8px;' +
          'border-top:2px solid #D97757;white-space:pre-wrap;pointer-events:none';
        document.body.appendChild(box);
      }
      box.textContent = 'errors: ' + window.__errCount + '\n' + window.__errs.map(function (r) {
        return '#' + r.n + ' ' + r.kind + ' @' + r.page + '\n  ' + r.msg;
      }).join('\n');
    } catch (e2) {}
  }

  window.addEventListener('error', function (ev) {
    var t = ev && ev.target;
    if (t && t !== window && (t.tagName === 'IMG' || t.tagName === 'SCRIPT' || t.tagName === 'LINK')) {
      push('resource', (t.tagName || '?') + ' failed: ' + (t.src || t.href || ''));
      return;
    }
    push('error', (ev && ev.message) || 'unknown', {
      src: ev && ev.filename, line: ev && ev.lineno, col: ev && ev.colno,
      stack: ev && ev.error && ev.error.stack
    });
  }, true);

  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason;
    push('promise', (r && (r.message || r)) || 'unhandled rejection', { stack: r && r.stack });
  });

  /* خطّاف للاختبار من برّه */
  window.__errTest = function (m) { push('test', m || 'test error'); };

  if (/dev=1/.test(location.search)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
    else paint();
  }
})();
