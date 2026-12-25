/* عالم حمزة — احتفال موحّد لكل الألعاب والاختبارات
   نجوم SVG بتطير، الشخصية بتظهر، العدّاد بينبض، وصوت «شاطر يا حمزة».
   زرار أصفر واحد بس في الكارت: «كمّل». أي زرار تاني أبيض بحدود.
   و«التالي» بيتشال من الشاشة طول ما الكارت ظاهر. */
/* اسم الطفل من مصدره: App.state → بروفايل الطفل → المخزّن على الجهاز.
   قبل كده كل شاشة كانت بتقرا مصدر واحد وترجع «بطل» لو فاضي. */
window.KidName = function () {
  try {
    var st = (window.App && App.state) || {};
    var n = String(st.name || st.kidName || (st.kid && st.kid.name) || '').trim();
    if (n) return n;
    try { var pr = (window.KidProfile && KidProfile.get && KidProfile.get()) || {}; if (pr && pr.name) return String(pr.name).trim(); } catch (e1) {}
    try { var ls = localStorage.getItem('hamza.student.name'); if (ls && String(ls).trim()) return String(ls).trim(); } catch (e2) {}
  } catch (e) {}
  return 'بطل';
  /* ملاحظة: بروفايل الزائر اسمه «ضيف» في App.state — والطفل مش ضيف،
     فبنستبدله بـ«بطل» عند القراءة (شوف kidName أدناه). */
};
window.KidName = (function (orig) {
  return function () {
    var n = '';
    try { n = String(orig() || '').trim(); } catch (e0) { n = ''; }
    if (!n || n === 'ضيف') return 'بطل';   /* الزائر مش ضيف عند الطفل */
    return n;
  };
})(window.KidName);
var Celebrate = (function () {
  function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function kidName() { return window.KidName(); }
  function starSVG(s) {
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' +
      '<path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" ' +
      'fill="#FFC53D" stroke="#E0A200" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  }

  /* ٨–١٢ نجمة بتطير من نص الكارت وتختفي في ٦٠٠–٩٠٠ms */
  function burst(host, n) {
    if (!host) return;
    n = Math.max(8, Math.min(12, n || (8 + Math.round(Math.random() * 4))));
    var layer = document.createElement('div');
    layer.className = 'celeb-stars';
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      s.className = 'celeb-star';
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.6;
      var dist = 78 + Math.random() * 78;
      s.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      s.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 34) + 'px');
      s.style.setProperty('--dl', Math.round(Math.random() * 130) + 'ms');
      s.style.setProperty('--rot', Math.round(Math.random() * 420 - 210) + 'deg');
      s.innerHTML = starSVG(15 + Math.round(Math.random() * 9));
      layer.appendChild(s);
    }
    host.appendChild(layer);
    setTimeout(function () { try { layer.remove(); } catch (e) {} }, 1050);
  }

  /* العدّاد فوق بينبض */
  function pulse() {
    var pill = document.getElementById('star-counter');
    var num = document.getElementById('star-count');
    if (!num) return;
    [pill, num].forEach(function (e) {
      if (!e) return;
      e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump');
    });
  }

  function hideNext() {
    var out = [];
    [].slice.call(document.querySelectorAll('.steps-next')).forEach(function (b) {
      if (b.dataset.celebOff) return;
      b.dataset.celebOff = '1';
      b.dataset.celebDisp = b.style.display || '';
      b.style.display = 'none';
      b.disabled = true;
      out.push(b);
    });
    return out;
  }
  function showNext() {
    [].slice.call(document.querySelectorAll('.steps-next[data-celeb-off]')).forEach(function (b) {
      b.style.display = b.dataset.celebDisp || '';
      delete b.dataset.celebOff; delete b.dataset.celebDisp;
    });
    /* v1045: ما نفتحش «التالي» بالقوة — البوّابة بتتسأل من جديد.
       كان الاحتفال بيرجّع الزرار مفتوح بعد «ابدأ من جديد» فالكارت بيبان محلول. */
    var w = document.querySelector('.steps');
    if (w && w.__refresh) { try { w.__refresh(); return; } catch (eRf) {} }
    [].slice.call(document.querySelectorAll('.steps-next')).forEach(function (b) { b.disabled = false; });
  }

  /* صوت «شاطر يا حمزة» — الكليب بالاسم من Praise، وإلا مفيش صوت */
  function voice() {
    try { if (window.Praise && Praise.show) { var p = Praise.show(); if (p && p.catch) p.catch(function () {}); return; } } catch (e) {}
    try { if (window.Voice) Voice.play('praise-1-hamza', {}); } catch (e2) {}
  }

  /* كارت الفوز: أوفرلاي ثابت في body — عرضه مش مربوط بأي حاوية في الصفحة */
  function win(o) {
    o = o || {};
    var host = o.host;
    if (!host) return null;
    if (host.__celebDone && host.__celebDone.isConnected) return host.__celebDone;
    /* حارس مزدوج: أوفرلاي واحد بس على الشاشة. قبل كده كان نداء تاني بيعمل أوفرلاي
       جديد فوق القديم — فكان «كمّل» يقفل واحد ويظهر اللي تحته (شكله إن الشاشة رجعت). */
    try {
      var _live = document.querySelector('.cel-overlay');
      if (_live) { host.__celebDone = _live; return _live; }
    } catch (eLive) {}
    /* الحارس القديم كان بيحفظ true ويتشيّك .isConnected ⇒ عمره ما منع نداء تاني.
       بقى بيحفظ العنصر نفسه، فالحارس بيشتغل فعلًا. */
    hideNext();

    var overlay = document.createElement('div');
    overlay.className = 'cel-overlay';
    var card = document.createElement('div');
    card.className = 'cel-card';
    overlay.appendChild(card);

    var slot = document.createElement('div');
    slot.className = 'celeb-mascot';
    try { if (window.Mascot && Mascot.big) slot.appendChild(Mascot.big(o.mascot || 104)); } catch (eM) {}
    card.appendChild(slot);

    var t = document.createElement('div');
    t.className = 'celeb-title';
    t.textContent = o.title || ('شاطر يا ' + kidName() + '!');
    card.appendChild(t);

    if (o.sub) {
      var s2 = document.createElement('div');
      s2.className = 'celeb-sub';
      s2.textContent = o.sub;
      card.appendChild(s2);
    }

    var acts = document.createElement('div');
    acts.className = 'celeb-acts';
    function closeOverlay() {
      try { overlay.remove(); } catch (e) {}
      try { host.__celebDone = null; } catch (e2) {}
      showNext();
    }
    if (typeof o.again === 'function') {
      var ag = document.createElement('button');
      ag.type = 'button';
      ag.className = 'btn celeb-again';
      ag.textContent = o.againLabel || 'العب تاني';
      ag.onclick = function (e) {
        e.preventDefault();
        closeOverlay();
        try { o.again(); } catch (e2) {}
      };
      acts.appendChild(ag);
    }
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn sun wide celeb-go';
    go.textContent = o.nextLabel || 'كمّل ←';
    go.onclick = function (e) {
      e.preventDefault();
      closeOverlay();
      if (typeof o.onNext === 'function') o.onNext();
    };
    acts.appendChild(go);
    card.appendChild(acts);

    document.body.appendChild(overlay);
    try { host.__celebDone = overlay; } catch (eG) {}
    burst(card);
    /* الاحتفال بيحتفل بس — مفيش نجوم هنا. النجمة الوحيدة للدرس مصدرها
       awardDone عند نهاية الدرس (قرار المالك: نجمة واحدة لكل درس، مهما كان
       فيه كام لعبة). */
    pulse();
    if (o.sound !== false) setTimeout(voice, 180);
    return overlay;
  }

  /* غلط: اهتزاز خفيف للكارت + «جرّب تاني» — من غير نجمة */
  function miss(target, msg) {
    if (target) {
      target.classList.remove('celeb-shake');
      void target.offsetWidth;
      target.classList.add('celeb-shake');
      setTimeout(function () { try { target.classList.remove('celeb-shake'); } catch (e) {} }, 520);
    }
    try { if (window.Mascot && Mascot.react) Mascot.react('wrong', msg || 'جرّب تاني'); } catch (e2) {}
    try { if (window.Sound && Sound.sfx && Sound.sfx.softWrong) Sound.sfx.softWrong(); } catch (e3) {}
  }

  /* نجمة بتطير من مكان الإجابة لحد عدّاد النجوم فوق، وبعدها العدّاد ينبض */
  function flyStar(fromEl) {
    try {
      var to = document.getElementById('star-counter') || document.getElementById('star-count');
      if (!fromEl || !to) { pulse(); return; }
      var a = fromEl.getBoundingClientRect(), z = to.getBoundingClientRect();
      var s = document.createElement('div');
      s.className = 'cel-fly';
      s.innerHTML = starSVG(26);
      s.style.left = (a.left + a.width / 2 - 13) + 'px';
      s.style.top = (a.top + a.height / 2 - 13) + 'px';
      s.style.setProperty('--fx', Math.round(z.left + z.width / 2 - (a.left + a.width / 2)) + 'px');
      s.style.setProperty('--fy', Math.round(z.top + z.height / 2 - (a.top + a.height / 2)) + 'px');
      document.body.appendChild(s);
      setTimeout(function () { try { s.remove(); } catch (e) {} pulse(); }, 620);
    } catch (e) { pulse(); }
  }
  return { win: win, miss: miss, burst: burst, pulse: pulse, flyStar: flyStar, showNext: showNext, starSVG: starSVG };
})();
window.Celebrate = Celebrate;
