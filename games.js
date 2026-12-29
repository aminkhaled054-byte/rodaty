/* عالم حمزة — الألعاب الثمانية */

/* صوت واحد في المرة: نشغّل ونستنى «انتهى الصوت» (أو سقف زمني) وبعدها نكمّل */
function voiceThen(playFn, capMs, cb) {
  var done = false, t = setTimeout(function () { if (!done) { done = true; cb(); } }, capMs || 2500);
  function end() { if (done) return; done = true; clearTimeout(t); cb(); }
  try { playFn(end); } catch (e) { end(); }
}

/* صور الكلمات: assets/img/word-<key>-600.webp (٢٨ صورة من التصميم، مفاتيح manifest) */
var WORD_KEY = { 'ا':'alef','ب':'baa','ت':'taa','ث':'thaa','ج':'jeem','ح':'haa','خ':'khaa','د':'dal','ذ':'dhal',
  'ر':'raa','ز':'zay','س':'seen','ش':'sheen','ص':'saad','ض':'daad','ط':'taa2','ظ':'zaa','ع':'ain','غ':'ghain',
  'ف':'faa','ق':'qaf','ك':'kaf','ل':'lam','م':'meem','ن':'noon','ه':'haa2','و':'waw','ي':'yaa' };
try { window.WORD_KEY_BY_CH = WORD_KEY; } catch (eWK) {}
function wordImg(ch) {
  var k = WORD_KEY[baseLetter(ch)] || WORD_KEY[String(ch || '').trim()];
  return k ? ('assets/img/word-' + k + '-600.webp') : null;
}

function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pickN(arr, n) { return shuffle(arr).slice(0, n); }
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
/* الحرف الأساسي: «أ/إ/آ/ا» حرف واحد بالنسبة للطفل، وكذلك «ى/ي» و«ة/ه».
   بنستخدمها عشان مانحطّش حرف شبه الحرف المطلوب كخيار غلط. */
function baseLetter(c) {
  return String(c || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671\u0672\u0673]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647');
}
function optCount() { var l = (window.App && App.settings().level) || 2; return l === 1 ? 2 : (l === 2 ? 3 : 4); }

var PRAISE_AR = ['أَحْسَنْت!', 'بِرَافُو!', 'شَاطِر!', 'مُمْتَاز!', 'جَمِيل جِدًّا!'];
var PRAISE_EN = ['Great!', 'Well done!', 'Very good!', 'Awesome!'];
function praise(lang) {
  var list = lang === 'en' ? PRAISE_EN : PRAISE_AR;
  return list[Math.floor(Math.random() * list.length)];
}

