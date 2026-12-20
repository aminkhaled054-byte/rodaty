/* عالم حمزة — احتفال موحّد لكل الألعاب والاختبارات
   نجوم SVG بتطير، الشخصية بتظهر، العدّاد بينبض، وصوت «شاطر يا حمزة».
   زرار أصفر واحد بس في الكارت: «كمّل». أي زرار تاني أبيض بحدود.
   و«التالي» بيتشال من الشاشة طول ما الكارت ظاهر. */
var Celebrate = (function () {
  function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function kidName() {
    try {
      var st = (window.App && App.state) || {};
      var n = String(st.name || st.kidName || (st.kid && st.kid.name) || '').trim();
      return n || 'بطل';
    } catch (e) { return 'بطل'; }
  }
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
      b.disabled = false;
      delete b.dataset.celebOff; delete b.dataset.celebDisp;
    });
  }

  /* صوت «شاطر يا حمزة» — الكليب بالاسم من Praise، وإلا مفيش صوت */
  function voice() {
    try { if (window.Praise && Praise.show) { var p = Praise.show(); if (p && p.catch) p.catch(function () {}); return; } } catch (e) {}
    try { if (window.Voice) Voice.play('praise-1-hamza', {}); } catch (e2) {}
  }

  /* كارت الفوز */
  function win(o) {
    o = o || {};
    var host = o.host;
    if (!host) return null;
    if (host.__celebDone) return host.__celebDone;
    host.__celebDone = true;
    /* الكارت بيتعلّق على أوسع حاوية متاحة (كارت الخطوة) — مضيف اللعبة ممكن يكون ضيّق
       أو inline بعد ما اللعبة بتتمسح، فالكارت كان بيطلع نحيف (~٩٢px) */
    var surf = host;
    try {
      var sc = host.closest ? host.closest('.step-card') : null;
      if (sc && sc.getBoundingClientRect().width >= 240) surf = sc;
      else if (host.getBoundingClientRect().width < 240) {
        var pa = host.parentElement;
        while (pa && pa.getBoundingClientRect().width < 240 && pa !== document.body) pa = pa.parentElement;
        if (pa) surf = pa;
      }
    } catch (eSurf) {}
    host = surf;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    /* المضيف ممكن يكون اتفرّغ (width=0) بعد ما اللعبة اتمسحت — الكارت لازم ياخد عرض الشاشة */
    try { if (host.clientWidth < 240) host.style.width = '100%'; if (!host.clientHeight || host.clientHeight < 260) host.style.minHeight = '320px'; } catch (eW) {}
    hideNext();

    var card = document.createElement('div');
    card.className = 'celeb-card';

    var slot = document.createElement('div');
    slot.className = 'celeb-mascot';
    try {
      if (window.Mascot && Mascot.big) slot.appendChild(Mascot.big(o.mascot || 104));
    } catch (eM) {}
    card.appendChild(slot);

    var t = document.createElement('div');
    t.className = 'celeb-title';
    t.textContent = o.title || ('شاطر يا ' + kidName() + '!');
    card.appendChild(t);

    if (o.sub) {
      var s = document.createElement('div');
      s.className = 'celeb-sub';
      s.textContent = o.sub;
      card.appendChild(s);
    }

    var acts = document.createElement('div');
    acts.className = 'celeb-acts';
    if (typeof o.again === 'function') {
      var ag = document.createElement('button');
      ag.type = 'button';
      ag.className = 'btn celeb-again';
      ag.textContent = o.againLabel || 'العب تاني';
      ag.onclick = function (e) {
        e.preventDefault();
        try { host.__celebDone = null; } catch (e1) {}
        showNext();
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
      showNext();
      if (typeof o.onNext === 'function') o.onNext();
    };
    acts.appendChild(go);
    card.appendChild(acts);

    host.appendChild(card);
    burst(host);
    try { if (window.App && App.addStars) App.addStars(o.stars == null ? 1 : o.stars); } catch (eS) {}
    pulse();
    if (o.sound !== false) setTimeout(voice, 180);
    return card;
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

  return { win: win, miss: miss, burst: burst, pulse: pulse, showNext: showNext, starSVG: starSVG };
})();
window.Celebrate = Celebrate;
