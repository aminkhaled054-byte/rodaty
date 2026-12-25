/* عالم حمزة — تشجيع باسم الطفل
   النص دايمًا فيه اسم الطفل من البروفايل. الصوت: كليب باسم الطفل لو موجود،
   وإلا الكليب العام، وإلا مفيش صوت (والنص بيفضل ظاهر بالاسم). */
/* كل مستوى ليه طريقته في التشجيع — نفس الفكرة بكلام مناسب لسنه */
/* النص على الشاشة = نص الكليب بالحرف، بترتيب praise-generic-1..8.
   قبل كده الشاشة كانت بتقول «عاش يا تسنيم» والكليب بيقول «شاطر يا تسنيم» — الطفل
   بيقرا حاجة ويسمع حاجة تانية. الترتيب هنا مطابق لـ`assets/sounds/praise-manifest.json`. */
const PRAISE_BY_LEVEL = {
  pre: ['شاطر يا {name}!', 'برافو يا {name}!', 'جامد يا {name}!', 'إيه الحلاوة دي يا {name}!',
        'تسلم إيدك يا {name}!', 'عاش يا {name}!', 'أنت بطل يا {name}!', 'كده يا {name}، كمّل!'],
  kg1: ['شاطر يا {name}!', 'برافو يا {name}!', 'جامد يا {name}!', 'إيه الحلاوة دي يا {name}!',
        'تسلم إيدك يا {name}!', 'عاش يا {name}!', 'أنت بطل يا {name}!', 'كده يا {name}، كمّل!'],
  kg2: ['شاطر يا {name}!', 'برافو يا {name}!', 'جامد يا {name}!', 'إيه الحلاوة دي يا {name}!',
        'تسلم إيدك يا {name}!', 'عاش يا {name}!', 'أنت بطل يا {name}!', 'كده يا {name}، كمّل!']
};
function praiseSet() {
  try {
    var st = (window.App && App.state) || {};
    var lv = String(st.curLevel || st.level || '').toLowerCase();
    if (/kg2/.test(lv)) return PRAISE_BY_LEVEL.kg2;
    if (/kg1/.test(lv)) return PRAISE_BY_LEVEL.kg1;
    if (/pre|تمهيد/.test(lv)) return PRAISE_BY_LEVEL.pre;
  } catch (e) {}
  return PRAISE_BY_LEVEL.pre;
}
const PRAISE_PHRASES = [
  'شاطر يا {name}!',
  'برافو يا {name}!',
  'جامد يا {name}!',
  'إيه الحلاوة دي يا {name}!',
  'تسلم إيدك يا {name}!',
  'عاش يا {name}!',
  'أنت بطل يا {name}!',
  'كده يا {name}، كمّل!'
];