var Game = (function () {
  var TOTAL = 5;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ===== مكوّن واحد لزرار الاستماع في كل الألعاب =====
     نص واحد، مقاس واحد، مكان واحد (تحت السؤال على الشمال)، بدون إيموجي. */
  function gameListenBtn() {
    var b = el('button', 'btn sun sm game-listen', (window.SVGI ? SVGI('sound', 16) : '') + ' اسمع تاني');
    b.type = 'button';
    return b;
  }
  try { window.GameListenBtn = gameListenBtn; } catch (eGL) {}

  function lockNext(on) {
    try { document.body.classList.toggle('game-locked', !!on); } catch (e) {}
  }
  function head(host, key, round, ok) {
    var g = GAME_LIST.filter(function (x) { return x.key === key; })[0] || { name: '', emoji: '' };
    lockNext(round <= TOTAL);
    var top = el('div', 'play-top');
    /* العدّاد لاتيني معزول بـbdi في كل التطبيق — الرقم العربي ٥ بيتقري ٠ في الخط ده */
    /* اسم اللعبة في سطر، والعدّاد بكلامه («جولة ١ من ٥») — ممنوع يتقص الاسم
       وممنوع يبقى فيه رقمين متجردين على نفس الشاشة («لعبة ٣ من ٣» فوق و«1 / 5» تحت) */
    var left = el('div', 'round');
    left.appendChild(el('span', 'rn', g.name));
    /* صيغة واحدة لكل الجولات: «جولة ٢ من ٥» — قبل كده كانت «واحدة» بعدها «اتنين» */
    var _arN = (window.App && App.arNum) ? App.arNum : function (x) { return String(x); };
    var _rn = _arN(round), _tn = _arN(TOTAL);
    left.appendChild(el('span', 'gd-lbl', ' · جولة ' + _rn + ' من ' + _tn));
    var dots = el('div', 'dots');
    for (var i = 0; i < TOTAL; i++) { var d = el('i'); if (i < ok) d.className = 'on'; dots.appendChild(d); }
    top.appendChild(left); top.appendChild(dots);
    host.appendChild(top);
  }

  function arWordStatic(n) {
    var ARW0 = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
    n = +n; return (n >= 0 && n <= 10) ? ARW0[n] : ((window.App && App.arNum) ? App.arNum(n) : String(n));
  }
  function result(host, key, ok, onDone) {
    lockNext(false);
    var doneCalled = false;
    var fire = function (why) { doneCalled = true; if (onDone) onDone(why); };
    /* ممنوع فجوة بيضا: كارت النتيجة يتركّب قبل ما محتوى اللعبة يتفش.
       قبل كده كان host.innerHTML='' الأول، فلو Celebrate اتأخر (أو فشل) الطفل يشوف
       صندوق فاضي لثواني. دلوقتي: نركّب، نتأكد إنه ظهر، وبعدها نفضّي. */
    try {
      if (window.Celebrate) {
        host.style.position = 'relative';
        host.style.minHeight = '340px';
        var _nm = ((window.App && App.state && App.state.name) || 'بطل');
        var _win = ok >= 3;
        /* نجمة واحدة لكل لعبة كاملة — كان الأوفيرلاي بيضيف ١ والدرس بيضيف عدد الجولات،
           فالعدّاد كان بيقفز +٣/+٤ مرة واحدة */
        Celebrate.win({ host: host, stars: (window.App && App.stars ? App.stars() : 1), title: _win ? ('شاطر يا ' + _nm + '!') : 'محاولة حلوة يا ' + _nm,
          sub: ok > 0 ? ('جبت ' + arWordStatic(ok) + ' من ' + arWordStatic(TOTAL) + ' جولات') : 'خلصت اللعبة كلها',
          onNext: function () { fire('next'); } });
        var _ov = document.querySelector('.cel-overlay');
        if (_ov) {
          try {
            host.innerHTML = '';
            /* ممنوع شريط أبيض تحت الكارت: الأب يترجع ارتفاع ٠ والأوفيرلاي هو اللي بيغطي */
            host.style.minHeight = '0';
            host.style.height = '0';
            host.style.overflow = 'hidden';
          } catch (eClr) {}
          /* حارس السباق: لو الأوفيرلاي اختفى قبل ما الطفل يدوس «كمّل» (أو ماظهرش
             أصلًا) الكارت كان بيفضل فاضي و«التالي» مقفول للأبد. بعد ١.٥ ثانية:
             مفيش أوفيرلاي + الكارت فاضي + onDone ماتناداتش → نرسم كارت النتيجة. */
          setTimeout(function () {
            try {
              if (doneCalled) return;
              if (document.querySelector('.cel-overlay')) return;
              if (String(host.innerHTML || '').trim() !== '') return;
              host.style.height = '';
              host.style.overflow = '';
              host.style.minHeight = '';
              drawBox();
            } catch (eRace) {}
          }, 1500);
          return;
        }
        /* شبكة أمان: مفيش كارت نتيجة؟ نرسم الكارت العادي فورًا بدل الفراغ */
      }
    } catch (eRes) {}
    drawBox();

    function drawBox() {
    try { host.innerHTML = ''; } catch (eClr2) {}
    var box = el('div', 'result');
    var win = ok >= 3;
    if (win) box.appendChild(el('div', 'big', window.SVGI ? SVGI('star', 54) : ''));
    box.appendChild(el('h2', null, win ? 'شاطر! خلصت اللعبة' : 'محاولة حلوة!'));
    /* صفر في وش الطفل ممنوع — بنقول النتيجة بس لو فيه حاجة صح */
    var ARW = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
    function arWord(n) { n = +n; return (n >= 0 && n <= 10) ? ARW[n] : App.arNum(n); }
    if (ok > 0) box.appendChild(el('p', null, 'جبت ' + arWord(ok) + ' من ' + arWord(TOTAL) + ' صح'));
    /* النجوم بتتملى بعدد اللي جاوبه صح — ٥ نجوم للدرجة الكاملة */
    var stars = el('div', 'stars result-stars');
    for (var si = 0; si < TOTAL; si++) {
      var sp = el('span', 'rstar' + (si < ok ? ' on' : ''), si < ok ? '\u2605' : '\u2606');
      stars.appendChild(sp);
    }
    box.appendChild(stars);
    /* جوّه سلسلة ألعاب الدرس: زرار واحد بس («كمّل» اللي بتضيفه السلسلة) */
    /* جوّه سلسلة ألعاب الدرس: زرار واحد «كمّل ←» جوه الكارت — مفيش طريق مسدود */
    if (window.__playSeq) {
      var cont = el('button', 'btn sun wide play-cont', 'كمّل ←');
      cont.type = 'button';
      /* مفيش صوت للزرار — الصوت الوحيد اللي بيتشغّل هو صوت اللي انتقل ليه */
      cont.onclick = function (e) { e.preventDefault(); fire('next'); };
      box.appendChild(cont);
    }
    if (!window.__playSeq) {
      var row = el('div');
      row.style.display = 'flex'; row.style.gap = '10px'; row.style.justifyContent = 'center'; row.style.flexWrap = 'wrap';
      var again = el('button', 'btn teal', 'العب تاني');
      again.type = 'button';
      again.onclick = function () { Sound.sfx.tap(); fire('again'); };
      var back = el('button', 'btn ghost', 'كل الألعاب');
      back.type = 'button';
      back.onclick = function () { Sound.sfx.tap(); fire('back'); };
      row.appendChild(again);
      /* جوّه الدرس: مفيش «كل الألعاب» — زرارين بس */
      var inLesson = false;
      try { inLesson = document.body.classList.contains('in-lesson') || document.body.classList.contains('dars-mode'); } catch (e) {}
      if (!inLesson) row.appendChild(back);
        box.appendChild(row);
    }
    host.appendChild(box);
    /* شاشة النتيجة مسموعة: مدح مناسب للنتيجة، مرة واحدة، من غير ما يقطع أي حاجة شغالة */
    try {
      var _pkey = win ? 'praise-generic-1' : 'praise-generic-3';
      if (window.Voice && Voice.play) setTimeout(function () { try { Voice.play(_pkey, {}); } catch (eP2) {} }, 250);
    } catch (eP) {}
    if (window.App) {
      App.addStars(ok);
      App.state.plays = (App.state.plays || 0) + 1;
      /* اللعبة اللي اتلعبت بتفضل مفتوحة للطفل ده مهما حصل */
      App.state.games = App.state.games || {};
      App.state.games[key] = (App.state.games[key] || 0) + 1;
      App.save();
    }
    if (win) { Sound.sfx.win(); if (window.App) App.confetti(28); } else { Sound.sfx.pop(); }
    }
  }

  function flash(host, text, ok, ms) {
    try {
      var old = host.querySelector('.play-fb');
      if (old) old.remove();
      var f = el('div', 'play-fb' + (ok ? ' ok' : ''), text);
      host.appendChild(f);
      /* ms = 0 ⇒ الشريط يفضل لحد ما يتشال بنفسه (تغيير السؤال) */
      var life = (ms === 0) ? 0 : (ms || 1600);
      if (life) setTimeout(function () { if (f.parentNode) f.remove(); }, life);
    } catch (e) {}
  }
  function mark(btn, ok, host, wrongTxt) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    /* نفس ستايل الغلط بالظبط زي شاشة الاختبار (كان ٢px وبلون تاني) */
    if (!ok) {
      try {
        btn.style.setProperty('border-width', '2.5px', 'important');
        btn.style.setProperty('border-color', '#E4572E', 'important');
        btn.style.setProperty('color', '#8A2B12', 'important');
        btn.style.setProperty('opacity', '1', 'important');
      } catch (eWS2) {}
    }
    if (ok) {
      Sound.sfx.good();
      flash(host, 'برافو!', true);
      try { if (window.Celebrate) Celebrate.flyStar(btn); } catch (eFs2) {}
      if (window.Praise) Praise.show();
    } else {
      /* مفيش «جرّب تاني» هنا — التسلسل الموحّد (playWrong) هو اللي بينطق الغلط كله.
         والنص لازم يقول اللي الصوت بيقوله (كان «غلط» بس والصوت بيقول الجملة كاملة). */
      flash(host, wrongTxt || 'غلط', false, wrongTxt ? 0 : undefined);
      try { if (window.Celebrate) Celebrate.miss(btn, 'جرّب تاني'); } catch (eM) {}
      try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
      try { if (btn.animate) btn.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); } catch (e2) {}
    }
  }

  /* ---------- 1) اسمع واختار ---------- */
  function gameFind(host, onDone) {
    var st = { i: 0, ok: 0 };
    /* آخر جولة: النتيجة تظهر في نفس الفريم — ممنوع انتظار ٩٠٠/١٥٠٠ms قبل كارت النتيجة */
    function nextRound(delay) {
      if (st.i >= TOTAL) { try { round(); } catch (eNR) {} return; }
      setTimeout(round, delay);
    }
    /* الحروف اللي دروسه غطّتها بس — والباقي بيكبر مع الدروس */
    /* الخيارات من حروف الدرس ده واللي قبله في نفس الكتاب — مش من الأبجدية كلها */
    function lessonLetters() {
      try {
        var last = (window.App && App.state && App.state.lastLesson) || null;
        if (!last || last.book == null || typeof CURRICULUM === 'undefined') return null;
        var bk = null;
        CURRICULUM.forEach(function (lv) {
          (lv.subjects || []).forEach(function (su) {
            (su.books || []).forEach(function (b) { if (b.id === last.book) bk = b; });
          });
        });
        if (!bk || !(bk.lessons || []).length) return null;
        var out = [];
        for (var i = 0; i <= Math.min(+last.idx, bk.lessons.length - 1); i++) {
          var lsI = bk.lessons[i] || {};
          var m = lsI.letter ? [0, lsI.letter] : /حرف\s*(\S)/.exec(lsI.title || '');
          if (m && m[1] && out.indexOf(m[1]) < 0) out.push(m[1]);
        }
        /* لو لسه حرف واحد بس (أول درس) نضيف اللي بعده في نفس الكتاب — مش حروف عشوائية */
        if (out.length < 3) {
          for (var j = +last.idx + 1; j < bk.lessons.length && out.length < 3; j++) {
            var lsJ = bk.lessons[j] || {};
            var m2 = lsJ.letter ? [0, lsJ.letter] : /حرف\s*(\S)/.exec(lsJ.title || '');
            if (m2 && m2[1] && out.indexOf(m2[1]) < 0) out.push(m2[1]);
          }
        }
        /* ٥ جولات = ٥ حروف مختلفة: لو حروف الدرس واللي قبله أقل من ٥،
           نكمّل من باقي حروف نفس الكتاب (مش حروف من برّه المنهج) */
        for (var k5 = 0; k5 < bk.lessons.length && out.length < 5; k5++) {
          var ls5 = bk.lessons[k5] || {};
          var m5 = ls5.letter ? [0, ls5.letter] : /حرف\s*(\S)/.exec(ls5.title || '');
          if (m5 && m5[1] && out.indexOf(m5[1]) < 0) out.push(m5[1]);
        }
        return out.length ? out : null;
      } catch (e) { return null; }
    }
    var lessonPool = lessonLetters();
    var covered = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool().all.map(function (x) { return x.ch; }) : null;
    /* ممنوع أي حرف من بره الكتاب: لو مفيش قايمة دروس، نستخدم الحروف المغطّاة بس */
    var pool = (lessonPool && lessonPool.length ? lessonPool : (covered && covered.length ? covered : [])).map(function (ch) { return { ch: ch }; });
    if (!pool.length) pool = [{ ch: 'أ' }, { ch: 'ب' }, { ch: 'ت' }];
    /* عدّاد الجولات ميزيدش على إجابة غلط: الغلط كان بياخد «جولة» كاملة
       («جولة ١ من ٥» تنقل لـ٢ والإجابة غلط). الغلط بيعيد نفس الجولة —
       وبعد محاولتين غلط في نفس الجولة نعدّيها من غير ما تتحسب صح. */
    var bumpRound = function (okNow) {
      if (okNow) { st.i++; st.__rw = 0; return; }
      st.__rw = (st.__rw || 0) + 1;
      if (st.__rw >= 2) { st.i++; st.__rw = 0; }
    };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'find', Math.max(st.ok, host.__ok || 0), onDone);
      /* تسخين كليبات الغلط قبل ما الطفل يدوس: أول ضغطة غلط كانت بتتأخر ~٢ ثانية */
      try { if (window.warmWrong) window.warmWrong([]); } catch (eWW) {}
      head(host, 'find', st.i + 1, st.ok);
      var LG = window.__lessonGame;
      /* كل جولات اللعبة عن حرف الدرس نفسه — مش جولة واحدة وبعدها حروف عشوائية */
      var useLG = !!(LG && LG.kind === 'find' && LG.data && LG.data.answer);
      /* درس أرقام (إنجليزي): بنك أرقام لكل الجولات، مش جولة واحدة */
      var LGnum = (LG && LG.kind === 'find' && LG.data && LG.data.numPool && LG.data.numPool.length) ? LG.data.numPool : null;
      var target = useLG ? { ch: LG.data.answer } : (LGnum ? { ch: LGnum[randInt(0, LGnum.length - 1)] } : pool[randInt(0, pool.length - 1)]);
      /* ممنوع نفس السؤال يتكرر: الجولة الأولى حرف الدرس، وبعدها حروف تانية لسه ما جاتش */
      if (useLG && !LGnum) {
        st.seen = st.seen || {};
        var _picWanted = (st.i % 2 === 1);
        var _ok = function (c) {
          if (st.seen['L' + baseLetter(c)]) return false;
          if (!_picWanted) return true;
          if (!wordImg(c)) return false;
          var w = (window.LETTER_WORDS || {})[c];
          return !!(w && w.w && window.Voice && Voice.wordKey && (Voice.has ? Voice.has(Voice.wordKey(w.w)) : true));
        };
        /* الهدف عمره ما يتغيّر: في درس حرف واحد كل الجولات عن حرف الدرس نفسه.
           المشتتات بس هي اللي بتتغير — قبل كده كانت الجولات التانية بتسحب حرف عشوائي
           فظهرت «دجاجة» في درس الألف. */
        st.seen['L' + baseLetter(target.ch)] = 1;
      }
      /* الصوت بيتحمّل قبل ما الاختيارات تظهر — عشان يبدأ مع ظهورها مش بعده */
      var lk = (window.Voice && Voice.letterKey) ? Voice.letterKey(target.ch) : null;
      var built = false;
      function build() {
      if (built) return; built = true;
      var n = optCount();
      var others, opts;
      if (useLG) {
        var allowed = pool.map(function (x) { return x.ch; });
        others = (LG.data.choices || []).filter(function (c) { return baseLetter(c) !== baseLetter(target.ch) && allowed.indexOf(c) >= 0; }).slice(0, Math.max(1, n - 1)).map(function (c) { return { ch: c }; });
        /* لو خيارات الدرس مش من الكتاب، نكمّل من حروف الكتاب نفسه */
        if (others.length < n - 1) {
          pickN(pool.filter(function (x) { return baseLetter(x.ch) !== baseLetter(target.ch) && !others.some(function (o) { return baseLetter(o.ch) === baseLetter(x.ch); }); }), n - 1 - others.length).forEach(function (x) { others.push({ ch: x.ch }); });
        }
        opts = shuffle(others.concat([target]));
      } else if (LGnum) {
        others = pickN(LGnum.filter(function (c) { return c !== target.ch; }).map(function (c) { return { ch: c }; }), Math.min(3, LGnum.length - 1));
        opts = shuffle(others.concat([target]));
      } else {
        others = pickN(pool.filter(function (x) { return baseLetter(x.ch) !== baseLetter(target.ch); }), n - 1);
        opts = shuffle(others.concat([target]));
      }
      var p = el('div', 'prompt');
      var isNum = !!LGnum || /^\d+$/.test(String((LG && LG.data && LG.data.answer) || ''));
      /* جولة صور: الصوت بيسأل عن كلمة والاختيارات صور (مسموح) — عمرها ما تسأل عن كلمة والاختيارات حروف */
      var AW = (LG && (LG.altWords || (LG.data && LG.data.altWords))) || [];
      /* جولات الصور بصور حقيقية (assets/img/word-*.webp)، والسؤال المكتوب = نص الكليب بالحرف */
      /* أول ٣ دروس في الكتاب: الطفل لسه مادرسش غير حرف واحد أو اتنين، فلعبة
         «اختار الحرف» مش لعبة — دي تخمين. الجولات كلها صور كلمات لحد الدرس الرابع.
         (قرار أمين: أسد · بطة · تفاحة) */
      var picRound = !!(useLG && !LGnum && (st.i % 2 === 1) && wordImg(target.ch));
      var tgtWord = null;
      if (picRound) {
        var _lw = (window.LETTER_WORDS || {})[target.ch];
        var cands = AW.filter(function (w) { return baseLetter(w.ch) === baseLetter(target.ch); });
        tgtWord = (_lw && _lw.w) ? { ch: target.ch, w: _lw.w, e: (_lw.e || '') } : (cands.length ? cands[0] : AW[0]);
        /* مفيش كلمة/صورة للحرف ده: الجولة كانت بتقع بـ TypeError (reading 'w')
           وبعدها اللعبة بتقف عند الجولة ٢ من غير أزرار. بنرجّعها جولة حروف. */
        if (!tgtWord || !tgtWord.w) { picRound = false; tgtWord = null; }
      }
      var ARNAME = { 'ا':'الألف','ب':'الباء','ت':'التاء','ث':'الثاء','ج':'الجيم','ح':'الحاء','خ':'الخاء','د':'الدال','ذ':'الذال',
        'ر':'الراء','ز':'الزاي','س':'السين','ش':'الشين','ص':'الصاد','ض':'الضاد','ط':'الطاء','ظ':'الظاء','ع':'العين',
        'غ':'الغين','ف':'الفاء','ق':'القاف','ك':'الكاف','ل':'اللام','م':'الميم','ن':'النون','ه':'الهاء','و':'الواو','ي':'الياء' };
      var nmL = ARNAME[baseLetter(target.ch)] || ('حرف ' + target.ch);
      p.appendChild(el('div', 'q', isNum ? 'اسمع الرقم واضغط عليه'
        : (picRound ? String(tgtWord.w) : ('دوس على حرف «' + target.ch + '»'))));
      /* سؤال حرف = حروف بس: مفيش صورة كلمة جوه سؤال الحرف */
      var W = (window.LETTER_WORDS || {})[target.ch];
      /* جولة الصور: الكارت بيوري الكلمة نص بس — لو حطّينا صورة الإجابة فوق
         والخيارات صور كمان، الطفل بيطابق صورة بصورة من غير ما يسمع الكلمة */

      /* خريطة نص السؤال → مفتاح الكليب (assets/sounds/all-required.json) */
      function findQKey(ch, cb) {
        var want = 'دوس على حرف «' + ch + '»';
        if (window.__FINDQ) return cb(window.__FINDQ[want] || null);
        var done = function (m) { window.__FINDQ = m || {}; cb(window.__FINDQ[want] || null); };
        try {
          fetch('assets/sounds/all-required.json?v=' + (window.ASSET_V || '1'))
            .then(function (r) { return r.json(); })
            .then(function (j) {
              var m = {};
              ((j && j.items) || []).forEach(function (it) { if (it && it.text && it.id) m[String(it.text).trim()] = it.id; });
              done(m);
            }).catch(function () { done({}); });
        } catch (e) { done({}); }
      }
      function askQuestion(ch, fallbackLetter) {
        findQKey(ch, function (k) {
          if (k && window.Voice) { try { Voice.play(k); return; } catch (e) {} }
          if (window.Voice && Voice.letterKey(fallbackLetter || ch)) Voice.play(Voice.letterKey(fallbackLetter || ch));
        });
      }
      var spk = gameListenBtn();
      spk.onclick = function () {
        if (LGnum && window.Voice && Voice.play) { try { Voice.play('num-' + target.ch); return; } catch (e) {} }
        if (!isNum) { askQuestion(target.ch); return; }
        if (window.Voice && Voice.letterKey(target.ch)) { Voice.play(Voice.letterKey(target.ch)); }
      };

      p.appendChild(spk);
      host.appendChild(p);
      if (picRound) {
        var picOpts = shuffle(AW.slice()).slice(0, 3);
        if (!picOpts.some(function (w) { return baseLetter(w.ch) === baseLetter(target.ch); })) picOpts[0] = tgtWord;
        var gridP = el('div', 'opts three');
        picOpts.forEach(function (w) {
          var b = el('button', 'opt opt-pic');
          b.type = 'button';
          var _src = wordImg(w.ch);
          b.innerHTML = _src ? ('<img class="word-pic" src="' + _src + '" alt="">') : ('<span class="pic-e">' + (w.e || '') + '</span>');
          b.onclick = function () {
            if (b.disabled) return;
            var okp = baseLetter(w.ch) === baseLetter(target.ch);
            mark(b, okp, host);
            if (okp) { st.ok++; host.__ok = (host.__ok || 0) + 1; }
            Array.prototype.forEach.call(gridP.children, function (c) { c.disabled = true; });
            bumpRound(okp);
            if (okp) {
              voiceThen(function (end) {
                if (window.Voice && window.Voice.wordKey && tgtWord.w) Voice.play(Voice.wordKey(tgtWord.w), { onEnd: end });
                else end();
              }, 2500, round);
            } else nextRound(1500);
          };
          gridP.appendChild(b);
        });
        host.setAttribute('data-target', target.ch);
        host.appendChild(gridP);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          if (window.Voice && window.Voice.wordKey && tgtWord.w) { try { Voice.play(Voice.wordKey(tgtWord.w)); } catch (e) {} }
        }); });
        return;
      }
      var grid = el('div', 'opts ' + (opts.length === 2 ? 'two' : opts.length === 3 ? 'three' : 'four'));
      opts.forEach(function (L) {
        var b = el('button', 'opt', L.ch);
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = L.ch === target.ch;
          mark(b, ok, host, ok ? null : (window.wrongStrip ? window.wrongStrip(L.ch, target.ch, true) : null));
          if (ok) { st.ok++; host.__ok = (host.__ok || 0) + 1; Sound.sfx.good(); }
          else {
            /* الطفل لازم يسمع الحرف اللي داس عليه الأول، وبعدها «جرّب تاني» —
               كان بيسمع «جرّب تاني» بس ومش بيعرف هو داس على إيه. */
            /* نفس تسلسل الاختبار بالظبط: غلط · ده حرف (اللي داس) · بندور على حرف (الصح) */
            try {
              var _pk = (window.Voice && Voice.letterKey) ? Voice.letterKey(L.ch) : null;
              var _ck = (window.Voice && Voice.letterKey) ? Voice.letterKey(target.ch) : null;
              /* الجولة تتقدّم لما التسلسل يخلص — مش بمؤقت (المؤقت كان بيقطع الصوت) */
              if (window.playWrong) {
                /* التقدّم: أول ما التسلسل يخلص، أو بعد ٦ ثواني كحد أقصى (التسلسل
                   الكامل ١٣ ثانية — طويل أوي على طفل، ومينفعش يفضل واقف). */
                var _advDone = false;
                var _adv = function () { if (_advDone) return; _advDone = true; try { nextRound(0); } catch (e) {} };
                /* الشاشة تستنى الصوت — مفيش سقف ثابت (الحارس لكل كليب في Voice.seq) */
                window.playWrong(_pk, _ck, { letters: true, onEnd: _adv });
              }
              else if (_pk && window.Voice) Voice.play(_pk, {});
              /* الشريط يفضل ظاهر لحد ما السؤال الجديد يبدأ (كان بيختفي بعد ١.٦ ثانية) */
              try { flash(host, (window.wrongStrip ? window.wrongStrip(L.ch, target.ch, true) : ('غلط — ده حرف «' + L.ch + '»، وإحنا بندور على «' + target.ch + '»')), false, 0); } catch (eF2) {}
            } catch (eW2) { try { Sound.sfx.softWrong(); } catch (eW3) {} }
          }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          bumpRound(ok);
          if (ok) {
            /* التشجيع/الحرف بيتسمع لآخره، وبعدها الجولة اللي بعدها — مفيش قطع */
            voiceThen(function (end) {
              if (window.Voice && Voice.letterKey(target.ch)) Voice.play(Voice.letterKey(target.ch), { onEnd: end });
              else end();
            }, 2500, round);
          } /* الغلط: nextRound بتتنادى من onEnd بتاع التسلسل */
        };
        grid.appendChild(b);
      });
      host.setAttribute('data-target', target.ch);
      host.appendChild(grid);
      /* نفس لحظة ظهور الاختيارات: بعد الـpaint بمجرد ما المتصفح يرسمها */
      setTimeout(function () {
        if (!isNum) { askQuestion(target.ch); return; }
        if (window.Voice && Voice.letterKey(target.ch)) Voice.play(Voice.letterKey(target.ch));
      }, 500);
      }
      if (lk && window.Voice && Voice.warm) { Voice.warm(lk).then(build); setTimeout(build, 1200); }
      else build();
    }
    round();
  }

  /* ---------- 2) أول حرف ---------- */
  function gameFirst(host, onDone) {
    var st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'first', st.ok, onDone);
      head(host, 'first', st.i + 1, st.ok);
      var LP = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
      var L = LP.correct[randInt(0, LP.correct.length - 1)];
      var W = L.words[randInt(0, L.words.length - 1)];
      var n = optCount();
      var others = pickN(LP.all.filter(function (x) { return x.ch !== L.ch; }), n - 1);
      var opts = shuffle(others.concat([L]));
      var p = el('div', 'prompt');
      var _wimg = wordImg(L.ch);
      if (_wimg) { var _pi = el('div', 'prompt-pic'); _pi.innerHTML = '<img class="word-pic" src="' + _wimg + '" alt="">'; p.appendChild(_pi); }
      else if (W && W.svg) { var _svgp = el('div', 'prompt-pic'); _svgp.innerHTML = W.svg; p.appendChild(_svgp); }
      p.appendChild(el('div', 'q', 'إيه أول حرف في «' + W.w + '»؟'));
      var spk = el('button', 'btn sun sm', (window.SVGI ? SVGI('sound', 16) : '') + ' اسمع الكلمة');
      spk.type = 'button';
      if (window.Voice) Voice.bind(spk, Voice.wordKey(W.w));
      else spk.style.display = 'none';
      p.appendChild(spk);
      host.appendChild(p);
      var grid = el('div', 'opts ' + (opts.length === 2 ? 'two' : opts.length === 3 ? 'three' : 'four'));
      opts.forEach(function (X) {
        var b = el('button', 'opt', X.ch);
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = X.ch === L.ch;
          mark(b, ok, host);
          if (ok) { st.ok++; Sound.say([{ t: praise('ar'), lang: 'ar' }, { t: W.w, lang: 'ar' }]); }
          else { Sound.say([{ t: W.w, lang: 'ar' }, { t: 'أَوِّل حَرْف ' + L.sound, lang: 'ar' }]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          nextRound(ok ? 900 : 1600);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);

    }
    round();
  }

  /* ---------- 3) عدّ واختار ---------- */
  var COUNT_EMOJI = ['🍎', '🐟', '⭐', '🌸', '🚗', '🐤', '🍌', '🎈', '🦋', '🍓'];
  function gameCount(host, onDone) {
    var st = { i: 0, ok: 0 };
    /* nextRound لازم تكون في نفس الـscope — كانت معرّفة جوه gameFind بس،
       فالنداء هنا كان بيرمي ReferenceError واللعبة تلزق بعد أول إجابة */
    function nextRound(delay) { setTimeout(round, delay); }
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'count', st.ok, onDone);
      head(host, 'count', st.i + 1, st.ok);
      /* الأرقام اللي الطفل غطّى دروسها بس — كان بياخد ١..٩ عشوائي حتى لو
         لسه مااتعلمش غير ١–٣. Unlock.numberMax بيرجّع أعلى رقم مغطّى (٣ كحد أدنى
         عشان اللعبة تقدر تعرض اختيارات). */
      var _cap = (window.Unlock && Unlock.numberMax) ? Unlock.numberMax() : 9;
      var _hi = Math.max(1, Math.min((window.App && App.settings().level) === 1 ? 5 : 9, _cap));
      /* سقف الدرس: في دروس «pre-numbers» الطفل لسه ماعرفش غير الرقم اللي في درسه.
         كان بيسأله عن ٢ و٣ في درس «١» (Unlock.numberMax أرضيتها ٣). */
      try {
        var _lm = /#\/dars\/pre-numbers\/(\d+)/.exec(location.hash || '');
        if (_lm) _hi = Math.max(1, Math.min(_hi, (+_lm[1] || 0) + 1));
      } catch (eLC) {}
      var n = randInt(1, _hi);
      var em = COUNT_EMOJI[randInt(0, COUNT_EMOJI.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'عُدّ واضغط الرقم الصح'));
      var direction = gameListenBtn();
      if (window.Voice) Voice.bind(direction, 'game-count');
      else direction.style.display = 'none';
      p.appendChild(direction);
      /* أشكال من التطبيق نفسه بدل إيموجي — الإيموجي كان شكله مختلف عن أي حاجة في التطبيق */
      var box = el('div', 'count-row');
      box.setAttribute('data-n', String(n));
      for (var ci = 0; ci < n; ci++) box.appendChild(el('span', 'count-obj', ''));
      p.appendChild(box);
      host.appendChild(p);
      var count = optCount();
      var cands = [n];
      while (cands.length < count) { var v = randInt(1, Math.max(3, _hi)); if (cands.indexOf(v) < 0) cands.push(v); }
      var opts = shuffle(cands);
      var grid = el('div', 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four'));
      opts.forEach(function (v) {
        var b = el('button', 'opt', App.arNum(v));
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = v === n;
          mark(b, ok, host);
          if (ok) { st.ok++; Say([n]); }
          else { Say(['g-aldad', n]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          nextRound(ok ? 900 : 1500);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    round();
  }

  /* ---------- 4) اجمع ---------- */
  function gameAdd(host, onDone) {
    var st = { i: 0, ok: 0 };
    /* نفس سبب gameCount: nextRound مش موجودة في الـscope ده */
    function nextRound(delay) { setTimeout(round, delay); }
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return result(host, 'add', st.ok, onDone);
      head(host, 'add', st.i + 1, st.ok);
      var max = (window.App && App.settings().level) === 1 ? 3 : 5;
      var a = randInt(1, max), b = randInt(1, max);
      var sum = a + b;
      var em = COUNT_EMOJI[randInt(0, COUNT_EMOJI.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'كام واحد مع بعض؟'));
      var direction = gameListenBtn();
      if (window.Voice) Voice.bind(direction, 'game-add');
      else direction.style.display = 'none';
      p.appendChild(direction);
      var eq = el('div');
      eq.style.fontSize = '28px'; eq.style.display = 'flex'; eq.style.alignItems = 'center';
      eq.style.justifyContent = 'center'; eq.style.gap = '10px'; eq.style.flexWrap = 'wrap';
      eq.style.direction = 'rtl';
      eq.innerHTML = '<span style="letter-spacing:2px">' + new Array(a + 1).join(em) + '</span>' +
        '<b style="font-size:30px">+</b>' +
        '<span style="letter-spacing:2px">' + new Array(b + 1).join(em) + '</span>' +
        '<b style="font-size:30px">= ؟</b>';
      p.appendChild(eq);
      host.appendChild(p);
      var count = optCount();
      var cands = [sum];
      while (cands.length < count) { var v = randInt(1, 10); if (cands.indexOf(v) < 0) cands.push(v); }
      var opts = shuffle(cands);
      var grid = el('div', 'opts ' + (count === 2 ? 'two' : count === 3 ? 'three' : 'four'));
      opts.forEach(function (v) {
        var btn = el('button', 'opt', App.arNum(v));
        btn.type = 'button';
        btn.onclick = function () {
          if (btn.disabled) return;
          var ok = v === sum;
          mark(btn, ok, host);
          if (ok) { st.ok++; Say([sum]); }
          else { Say(['g-egaba', sum]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          nextRound(ok ? 900 : 1500);
        };
        grid.appendChild(btn);
      });
      host.appendChild(grid);
    }
    round();
  }

  return {
    TOTAL: TOTAL, el: el, result: result, head: head, mark: mark,
    find: gameFind, first: gameFirst, count: gameCount, add: gameAdd
  };
})();
