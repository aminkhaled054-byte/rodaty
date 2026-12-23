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
  var WORD_IMG = {      /* كلمة (بدون تشكيل) → رسمة مائية من أصولنا */
    'اسد': 'assets/img/words/asad.webp',
    'سال': 'assets/img/words/saal.webp',
    'قرا': 'assets/img/words/qaraa.webp'
  };
  function imgFor(word) {
    var b = bare(word);
    /* v999: الصورة لازم تكون ملف موجود فعلًا — «فار» كان في الخريطة والملف
       مش موجود، فالكارت كان بيطلع مربع متقطّع فاضي والطفل يدوس على فراغ. */
    var okMap = window.WORD_IMG_OK;
    if (okMap && !okMap[b]) return '';
    /* v863: بنك الصور المولَّد (word-bank.js) الأول — أي كلمة لها مفتاح لاتيني
       بترجع مسار صورتها، ولو الملف مش موجود الصورة بتتشال والكارت يفضل نص. */
    try { if (window.WORD_IMG && window.WORD_IMG[b]) return window.WORD_IMG[b]; } catch (eW) {}
    return WORD_IMG[b] || '';
  }
  function speak(text) {
    /* v955: ممنوع نطق الجهاز (TTS) في التطبيق كله — صوت روبوت في تطبيق أطفال أسوأ من السكوت.
       لو الكليب المسجّل مش موجود، اللعبة بتفضل ساكتة. */
    try { if (window.Sfx && Sfx.soft) Sfx.soft(); } catch (e0) {}
    return false;
  }
  function praise() {
    /* v881: شيلنا فقاعة المدح العايمة — سطر الردّ نفسه بيقول «برافو»، والفقاعة
       كانت بتغطّي الكارت التالت في اللحظة اللي الطفل بيفرح فيها. */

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
    /* v861 — قرار المالك: كلمة واحدة بس فيها الحرف المستهدف، والاتنين التانيين
       مفيهمش الحرف خالص (كان التلاتة فيهم الألف فالطفل تايه). */
    /* v863: بنك الكلمات (حرف → إجابة + مشتّتين) لو موجود، وإلا القواعد القديمة */
    var _bankRow = null;
    try {
      (window.WORD_BANK || []).forEach(function (r) { if (r && bare(r.letter) === want) _bankRow = r; });
    } catch (eBk) {}
    /* v1025: كلمة الدرس أولًا — لو موجودة وفيها الحرف وعندها صورة، هي الإجابة
       والمشتّتين من البنك. قبل كده البنك كان بيغلب كلمة الدرس (ذ · آ). */
    var _lw = String(opts.word || '').trim();
    /* v1026: كلمة الدرس هي الإجابة حتى لو ملهاش صورة — بنعرض لها صورة الحرف
       (مفيش بايبلاين لصور الكلمات، فالقرار: صورة الحرف للكارت الصح). */
    var _lwOk = !!(_lw && bare(_lw).indexOf(want) >= 0);
    var _forcedWords = null;   /* v1028: مجموعة الكروت المفروضة (كلمة الدرس أولًا) */
    var _imgOf = function (w) {
      var v = imgFor(w);
      if (!v && _lwOk && bare(w) === bare(_lw) && opts.wordPic) v = String(opts.wordPic);
      return v;
    };
    if (_lwOk && _bankRow && (_bankRow.distractors || []).length >= 2) {
      var _posL = want.charCodeAt(0) % 3;
      var _wL = [_bankRow.distractors[0], _bankRow.distractors[1]];
      _wL.splice(_posL, 0, _lw);
      opts = Object.assign({}, opts, { words: _wL });
      _forcedWords = _wL.slice();
      try { window.__flPick = { answer: _lw, distractors: _bankRow.distractors, pos: _posL, from: 'lesson-word' }; } catch (eLw2) {}
      _bankRow = null;
    }
    if (_bankRow && _bankRow.answer && (_bankRow.distractors || []).length >= 2) {
      var _posB = want.charCodeAt(0) % 3;
      var _ansB = _lwOk ? _lw : _bankRow.answer;
      var _dsB = (_bankRow.distractors || []).filter(function (w) { return bare(w) !== bare(_ansB); });
      var _w3 = [_dsB[0], _dsB[1]];
      _w3.splice(_posB, 0, _ansB);
      opts = Object.assign({}, opts, { words: _w3 });
      try { window.__flPick = { answer: _ansB, distractors: _dsB, pos: _posB, from: _lwOk ? 'lesson-word' : 'bank' }; } catch (eBk2) {}
    }
    /* v1026: كلمة الدرس إجابة حتى لو مفيش صف بنك للحرف (آ · ا) */
    if (_lwOk) {
      var _others = (opts.words || []).filter(function (w) { return bare(w) !== bare(_lw) && !!_imgOf(w) && bare(w).indexOf(want) < 0; });
      /* v1027: لو كلمات الدرس ملهاش صور، المشتّتين من بنك صور الكلمات */
      if (_others.length < 2) {
        try {
          Object.keys(window.WORD_PIC || {}).forEach(function (k) {
            if (_others.length >= 2) return;
            var b = bare(k);
            if (!/^[\u0621-\u064A]/.test(k) || b === bare(_lw) || b.indexOf(want) >= 0) return;
            if (!imgFor(k)) return;
            if (_others.indexOf(k) >= 0) return;
            _others.push(k);
          });
        } catch (eP3) {}
      }
      if (_others.length >= 2) {
        var _posL2 = want.charCodeAt(0) % 3;
        var _wL2 = [_others[0], _others[1]];
        _wL2.splice(_posL2, 0, _lw);
        opts = Object.assign({}, opts, { words: _wL2 });
        _forcedWords = _wL2.slice();
        try { window.__flPick = { answer: _lw, distractors: _others.slice(0, 2), pos: _posL2, from: 'lesson-word' }; } catch (eLw3) {}
      }
    }
    var _given = (opts.words || []).filter(function (w) { return w && !!_imgOf(w); });
    var answer = null;
    for (var _gi = 0; _gi < _given.length; _gi++) {
      if (bare(_given[_gi]).indexOf(want) >= 0) { answer = _given[_gi]; break; }
    }
    /* v995: لو الكلمات اللي جاية من الدرس ملهاش صور، بندوّر في بنك الصور
       (WORD_PIC) على كلمة فيها الحرف — وإلا الخطوة كانت بتفضل من غير لعبة
       و«التالي» مقفول للأبد. ٢٥ حرف من ٣٣ كانوا كده. */
    if (!answer) {
      try {
        var _pk = Object.keys(window.WORD_PIC || {});
        for (var _pi = 0; _pi < _pk.length; _pi++) {
          var _pw = _pk[_pi];
          if (!/^[\u0621-\u064A]/.test(_pw)) continue;
          if (bare(_pw).indexOf(want) < 0) continue;
          if (!pic(_pw)) continue;
          answer = _pw;
          break;
        }
      } catch (eAns2) {}
    }
    if (!answer && !_forcedWords) return null;
    var _pool = [];
    try { Object.keys(window.WORD_PIC || {}).forEach(function (k) { if (/[\u0621-\u064A]/.test(k)) _pool.push(k); }); } catch (eP1) {}
    try {
      var _LWm = window.LETTER_WORDS || {};
      Object.keys(_LWm).forEach(function (k) { var v = _LWm[k]; if (v && v.w) _pool.push(v.w); });
    } catch (eP2) {}
    var _seen = {};
    var _dis = _pool.filter(function (w) {
      var b = bare(w);
      if (!b || _seen[b] || b === bare(answer)) return false;
      if (b.indexOf(want) >= 0) return false;     /* مشتّت فيه الحرف = مرفوض */
      if (!imgFor(w)) return false;   /* v999: لازم صورة ملفها موجود */
      _seen[b] = 1; return true;
    });
    if (_dis.length < 2 && !_forcedWords) return null;
    /* مكان الإجابة يتغيّر بالحرف، بس ثابت لنفس الحرف */
    var _pos = want.charCodeAt(0) % 3;
    var words = _dis.slice(0, 2);
    words.splice(_pos, 0, answer);
    /* v1028: المجموعة المفروضة بتغلب إعادة الحساب — كانت بتضيع (آ) */
    if (_forcedWords) { words = _forcedWords.slice(); answer = _lw; }
    try { window.__flPick = { answer: answer, distractors: words.filter(function (w) { return bare(w) !== bare(answer); }), pos: _pos }; } catch (ePk) {}

    var wrap = el('div', 'fl-game');
    var bar = el('div', 'fl-bar');
    var stars = el('div', 'fl-prog');
    /* v867 — قرار المالك: الطفل في KG1 مايعرفش يقرا، فالسؤال عن الكلمة اللي
       بتبدأ بالحرف، والدوس على الصورة (الكارت كله) مش على حرف مكتوب. */
    var _lname = '';
    try { _lname = (window.letterName && window.letterName(letter)) || ''; } catch (eLN) {}
    /* v996: الكلام لازم يوصف مكان الحرف في الكلمة المختارة فعلًا.
       كان مكتوب «بيبدأ» على طول، والسين إجابتها أَسَد (السين في وسطها) —
       يعني كنا بنقول للطفل معلومة غلط. */
    var _posIn = -1;
    try { _posIn = bare(answer).indexOf(want); } catch (ePI) {}
    var _first = (_posIn === 0);
    var _qTitle = _first ? ('مين بيبدأ بحرف ' + (_lname || letter) + '؟') : ('مين فيه حرف ' + (_lname || letter) + '؟');
    var _qSay = _first ? ('دوس على الصورة اللي كلمتها بتبدأ بحرف ' + (_lname || letter)) : ('دوس على الصورة اللي كلمتها فيها حرف ' + (_lname || letter));
    var _okSay = function (w) { return w + (_first ? ' بتبدأ بحرف ' : ' فيها حرف ') + (_lname || letter) + '. برافو!'; };
    bar.appendChild(el('div', 'fl-title', _qTitle));
    bar.appendChild(stars);
    /* v870: الهدف واحد — مفيش دواير تقدّم خالص (كانت دايرة واحدة غامضة) */
    var dots = [];
    wrap.appendChild(bar);
    /* v875: مكان الردّ محجوز من الأول — كان بيظهر بعد الإجابة فيضغط الكروت
       (١٤٣ ← ١٠٨px) والصورة تغطي الكلمة. دلوقتي النص موجود من البداية والارتفاع ثابت. */
    var say = el('div', 'fl-say', _qSay);
    wrap.appendChild(say);
    var cardsBox = el('div', 'fl-cards');

    /* v861: فيه إجابة واحدة صح بس — العدّاد عليها، مش على عدد الكروت */
    /* v867: ينطق الحرف بعدين التلات كلمات بالترتيب */
    try {
      setTimeout(function () {
        speak((_lname || letter) + '… ' + words.join('… '));
      }, 500);
    } catch (eSpk) {}
    /* v870: «خلّص الدرس» مقفول لحد ما الطفل يدوس الصح */
    var _footBtn = null;
    /* v897: عدّادات تشخيصية — إثبات من الكود إن مفيش loop (مش من السحب) */
    try { window.__lockDiag = window.__lockDiag || { mut: 0, calls: 0, long: 0, t0: Date.now() }; } catch (eDg0) {}
    var _lockFoot = function () {
      try { window.__lockDiag.calls++; } catch (eDg1) {}
      try {
        /* القفل يخصّ خطوة اللعبة بس — مش أي خطوة تانية في الدرس */
        var _g = wrap;
        /* v893: القفل بتاع خطوة اللعبة بس. لو اللعبة مش ظاهرة (خطوة تانية شغّالة)
           الزرار لازم يرجع مفتوح — كان بيفضل مقفول فالطفل بيتحبس في «اكتب». */
        var _on = !!(_g && _g.offsetParent && _g.getBoundingClientRect().height > 20);
        /* v901: لما اللعبة مش ظاهرة منلمسش الزرار خالص — القفل والحالة ملك
           مكوّن الخطوات نفسه. الكتابة اليدوية هنا كانت بتخلي الزرار شكله مفتوح
           والدوسة ميّتة (done[] لسه false) = الطفل بيتحبس. */
        if (!_on) return;
        /* v872: الزرار المقصود هو «خلّص الدرس» الدهبي — «اسمع تاني» يفضل شغال */
        var all = Array.prototype.slice.call(document.querySelectorAll('.steps-foot button, .steps-foot .btn'));
        all.forEach(function (b) {
          var t = (b.textContent || '').trim();
          if (/اسمع/.test(t)) return;   /* «اسمع تاني» يفضل شغال */
          if (/خلّص الدرس|التالي|كمّل/.test(t)) {
            _footBtn = b;
            if (!document.querySelector('.fl-card.is-solved')) { b.disabled = true; b.classList.add('is-locked'); }
          }
        });
      } catch (eFB) {}
    };
    _lockFoot();
    var _footIv = setInterval(_lockFoot, 150);
    /* v888: القفل يتعاد على أي تغيير في الشجرة (الخطوات بتتبني من جديد) */
    /* v896: الأوبزرفر بيكتب في الشجرة اللي بيراقبها ⇒ loop بيقفل الـmain thread.
       بنفصل الأوبزرفر قبل أي كتابة، وبنعمل throttle، وبنمنع إعادة الدخول. */
    try {
      var _moBusy = false, _moTimer = null;
      var _mo = new MutationObserver(function () {
        try { window.__lockDiag.mut++; } catch (eDg2) {}
        if (_moBusy) return;
        _moBusy = true;
        try { _mo.disconnect(); } catch (eD1) {}
        _lockFoot();
        if (_moTimer) clearTimeout(_moTimer);
        _moTimer = setTimeout(function () {
          _moBusy = false;
          try { _mo.observe(document.querySelector('.steps') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class'] }); } catch (eD2) {}
        }, 200);
      });
      _mo.observe(document.querySelector('.steps') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class'] });
      setTimeout(function () { try { _mo.disconnect(); } catch (eD3) {} }, 120000);
      /* أطول مهمة على الـmain thread + طبع كل ثانية */
      try {
        if (window.PerformanceObserver) {
          var _po = new PerformanceObserver(function (l) {
            l.getEntries().forEach(function (e) { if (e.duration > window.__lockDiag.long) window.__lockDiag.long = Math.round(e.duration); });
          });
          try { _po.observe({ entryTypes: ['longtask'] }); } catch (ePo) {}
        }
      } catch (ePo2) {}
      var _dgIv = setInterval(function () {
        try {
          var d = window.__lockDiag; var sec = ((Date.now() - d.t0) / 1000).toFixed(0);
          console.log('[lockdiag] sec=' + sec + ' mut=' + d.mut + ' calls=' + d.calls + ' mutPerSec=' + (d.calls / Math.max(1, +sec)).toFixed(1) + ' longestTask=' + d.long + 'ms');
          if (+sec > 120) clearInterval(_dgIv);
        } catch (eDg3) { clearInterval(_dgIv); }
      }, 1000);
    } catch (eMo) {}
    setTimeout(function () { try { clearInterval(_footIv); _lockFoot(); } catch (eIv) {} }, 20000);
    var left = 1, doneCount = 0;
    var placers = [];

    words.forEach(function (word) {
      var card = el('div', 'fl-card');
      /* v863: صورة الكلمة فوق والكلمة تحتها — بس لما تكون الصورة موجودة فعلًا.
         مفيش إيموجي ومفيش صورة على كارت واحد بس (ده كان بيفضح الإجابة). */
      /* v865: مكان الصورة محجوز بمقاسه النهائي دايمًا. لو الصورة لسه مش موجودة
         يبان مستطيل فاضي — ممنوع إيموجي أو حرف بديل (قرار المالك). */
      var _src = _imgOf(word);
      var picEl = el('div', 'fl-pic' + (_src ? '' : ' fl-pic-empty'));
      if (_src) {
        var im = document.createElement('img');
        im.src = _src; im.alt = '';
        im.onerror = function () { try { im.parentNode && im.parentNode.removeChild(im); picEl.className = 'fl-pic fl-pic-empty'; } catch (e) {} };
        picEl.appendChild(im);
      }
      card.appendChild(picEl);

      var wBox = el('div', 'fl-word');
      var txt = document.createTextNode(word);
      wBox.appendChild(txt);
      card.appendChild(wBox);
      cardsBox.appendChild(card);

      var solved = false;
      function insideLetter(ev) {
        try {
          if (!ev || typeof ev.clientX !== 'number') return true;
          if (ev.clientX === 0 && ev.clientY === 0) return true;
          if (!rects.length) return true;
          for (var i = 0; i < rects.length; i++) {
            var r = rects[i];
            if (ev.clientX >= r.left - 2 && ev.clientX <= r.right + 2 &&
                ev.clientY >= r.top - 2 && ev.clientY <= r.bottom + 2) return true;
          }
          return false;
        } catch (e) { return true; }
      }
      function solve(ev) {
        try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e0) {}
        if (solved) return;
        try { var _rr = measureRects(); if (_rr.length) rects = _rr; } catch (eRR) {}
        if (ev && ev.target && ev.target.classList && ev.target.classList.contains('fl-hit') && !insideLetter(ev)) {
          wrongTap(ev);
          return;
        }
        solved = true;
        doneCount++;
        card.classList.add('is-solved');
        var ok = el('span', 'fl-okmark', '✓');
        card.appendChild(ok);
        /* تلوين الحرف نفسه من غير ما نفكّ الكلمة: نسخة من الكلمة بنفس الخط،
           مقصوصة على مستطيل الحرف (clip-path) — التشكيل بيفضل متصل. */
        /* v869: مفيش pill جانب الكلمة — الكلمة كلها بتلوّن تيل (الحرف جوّه الكلمة زي ما هو) */
        try { wBox.classList.add('is-ok'); } catch (eOkw) {}
        try {
          var cb = card.getBoundingClientRect(), wb = wBox.getBoundingClientRect();
          rects.slice(0, 0).forEach(function (rc) {
            var capOk = el('span', 'fl-okcap');
            capOk.style.left = Math.round(rc.left - cb.left - 5) + 'px';
            capOk.style.top = Math.round(rc.top - cb.top - 3) + 'px';
            capOk.style.width = Math.round(rc.width + 10) + 'px';
            capOk.style.height = Math.round(rc.height + 6) + 'px';
            card.appendChild(capOk);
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
        try { var _d = dots[doneCount - 1]; if (_d) _d.classList.add('on'); } catch (eDot) {}
        try { var _bs = el('span', 'fl-bigstar', '⭐'); card.appendChild(_bs); setTimeout(function () { try { card.removeChild(_bs); } catch (e) {} }, 950); } catch (eBs) {}
        left--;
        /* v866: الإجابة واحدة — لما تتحل الخطوة تخلص والنقط التلاتة تولّع */
        /* النجمة الوحيدة اتلوّنت فوق من doneCount — مفيش توليع جماعي */
        say.textContent = _okSay(word);
        praise();
        if (left <= 0) {
          var fin = document.querySelector('.steps-next');
          if (fin) { fin.disabled = false; fin.classList.add('is-ready'); }
          /* v972: الزرار يتحدّث بالكلام الصح («خلّص الدرس») — كان بيفضل «التالي» */
          try { if (window.__lessonSteps && window.__lessonSteps.__refresh) window.__lessonSteps.__refresh(); } catch (eRF) {}
          try { clearInterval(_footIv); } catch (eIv2) {}
          try {
            if (_footBtn) {
              _footBtn.disabled = false; _footBtn.classList.remove('is-locked');
              if (/خلّص الدرس/.test(_footBtn.textContent || '')) _footBtn.textContent = 'التالي ←';
            }
          } catch (eFB2) {}
          try { if (opts.onDone) opts.onDone(); } catch (e3) {}
        }
      }

      /* طبقة اللمس: مستطيل شفاف لكل جزء من الحرف (سطر واحد أو أكتر) */
      var layer = el('div', 'fl-hits');
      card.appendChild(layer);
      /* v867: الكارت كله دوسة واحدة — الصح لو كلمته بتبدأ بالحرف، غير كده غلط */
      try {
        card.classList.add('is-whole');
        card.setAttribute('role', 'button');
        card.onclick = function (ev) {
          if (solved) return;
          if (bare(word).charAt(0) === want) solve(ev); else wrongTap(ev);
        };
      } catch (eCT) {}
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
           v861: الكارت اللي مفيهوش الحرف (المشتّت) دوسه = غلط، مش صح. */
        card.classList.add('is-whole');
        card.onclick = function (ev) {
          if (layer.querySelector('.fl-hit')) return;   /* بقى فيه مناطق حرف */
          if (bare(word).indexOf(want) >= 0) solve(ev); else wrongTap(ev);
        };
        card.setAttribute('role', 'button');
      }

      var place = function () {
        return;   /* v867: مفيش مناطق لمس على الحرف — الدوس على الكارت كله (قرار المالك) */
        /* v856: لازم نقيس الحرف من جديد كل مرة — قبل كده كنا بنستخدم مستطيلات
           قديمة اتحسبت قبل ما fit() تغيّر ارتفاع الكارت، فالكبسولة كانت تنزلق
           لتحت شويّة مع كل كارت (باين على ٦٤٠). */
        try { if (card.getBoundingClientRect().height > 4) { var fresh = measureRects(); if (fresh.length) rects = fresh; } } catch (eFR) {}
        if (!rects.length) rects = measureRects();
        if (!rects.length) return;
        layer.innerHTML = '';
        var cb = card.getBoundingClientRect();
        rects.forEach(function (rc) {
          var b = el('button', 'fl-hit');
          try { b.setAttribute('data-letter', letter); b.setAttribute('data-word', word); } catch (eDL) {}
          b.type = 'button';
          var w = Math.max(48, rc.width + 14), h = Math.max(48, rc.height + 10);
          /* v856: منطقة اللمس ٤٨px لازم تفضل جوه الكارت — قبل كده كانت بتطلع ١١px
             فوق وتحت حدود الكارت فالكبسولة تبان مقطوعة من فوق. */
          var _l = Math.round(rc.left - cb.left - (w - rc.width) / 2);
          var _t = Math.round(rc.top - cb.top - (h - rc.height) / 2);
          var _maxL = Math.max(2, Math.round(cb.width - w - 2));
          var _maxT = Math.max(2, Math.round(cb.height - h - 2));
          _l = Math.min(Math.max(2, _l), _maxL);
          _t = Math.min(Math.max(2, _t), _maxT);
          b.style.left = _l + 'px';
          b.style.top = _t + 'px';
          b.style.width = Math.round(w) + 'px';
          b.style.height = Math.round(h) + 'px';
          b.onclick = solve;
          var cap = el('span', 'fl-cap');
          cap.style.width = Math.round(Math.max(30, rc.width + 10)) + 'px';
          cap.style.height = Math.round(Math.max(30, rc.height + 8)) + 'px';
          b.appendChild(cap);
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
      placers.push(place);
      try { window.addEventListener('resize', place); } catch (e) {}
      /* لحد ما الكارت يبان: نحاول تاني كل ٤٠٠ms (٢٠ محاولة) */
      (function retry(n) {
        if (rects.length && layer.querySelector('.fl-hit')) return;
        if (n <= 0) return;
        setTimeout(function () { place(); retry(n - 1); }, 400);
      })(20);

      /* غير الحرف الهدف: دوسة غلط */
      function wrongTap(ev) {
        if (solved) return;
        card.classList.remove('is-shake');
        void card.offsetWidth;
        card.classList.add('is-shake');
        var _wl = bare(word).charAt(0), _wln = '';
        try { _wln = (window.letterName && window.letterName(word.replace(/[\u064B-\u0652]/g, '').charAt(0))) || _wl; } catch (eWL) { _wln = _wl; }
        say.textContent = word + ' بتبدأ بحرف ' + _wln + '. جرّب تاني، الصح هو ' + (_lname || letter) + '.';
        try { say.style.display = 'block'; say.classList.add('is-wrong'); } catch (eSw) {}
        /* v875: الرسالة تفضل مكانها — مفيش إخفاء يهزّ التخطيط */
        try { if (window.__flWrong) window.__flWrong++; } catch (eW) {}
        speak(word + ' بتبدأ بحرف ' + _wln + '. جرّب تاني، الصح هو ' + (_lname || letter) + '.');
        setTimeout(function () { card.classList.remove('is-shake'); }, 600);
      }
      card.addEventListener('click', function (ev) {
        if (solved) return;
        if (ev.target && ev.target.classList && ev.target.classList.contains('fl-hit')) return;
        wrongTap(ev);
      });
    });

    wrap.appendChild(cardsBox);
    host.appendChild(wrap);
    /* v853: الكروت تاخد مساحة اللعب الحقيقية (body − foot − العنوان) */
    var _cards = Array.prototype.slice.call(wrap.querySelectorAll('.fl-card'));
    var fit = function () {
      try {
        var body = document.querySelector('.steps-body');
        var card = wrap.closest('.step-card');
        if (!body || !card) return;
        var foot = document.querySelector('.steps-foot');
        var avail = (body.clientHeight || 0) - (foot ? foot.offsetHeight : 0) - 14;
        /* v1000: كارت الخطوة على مقاس محتواه — كان بيتفرض عليه ارتفاع الشاشة
           فالكروت تتمدّد ويبان فراغ جوّاها. */
        try { card.style.height = ''; } catch (eCH) {}
        var headEl = card.querySelector('.step-h');
        if (headEl) avail -= headEl.offsetHeight + 10;
        avail -= (bar.offsetHeight + 12);
        var n = _cards.length, gap = 12;
        var boxH = cardsBox.clientHeight || 0;
        /* v856: على الشاشات القصيرة (٦٤٠/٧٢٠) الحشو الأدنى ١٠٤px كان بيكبّر الكروت
           أكتر من المساحة فالكارت التالت بيتقصّ. الارتفاع بقى من المساحة الحقيقية
           والأدنى ٧٨px، والصورة بتصغر معاه (--flh − ٢٤). */
        /* v1000: الارتفاع المرجعي للكروت بقى ثابت معقول بدل «كل المساحة المتاحة» —
           الكارت مبقاش بيمتدّ، فالمتاح مش معنى ليه. */
        if (boxH < 120) boxH = 384;
        /* v945: في وضع الصف (شاشات ≥٧٠٠) الكروت جنب بعض — القسمة على عدد الكروت
           كانت بتعمل ٧٨px على ٧٦٨ و١٣٦ على ١٤٤٠. في الصف الارتفاع = ارتفاع الصندوق. */
        var _rowMode = false;
        try { _rowMode = (getComputedStyle(cardsBox).flexDirection === 'row'); } catch (eRM) {}
        var h = _rowMode ? Math.floor(boxH) : Math.floor((boxH - gap * (n - 1)) / n);
        h = Math.max(78, Math.min(190, h));
        /* لو الصورة ٨٠px مش داخلة، الكروت تكبر ويبقى فيه سكرول بسيط جوه الصندوق */
        /* v907: الحد الأدنى للكارت (١٢٦px) يتطبق بس لو الحاوية تقدر تشيله.
           على ٣٦٠×٦٤٠ الحاوية ٢٩٢px والحد الأدنى بيفرض ٣٩٤px ⇒ ١٠٢px مخفي.
           لو مش قادر يشيله، الكروت بتتقسم على المساحة المتاحة والصورة بتصغر معاها. */
        var _minCard = 80 + 26 + 20;
        var _fitsMin = boxH >= (_minCard * n + gap * (n - 1));
        /* v908: على الشاشات القصيرة (٣٦٠×٦٤٠) تلات كروت في عمود = صور ٣٧px.
           كارتين جنب بعض والكارت التالت عريض تحتهم ⇒ صورة ~٧٥px والتلاتة ظاهرين. */
        var _twoCol = (boxH > 0 && boxH < 340) && (window.innerWidth < 420);
        try {
          if (_twoCol) {
            cardsBox.style.display = 'grid';
            cardsBox.style.gridTemplateColumns = '1fr 1fr';
            cardsBox.style.gap = gap + 'px';
            cardsBox.style.overflowY = 'hidden';
            h = Math.floor((boxH - gap) / 2) - 3;   /* ٣px أمان: مفيش أي كارت يطلع بره كارت الخطوة */
          } else {
            cardsBox.style.display = '';
            cardsBox.style.gridTemplateColumns = '';
            cardsBox.style.overflowY = '';
          }
        } catch (e2c) {}
        if (!_twoCol && h < _minCard && _fitsMin) { h = _minCard; try { cardsBox.style.overflowY = 'auto'; } catch (eOV) {} }
        _cards.forEach(function (c, ci) {
          /* v878: الارتفاع النهائي بيتحسب الأول (بما فيه حد الصورة ٨٠px) وبعدين يتكتب —
             قبل كده كنا بنكتب الارتفاع القديم وبعدين نكبّر الصورة فتطلع بره الكارت. */
          var ch = h;
          try {
            var wEl = c.querySelector('.fl-word'), pEl = c.querySelector('.fl-pic');
            if (wEl && pEl) {
              var wf = Math.max(17, Math.min(34, Math.round(h * 0.27)));
              var wordH = Math.round(wf * 1.32);
              /* v888: الصورة متبقاش أكبر من الكارت — ٨٠ حد أعلى مش إجباري */
              var pic = Math.max(24, Math.min(80, h - wordH - 20));
              ch = h;
              wEl.style.setProperty('font-size', wf + 'px', 'important');
              pEl.style.setProperty('width', pic + 'px', 'important');
              pEl.style.setProperty('height', pic + 'px', 'important');
              /* v1001: الكلمة تتقاس على عرض الكارت — «سَمَكَة» كانت بتعدّي حافة
                 الكارت أفقيًا وهي بنفس حجم «مَوْز». نصغّر الخط لحد ما تدخل (بحد أدنى). */
              try {
                var _cw = c.clientWidth || 0;
                if (_cw > 0) {
                  var _fs = wf, _g2 = 0;
                  /* النص أوسع من صندوقه (scrollWidth) — مش الصندوق نفسه */
                  /* v1004: كان فيه سماحية +1px، فـ«دَجَاجَة» و«حِصَان» فضلوا 78 مقابل 77
                     (١px بره الصندوق). سماحية صفر: بنصغّر لحد ما scrollWidth ≤ clientWidth. */
                  while (wEl.scrollWidth > wEl.clientWidth && _fs > 13 && _g2++ < 18) {
                    _fs -= 1;
                    wEl.style.setProperty('font-size', _fs + 'px', 'important');
                  }
                }
              } catch (eFitW) {}
            }
          } catch (eSz) {}
          /* v886: flex-basis:0 من CSS كان بيتغلّب على height — الكارت كان بيفضل ٧٨px
             والصورة ٨٠px تطلع بره. بنثبّت الـflex مع الارتفاع. */
          c.style.setProperty('flex', '0 0 auto', 'important');
          c.style.height = ch + 'px'; c.style.minHeight = ch + 'px';
          /* v908: الكارت التالت بياخد الصف كله في وضع العمودين */
          try { c.style.gridColumn = (_twoCol && ci === 2) ? '1 / -1' : ''; } catch (eGC) {}
        });
        try { wrap.style.setProperty('--flh', h + 'px'); } catch (eV) {}
        /* v857: الموضع بيتقاس بعد ما الخط والـlayout يستقروا — الخط (Tajawal) بيتحمّل
           بعد أول رندر، فالكبسولة كانت بتتحسب على عرض كلمة قديم وتنزلق. */
        var runPlacers = function () { placers.forEach(function (fn) { try { fn(); } catch (e) {} }); };
        runPlacers();
        try {
          requestAnimationFrame(function () { requestAnimationFrame(runPlacers); });
          if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
            document.fonts.ready.then(function () { try { runPlacers(); } catch (eF) {} });
          }
          setTimeout(runPlacers, 600); setTimeout(runPlacers, 1400);
        } catch (eStab) { }
        try {
          Array.prototype.slice.call(document.querySelectorAll('.steps-lock, .steps-hint, .steps-foot *')).forEach(function (n) {
            if (n && n.children.length === 0 && /^\s*فاضل/.test(n.textContent || '')) n.style.display = 'none';
          });
        } catch (eHd) {}
        try { window.__flFit = { avail: avail, cardH: h, n: n, bodyH: body.clientHeight, footH: foot ? foot.offsetHeight : 0, barH: bar.offsetHeight, cardHNow: Math.round(card.getBoundingClientRect().height) }; } catch (e2) {}
      } catch (eFit) {}
    };
    fit(); setTimeout(fit, 250); setTimeout(fit, 900);
    /* v885: الصور بتوصل بعد أول fit — لازم نعيد الحساب لما تحمّل عشان الكارت
       ياخد ارتفاع الصورة ٨٠px بدل ما الصورة تطلع بره الكارت. */
    try {
      Array.prototype.slice.call(wrap.querySelectorAll('.fl-pic img')).forEach(function (im) {
        if (im.complete) return;
        im.addEventListener('load', function () { setTimeout(fit, 60); });
        im.addEventListener('error', function () { setTimeout(fit, 60); });
      });
    } catch (eLd) {}
    try { window.addEventListener('resize', fit); } catch (eR) {}
    /* v850: شريط «فاضل: …» يقول عدد الكلمات الباقية ويقل مع كل صح */
    var _syncLockRef = null;
    var _syncLock = function () {
      try {
        var lk = document.querySelector('.steps-lock');
        if (!lk) return;
        /* v862: فيه إجابة واحدة صح — الشريط يقول كلمة واحدة مش عدد الكروت */
        var done = wrap.querySelectorAll('.fl-card.is-solved').length;
        var w = done ? 'خلصت!' : 'كلمة واحدة فيها الحرف';
        if (lk.textContent !== 'فاضل: ' + w) lk.textContent = 'فاضل: ' + w;
        var sc = wrap.closest ? wrap.closest('.step-card') : null;
        if (sc && sc.dataset && sc.dataset.todo !== w) sc.dataset.todo = w;
      } catch (eLk) {}
    };
    _syncLockRef = _syncLock;
    try {
      Array.prototype.slice.call(document.querySelectorAll('.steps-lock, .steps-foot *, .steps-hint')).forEach(function (n) {
        if (!n || !n.textContent) return;
        if (/^\s*فاضل/.test(n.textContent) && n.children.length === 0) n.style.display = 'none';
      });
    } catch (eLk0) {}
    try { _syncLock(); var _lkT = 0; var _lkI = setInterval(function () { _syncLock(); if (++_lkT > 300) clearInterval(_lkI); }, 400); } catch (eLk2) {}
    try { window.__fl = { words: words.length, letter: letter }; } catch (eF) {}
    return wrap;
  }

  window.FindLetter = { mount: mount };
})();