const Praise = (function () {
  var NAMES = { 'يوسف': 'youssef', 'حمزة': 'hamza', 'تسنيم': 'tasneem', 'سجدة': 'sagda' };
  var last = -1;
  var host = null;

  /* v1011: «بطل» اسم احتياطي مش اسم طفل. الجملة ٧ («أنت بطل يا {name}») بتطلع
     «أنت بطل يا بطل» لكل ضيف. الحل: كليب مسجّل «أنت بطل!» (praise-generic-7b)
     بيتستخدم لما مفيش اسم حقيقي — والنص بيتغيّر معاه في نفس اللحظة عشان
     النص والصوت ما يفترقوش أبدًا. لو الكليب لسه مش موجود، كل حاجة زي ما هي. */
  function hasRealName() {
    try {
      if (window.KidName) { var k = String(window.KidName() || '').trim(); if (k && k !== 'ضيف' && k !== 'بطل') return true; }
      var st = (window.App && App.state) || {};
      var n = String(st.name || '').trim();
      return !!(n && n !== 'ضيف' && n !== 'بطل');
    } catch (e) { return false; }
  }
  function hasClip(key) {
    try { if (window.Voice && Voice.has) return !!Voice.has(key); } catch (e) {}
    return false;
  }
  function genericKey(i, anon) {
    if (anon && i === 6 && hasClip('praise-generic-7b')) return 'praise-generic-7b';
    return 'praise-generic-' + (i + 1);
  }

  function childName() {
    try {
      /* بروفايل الزائر اسمه «ضيف» — والطفل مش ضيف، فبنرجّع «بطل» */
      if (window.KidName) { var k = String(window.KidName() || '').trim(); if (k && k !== 'ضيف') return k; }
      var st = (window.App && App.state) || {};
      var n = String(st.name || '').trim();
      return (n && n !== 'ضيف') ? n : 'بطل';
    } catch (e) { return 'بطل'; }
  }

  function pick() {
    var set = praiseSet();
    var i = Math.floor(Math.random() * set.length);
    if (i === last) { i = (i + 1) % set.length; }
    last = i;
    return i;
  }

  function clipKey(i, name) {
    var slug = NAMES[name];
    return slug ? ('praise-' + (i + 1) + '-' + slug) : null;
  }

  function toast(text) {
    /* المدح دايمًا في body: fixed بالنسبة للشاشة، مش جوّه عنصر فيه transform */
    if (!host) {
      host = document.createElement('div');
      host.className = 'praise-toast';
      document.body.appendChild(host);
    }
    host.textContent = text;
    host.classList.remove('is-on');
    void host.offsetWidth;
    host.classList.add('is-on');
    clearTimeout(host._t);
    host._t = setTimeout(function () { host.classList.remove('is-on'); }, 1800);
  }

  /* كاش الكليبات: new Audio وقت الحاجة كان بيأخّر المدح ١.٧-٢.٤ث */
  var clipCache = {};
  var _praiseToken = 0;
  if (window.AudioBus && AudioBus.onStop) {
    AudioBus.onStop(function () { _praiseToken++; });
  }
  function clipEl(key) {
    var url = 'assets/sounds/' + key + '.mp3?v=' + (window.ASSET_V || '1');
    if (!clipCache[url]) {
      try { var a = new Audio(url); a.preload = 'auto'; try { a.load(); } catch (eL) {} clipCache[url] = a; } catch (e) { return new Audio(url); }
    }
    return clipCache[url];
  }

  /* بنشغّل الكليب بنفسنا ونستنى «ended» بتاع <audio> — مش تقدير بمؤقت.
     بيرجع مدة التشغيل الحقيقية بالمللي ثانية، أو 'aborted' لو اتقطع بصوت جديد، أو -1 لو الملف فشل. */
  function playClip(key, myToken) {
    return new Promise(function (res) {
      if (!key) return res(-1);
      if (myToken !== _praiseToken) return res('aborted');
      var a = clipEl(key);          /* عنصر محمّل مسبقًا — يبدأ فورًا */
      try { a.currentTime = 0; } catch (eCT) {}
      var settled = false;
      var t0 = 0, guardT = null;
      function cleanup() {
        if (guardT) { clearTimeout(guardT); guardT = null; }
        a.removeEventListener('ended', onEnd);
        a.removeEventListener('error', onErr);
      }
      function fin(val) { if (!settled) { settled = true; cleanup(); res(val); } }
      function onEnd() { fin(t0 ? Math.round(performance.now() - t0) : 0); }
      function onErr() { fin(myToken !== _praiseToken ? 'aborted' : -1); }
      a.addEventListener('ended', onEnd);
      a.addEventListener('error', onErr);
      t0 = performance.now();
      var pr = a.play();
      if (pr && pr.catch) {
        pr.catch(function (err) {
          var aborted = (myToken !== _praiseToken) || (err && err.name === 'AbortError');
          fin(aborted ? 'aborted' : -1);
        });
      }
      guardT = setTimeout(function () { fin(myToken !== _praiseToken ? 'aborted' : -1); }, 6000);   /* أمان: ملف معلّق */
    });
  }
  /* الفرصة اللي الطفل بياخدها: الصوت لحد آخره (بحد أدنى ١٥٠٠ms) + ٣٠٠ms، ولمسة تعدّي */
  function waitForPraise(key, text, i, myToken) {
    return playClip(key, myToken).then(function (ms) {
      if (ms === 'aborted' || myToken !== _praiseToken) return;
      if (ms < 0) {
        /* لو الكليب الخاص بالاسم مش موجود (ومش مقاطعة)، نجرّب الكليب العام المسجّل. */
        if (window.Voice && myToken === _praiseToken) { try { Voice.play(genericKey(i, !hasRealName())); } catch (e) {} }
        ms = 0;
      }
      var wait = Math.max(ms || 0, 1500) + 300;
      return new Promise(function (res) {
        var t = setTimeout(res, wait);
        var skip = function () { clearTimeout(t); document.removeEventListener('pointerdown', skip, true); res(); };
        document.addEventListener('pointerdown', skip, true);
        setTimeout(function () { document.removeEventListener('pointerdown', skip, true); }, wait + 50);
      });
    });
  }

  /* مدح واحد بس في اللحظة: أكتر من مصدر (Celebrate.win + خطوة الكتابة)
     كانوا بيشغّلوا كليبين ورا بعض = تداخل و«برافو» مقطوع. */
  var _lastAt = 0, _lastP = null;
  /* تحميل مسبق لكليب المدح عشان يبدأ فورًا مش بعد ١.٧-٢.٤ث */
  function warmPraise() {
    try {
      var nm = childName();
      for (var i = 0; i < 4; i++) {
        var k = clipKey(i, nm);
        if (k) clipEl(k);
        clipEl('praise-generic-' + (i + 1));
      }
    } catch (e) {}
  }
  function show() {
    var now = Date.now();
    if (_lastP && (now - _lastAt) < 1500) return _lastP;
    _lastAt = now;
    var name = childName();
    var i = pick();
    var anon = !hasRealName();
    var text = praiseSet()[i].replace('{name}', name || 'بَطَل');
    if (anon && i === 6 && hasClip('praise-generic-7b')) text = 'أنت بطل!';
    /* الصوت: كليب بالاسم لو موجود، وإلا صوت الجهاز العربي، وإلا الكليب العام */
    var key = clipKey(i, name);
    /* قرار المالك ٢٢/١٢: سطر مدح محجوز **جوّه الكارت** في كل الشاشات،
       والشخصية بتظهر جواه. قبل كده كانت LevelKid بتتشال جوّه الدرس خالص
       (عشان شخصية كارت الرسم) فالطفل مكانش بيشوف المدح إلا صوت.
       الشاشات اللي فيها مدح مكتوب (اختبار/لعبة/بطاقة) LevelKid نفسها بتستثنيها. */
    try {
      if (window.LevelKid) LevelKid.show({ n: i + 1, text: text });
    } catch (e) {}
    /* الكليب بيتشغّل من هنا، والانتقال بيستنى نهايته الحقيقية */
    var myTok = ++_praiseToken;
    _lastP = waitForPraise(key, text, i, myTok);
    return _lastP;
  }

  /* after(cb): يشغّل المدح وينفّذ cb بعد ما الصوت يخلص فعليًا.
     أي انتقال مربوط بمدح لازم يعدّي من هنا — setTimeout تقديري بيقطع الجملة. */
  function after(cb, fallbackMs) {
    var done = false;
    function fin() { if (done) return; done = true; try { if (cb) cb(); } catch (e) {} }
    var p = null;
    try { p = show(); } catch (e) { p = null; }
    if (p && p.then) {
      p.then(fin, fin);
      setTimeout(fin, fallbackMs || 7000);   /* أمان: ملف معلّق مايوقفش الدرس */
    } else {
      setTimeout(fin, fallbackMs || 1500);
    }
    return p;
  }

  return { show: show, after: after, warm: warmPraise, phrases: PRAISE_PHRASES, NAMES: NAMES };
})();
window.Praise = Praise;
