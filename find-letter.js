/* عالم حمزة — لعبة «دوّر على الحرف» (خطوة «شوف الحرف في الكلمات») — v846
   الكلمة بتترسم **نص واحد متصل** (تشكيل عربي سليم)، والدوس بيتم على طبقة
   مناطق لمس شفافة فوق الحرف الهدف، بتتقاس بـRange على النص نفسه.
   قرارات المالك ٢٢/١٢: المدى يشمل الحرف + تشكيله · المستطيلات بترتيبها البصري
   وRTL · الحرف اللي بيتقسم سطرين بياخد أكتر من مستطيل · منطقة الدوس على جسم
   الحرف مش على الحركة · لو الـRange فشل الكارت كله دوسة واحدة (لعبة ناقصة
   أحسن من مكسورة) · مفيش كارت من غير صورة. */
(function () {
  var DIA = /[\u064B-\u0652\u0670\u0653-\u0655]/;
  function bare(s) {
    return String(s || '').replace(/[\u064B-\u0652\u0670\u0653-\u0655]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A');
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function pic(word) {
    var M = window.WORD_PIC || {};
    if (M[word]) return M[word];
    var b = bare(word);
    for (var k in M) { if (Object.prototype.hasOwnProperty.call(M, k) && bare(k) === b) return M[k]; }
    return '';
  }
  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA'; u.rate = 0.92;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  }
  function praise() {
    try { if (window.LevelKid) LevelKid.show({ n: 1, text: 'برافو! لقيت الحرف' }); } catch (e) {}
    try { if (window.Voice && Voice.play) Voice.play('praise-generic-1', {}); } catch (e2) {}
  }

  /* مدى الحرف: من الحرف الأساسي لآخر تشكيل عليه */
  function targetRanges(textNode, want) {
    var s = textNode.nodeValue || '', out = [];
    for (var i = 0; i < s.length; i++) {
      if (DIA.test(s.charAt(i))) continue;
      if (bare(s.charAt(i)) !== want) continue;
      var j = i + 1;
      while (j < s.length && DIA.test(s.charAt(j))) j++;
      try {
        var r = document.createRange();
        r.setStart(textNode, i); r.setEnd(textNode, j);
        out.push(r);
      } catch (e) {}
    }
    return out;
  }

  function mount(host, opts) {
    if (!host) return null;
    opts = opts || {};
    var letter = String(opts.letter || '');
    var want = bare(letter);
    var words = (opts.words || []).filter(function (w) {
      return w && bare(w).indexOf(want) >= 0 && !!pic(w);
    }).slice(0, 3);
    if (!words.length) return null;

    var wrap = el('div', 'fl-game');
    var bar = el('div', 'fl-bar');
    var stars = el('div', 'fl-stars');
    bar.appendChild(el('div', 'fl-title', 'دوّر على حرف ' + letter));
    bar.appendChild(stars);
    wrap.appendChild(bar);
    var say = el('div', 'fl-say', 'دوس على حرف ' + letter + ' جوّه الكلمة');
    wrap.appendChild(say);
    try { say.style.display = 'none'; } catch (eSay) {}
    var cardsBox = el('div', 'fl-cards');

    var left = words.length, doneCount = 0;

    words.forEach(function (word) {
      var card = el('div', 'fl-card');
      var p = pic(word);
      var picEl = el('div', 'fl-pic');
      if (p && /^\s*</.test(p)) { try { picEl.innerHTML = p; } catch (e) {} }
      else picEl.textContent = p || '';
      card.appendChild(picEl);

      var wBox = el('div', 'fl-word');
      var txt = document.createTextNode(word);
      wBox.appendChild(txt);
      card.appendChild(wBox);
      cardsBox.appendChild(card);

      var solved = false;
      function solve(ev) {
        try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e0) {}
        if (solved) return;
        solved = true;
        doneCount++;
        card.classList.add('is-solved');
        var ok = el('span', 'fl-okmark', '✓');
        card.appendChild(ok);
        /* تلوين الحرف نفسه من غير ما نفكّ الكلمة: نسخة من الكلمة بنفس الخط،
           مقصوصة على مستطيل الحرف (clip-path) — التشكيل بيفضل متصل. */
        try {
          var cb = card.getBoundingClientRect(), wb = wBox.getBoundingClientRect();
          rects.forEach(function (rc) {
            var c = el('span', 'fl-word fl-word-ok', word);
            c.style.left = Math.round(wb.left - cb.left) + 'px';
            c.style.top = Math.round(wb.top - cb.top) + 'px';
            c.style.width = Math.round(wb.width) + 'px';
            c.style.height = Math.round(wb.height) + 'px';
            c.style.clipPath = 'inset(' + Math.round(rc.top - wb.top) + 'px ' +
              Math.round(wb.right - rc.right) + 'px ' + Math.round(wb.bottom - rc.bottom) + 'px ' +
              Math.round(rc.left - wb.left) + 'px)';
            card.appendChild(c);
          });
        } catch (eCol) {}
        stars.appendChild(el('span', 'fl-star', '⭐'));
        left--;
        say.textContent = 'برافو! ده حرف ' + letter;
        praise();
        if (left <= 0) {
          var fin = document.querySelector('.steps-next');
          if (fin) { fin.disabled = false; fin.classList.add('is-ready'); }
          try { if (opts.onDone) opts.onDone(); } catch (e3) {}
        }
      }

      /* طبقة اللمس: مستطيل شفاف لكل جزء من الحرف (سطر واحد أو أكتر) */
      var layer = el('div', 'fl-hits');
      card.appendChild(layer);
      /* الكارت بيتركّب وهو مخفي (مقاسات صفر) — بنقيس أول ما يبان فعلًا */
      function measureRects() {
        var out = [];
        targetRanges(txt, want).forEach(function (r) {
          try { Array.prototype.forEach.call(r.getClientRects(), function (rc) { if (rc.width > 2 && rc.height > 2) out.push(rc); }); } catch (e) {}
        });
        return out;
      }
      var rects = measureRects();

      if (!rects.length) {
        /* بديل مؤقت: الكارت كله دوسة واحدة لحد ما نقدر نقيس الحرف.
           لو القياس نجح بعدين، طبقة اللمس بتتفعّل والكارت بيرجع عادي. */
        card.classList.add('is-whole');
        card.onclick = function (ev) {
          if (layer.querySelector('.fl-hit')) return;   /* بقى فيه مناطق حرف */
          solve(ev);
        };
        card.setAttribute('role', 'button');
      }

      var place = function () {
        if (!rects.length) rects = measureRects();
        if (!rects.length) return;
        layer.innerHTML = '';
        var cb = card.getBoundingClientRect();
        rects.forEach(function (rc) {
          var b = el('button', 'fl-hit');
          try { b.setAttribute('data-letter', letter); b.setAttribute('data-word', word); } catch (eDL) {}
          b.type = 'button';
          var w = Math.max(48, rc.width), h = Math.max(48, rc.height);
          b.style.left = Math.round(rc.left - cb.left - (w - rc.width) / 2) + 'px';
          b.style.top = Math.round(rc.top - cb.top - (h - rc.height) / 2) + 'px';
          b.style.width = Math.round(w) + 'px';
          b.style.height = Math.round(h) + 'px';
          b.onclick = solve;
          layer.appendChild(b);
          /* خط خفيف تحت الحرف قبل الدوس — إشارة بصرية مش تلوين */
          var u = el('span', 'fl-underline');
          u.style.left = Math.round(rc.left - cb.left) + 'px';
          u.style.top = Math.round(rc.bottom - cb.top - 3) + 'px';
          u.style.width = Math.round(rc.width) + 'px';
          layer.appendChild(u);
        });
        if (layer.querySelector('.fl-hit')) { card.classList.remove('is-whole'); card.onclick = null; }
        try { window.__flhits = layer.querySelectorAll('.fl-hit').length; } catch (e) {}
      };
      place();
      try { window.addEventListener('resize', place); } catch (e) {}
      /* لحد ما الكارت يبان: نحاول تاني كل ٤٠٠ms (٢٠ محاولة) */
      (function retry(n) {
        if (rects.length && layer.querySelector('.fl-hit')) return;
        if (n <= 0) return;
        setTimeout(function () { place(); retry(n - 1); }, 400);
      })(20);

      /* غير الحرف الهدف: دوسة غلط */
      card.addEventListener('click', function (ev) {
        if (solved) return;
        if (ev.target && ev.target.classList && ev.target.classList.contains('fl-hit')) return;
        card.classList.remove('is-shake');
        void card.offsetWidth;
        card.classList.add('is-shake');
        say.textContent = 'ده مش الحرف، دوّر على ' + letter;
        speak('ده مش الحرف، دوّر على ' + letter);
        setTimeout(function () { card.classList.remove('is-shake'); }, 600);
      });
    });

    wrap.appendChild(cardsBox);
    host.appendChild(wrap);
    /* v850: شريط «فاضل: …» يقول عدد الكلمات الباقية ويقل مع كل صح */
    var _syncLock = function () {
      try {
        var lk = document.querySelector('.steps-lock');
        if (!lk) return;
        var done = wrap.querySelectorAll('.fl-card.is-solved').length;
        var left = Math.max(0, cards.length - done);
        var w = left === 0 ? 'خلصت!' : (left === 1 ? 'كلمة واحدة' : (left === 2 ? 'كلمتين' : left + ' كلمات'));
        if (lk.textContent !== 'فاضل: ' + w) lk.textContent = 'فاضل: ' + w;
        var sc = wrap.closest ? wrap.closest('.step-card') : null;
        if (sc && sc.dataset && sc.dataset.todo !== w) sc.dataset.todo = w;
      } catch (eLk) {}
    };
    try { _syncLock(); var _lkT = 0; var _lkI = setInterval(function () { _syncLock(); if (++_lkT > 40) clearInterval(_lkI); }, 400); } catch (eLk2) {}
    try { window.__fl = { words: words.length, letter: letter }; } catch (eF) {}
    return wrap;
  }

  window.FindLetter = { mount: mount };
})();
