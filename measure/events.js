/* تعريف أحداث القياس — أقل بيانات ممكنة. مفيش أي معرّف: لا جهاز ولا طفل ولا جلسة ثابتة. */
(function (root) {
  var DAY = function (d) { return d.toISOString().slice(0, 10); }; // UTC يوم فقط

  /* «فتحة» = تحميل واحد للتطبيق. مش بنعدّ التنقل بين الشاشات.
     التكرار: كل تحميل = فتحة واحدة، حتى لو نفس الجهاز فتح ١٠ مرات.
     ريفريش = تحميل جديد = فتحة جديدة (مفيش طريقة نميّز بيها من غير معرّف، وده مقصود). */
  function isOpenEvent(kind) { return kind === 'open'; }

  /* «درس اتخلص» = الطفل وصل آخر خطوة في الدرس (زر «خلصت» أو آخر خطوة + تسجيل النجاح).
     مفتاح التكرار: (نوع + معرّف الدرس) مرة واحدة في الجلسة الواحدة، في الذاكرة بس. */
  /* «لعبة اتخلصت» = شاشة الفوز/الخسارة النهائية ظهرت (مش أول جولة). نفس قاعدة التكرار. */
  function allowed(kind) { return kind === 'open' || kind === 'lesson' || kind === 'game'; }

  function Tracker(opts) {
    opts = opts || {};
    var send = opts.send || function () { return Promise.resolve(false); };
    var online = opts.online || function () { return true; };
    var seen = Object.create(null); // في الذاكرة بس، بيروح مع إعادة التحميل
    var stats = { sent: 0, droppedOffline: 0, deduped: 0, rejected: 0 };

    function fire(kind, id) {
      if (!allowed(kind)) { stats.rejected++; return false; }
      if (kind !== 'open') {
        var k = kind + ':' + (id || '');
        if (seen[k]) { stats.deduped++; return false; }
        seen[k] = 1;
      }
      if (!online()) { stats.droppedOffline++; return false; } // أوفلاين: بنسقط الحدث، مش بنخزنه
      send({ e: kind, d: DAY(new Date()) });
      stats.sent++;
      return true;
    }
    return { fire: fire, stats: function () { return JSON.parse(JSON.stringify(stats)); }, reset: function () { seen = Object.create(null); } };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { Tracker: Tracker, allowed: allowed, DAY: DAY };
  else root.Measure = { Tracker: Tracker, allowed: allowed };
})(typeof window !== 'undefined' ? window : this);
