/* عالم حمزة — خطوة «صفحة الكتاب» في دروس التمهيدي.
   الصفحة مصممة جوّه التطبيق (مفيش سكان كتب — الكتب ليها حقوق نشر):
   كلمة كبيرة + صورة الدرس + سطر تتبّع + رقم صفحة.
   لو فيه assets/img/book/<lesson-id>.webp بنستخدمه، وإلا بنستخدم صورة الدرس
   بنفس التخطيط — الخطوة مابتبانش ناقصة ولا مكسورة. */
(function () {
  /* عنوان من غير تشكيل — العنوان المشكّل («حَرْف س») كان بيكسر استخراج الحرف */
  function pbPlainTitle(t) { var x = String(t || ''); try { if (window.stripTashkeel) x = window.stripTashkeel(x); } catch (e) {} return x; }

  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  function lessonAt(bookId, idx) {
    if (typeof CURRICULUM === 'undefined') return null;
    /* v1016: كان بيدوّر في «التمهيدي» بس — فـKG1/KG2 الدرس ماكانش بيتلاقى خالص. */
    var found = null;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id !== bookId) return;
          found = (bk.lessons || [])[+idx] || null;
        });
      });
    });
    return found;
  }

  /* بديل لما مفيش صورة خالص (دروس السور): رسم مصحف بسيط، مفيش أي نص جوّاه */
  var MUSHAF = '<svg viewBox="0 0 120 90" width="180" height="135" aria-hidden="true" style="display:block;margin:0 auto">' +
    '<rect x="12" y="18" width="96" height="60" rx="8" fill="#FFFDF8" stroke="#C9B99A" stroke-width="3"/>' +
    '<path d="M60 18v60" stroke="#C9B99A" stroke-width="2"/>' +
    '<path d="M26 34h24M26 44h24M26 54h18" stroke="#E4D8C3" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M70 34h24M70 44h24M70 54h18" stroke="#E4D8C3" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M60 8l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#E8C15A"/></svg>';
  function tryImg(el, list, i) {
    if (i >= list.length) {
      var box = document.createElement('div');
      box.innerHTML = MUSHAF;
      el.parentNode.replaceChild(box, el);
      return;
    }
    el.onerror = function () { tryImg(el, list, i + 1); };
    el.src = list[i];
  }

  function card(ls, num) {
    var c = document.createElement('div');
    c.className = 'step-card step-node book-page';
    c.setAttribute('data-book-page', ls.id);
    var h = document.createElement('div');
    h.className = 'step-h';
    /* v1051: الرقم بيتحسب في steps.js بترتيب الـDOM — الكارت مايكتبش رقم بنفسه */
    h.textContent = 'صفحة الكتاب';
    c.appendChild(h);

    var word = document.createElement('div');
    word.textContent = pbPlainTitle(ls.title).replace(/^(حرف|رقم|لون|شكل)\s*/, '');
    word.style.cssText = 'font-size:34px;font-weight:900;text-align:center;margin:6px 0 4px;color:#3B3226';
    c.appendChild(word);

    var pic = document.createElement('img');
    pic.alt = '';
    /* v1017: الصورة كانت بتتسحق (٧٥٠×١٠٠٠ بتتعرض ٢٣٠×١١٠) لأن الارتفاع مكانش auto.
       النسبة محفوظة: max-width + height:auto. */
    pic.style.cssText = 'display:block;width:100%;max-width:230px;height:auto;max-height:300px;object-fit:contain;margin:0 auto 6px;border-radius:14px;background:#FFFDF8';
    /* v1017: قاعدة الشاشة العامة (`.screen img{max-width:100%;height:auto}`) كانت
       بتسحق الصفحة ٧٥٠×١٠٠٠ لـ٢٣٠×١١٠ — المقاس المقصود لازم !important. */
    /* v1022: الصورة عنصر مرن جوه الكارت (flex:1) والتلميح تحتها ثابت —
       قبل كده الصورة كانت بتاخد كل المساحة فالتلميح بيتزحلق برّه الكارت على
       ٣٦٠ ويفضل ظاهر على ٤١٢ (نفس الخطوة محتوى مختلف حسب المقاس). */
    try {
      pic.style.setProperty('height','auto','important');
      pic.style.setProperty('width','auto','important');
      pic.style.setProperty('max-width','250px','important');
      pic.style.setProperty('max-height','340px','important');
      pic.style.setProperty('object-fit','contain','important');
      pic.style.setProperty('flex','1 1 auto','important');
      pic.style.setProperty('min-height','0','important');
      pic.style.setProperty('align-self','center','important');
    } catch (eImp) {}
    var _bookList = [];
    if (!window.BOOK_IMG_IDS || window.BOOK_IMG_IDS[ls.id]) _bookList.push('assets/img/book/' + ls.id + '.webp');
    if (!window.IMG_IDS || window.IMG_IDS[ls.id]) _bookList.push('assets/img/kg1/' + ls.id + '.webp');
    c.appendChild(pic);
    tryImg(pic, _bookList, 0);

    /* v1018: قرار أمين — صفحة الكتاب بطل الخطوة. سطر التتبّع اتشال من هنا:
       التتبّع له خطوته («اكتب»)، ووجود حرف كبير + سطر متقطع هنا كان بيكرّر
       نفس الحاجة وياخد ٣ أضعاف مساحة الصفحة اللي هي الفكرة. */
    var hint = document.createElement('div');
    hint.textContent = 'دي صفحة الكتاب — شوف الحرف في الصورة';
    hint.style.cssText = 'font-size:13px;font-weight:700;color:#8A7F6B;text-align:center;flex:0 0 auto;margin-top:4px';
    c.appendChild(hint);

    /* v1022: «صفحة N» كانت مكتوبة مرتين — جوّه صورة الكتاب وتحت الكارت.
       الرقم موجود في الصورة نفسها، فالسطر المكرر اتشال. */
    return c;
  }

  /* خطوة ٢: يشوف الكلمة بالصورة ويقولها */
  function wordCard(ls) {
    var c = document.createElement('div');
    c.className = 'step-card step-node word-pic';
    c.setAttribute('data-word-pic', ls.id);
    var h = document.createElement('div');
    h.className = 'step-h';
    /* v1002: عنوان خطوة الكلمة حسب فئة الدرس — سورة/مهارة مالهاش «كلمة» تتقال */
    var _bid = String(ls.id || '');
    var _bh = /^pre-sur-/.test(_bid) ? '٢) ردد معايا' :
              /^pre-skl-/.test(_bid) ? '٢) جرّبها بإيدك' :
              /^pre-num-/.test(_bid) ? '٢) شوف الرقم وقوله' :
              /^pre-col-/.test(_bid) ? '٢) سمّي اللون' :
              /^pre-shp-/.test(_bid) ? '٢) سمّي الشكل' : '٢) شوف الكلمة وقولها';
    h.textContent = _bh;
    c.appendChild(h);

    var pic = document.createElement('img');
    pic.alt = '';
    pic.style.cssText = 'display:block;width:100%;max-width:220px;margin:4px auto 8px;border-radius:16px;background:#FFFDF8';
    /* v1017: KG1 — صورة الكلمة هي صورة الحرف نفسها اللي في خطوة ١ (let-*)،
       وإلا صفحة الكتاب، وإلا صورة الحرف من assets/img/kg1 */
    var _list = [];
    try { var _li = window.letterImg ? window.letterImg(String(ls.letter || '').trim()) : null; if (_li) _list.push(_li); } catch (eLI) {}
    if (!window.IMG_IDS || window.IMG_IDS[ls.id]) _list.push('assets/img/kg1/' + ls.id + '.webp');
    if (!window.BOOK_IMG_IDS || window.BOOK_IMG_IDS[ls.id]) _list.push('assets/img/book/' + ls.id + '.webp');
    c.appendChild(pic);
    tryImg(pic, _list, 0);

    /* الكلمة الحقيقية للدرس: من build.word أو LETTER_WORDS أو بلوك «كلمة الدرس» بدل اسم الحرف */
    function lessonWord(lesson) {
      try {
        if (lesson && lesson.game && lesson.game.build && lesson.game.build.word) {
          var bw = String(lesson.game.build.word).trim();
          if (bw) return bw;
        }
      } catch (eLW1) {}
      try {
        var blks = (lesson && lesson.blocks) || [];
        for (var bi = 0; bi < blks.length; bi++) {
          var bm = blks[bi] && blks[bi].t === 'p' ? /كلمة الدرس:\s*(.+)$/.exec(String(blks[bi].x || '')) : null;
          if (bm && bm[1]) return bm[1].trim();
        }
      } catch (eLW2) {}
      try {
        var lw = window.LETTER_WORDS || {};
        if (lesson && lesson.id && Array.isArray(lw[lesson.id]) && lw[lesson.id][0]) return String(lw[lesson.id][0]).trim();
        var ch = String((lesson && lesson.letter) || '').trim();
        var bare = ch.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
        var ent = lw[ch] || lw[bare];
        if (ent && ent.w) return String(ent.w).trim();
      } catch (eLW3) {}
      return pbPlainTitle(lesson && lesson.title).replace(/^(حرف|رقم|لون|شكل)\s*/, '').trim();
    }

    var word = document.createElement('div');
    word.className = 'wp-word';
    word.textContent = lessonWord(ls);
    word.style.cssText = 'font-size:40px;font-weight:900;text-align:center;color:#3B3226;line-height:1.2';
    c.appendChild(word);

    var hint = document.createElement('div');
    hint.textContent = 'قولها بصوت عالي — وانتَ بتشاور على الصورة';
    hint.style.cssText = 'font-size:13px;font-weight:700;color:#8A7F6B;text-align:center;margin-top:4px';
    c.appendChild(hint);

    /* الكارت ده مالوش زرار زيادة: الصوت بينطق لوحده والخطوة بتتفتح على نهايته، ولمسة تعيده */
    c.style.cursor = 'pointer';
    c.addEventListener('click', function () { try { if (c.__sayAgain) c.__sayAgain(); } catch (eSA) {} });
    armWord(c, ls, lessonWord(ls));
    return c;
  }

  /* خطوة ٢ «شوف الكلمة وقولها»: كانت بتقع في صمت على كل دروس KG1 لأنها بتدوّر
     باسم الحرف بدل كلمة الدرس/word_key، ومؤقّتها كان بيكمّل بعد مغادرة الخطوة.
     دلوقتي بتختار كليب الكلمة الفعلي (word_key / id-word / word-<الكلمة> / letter-*)
     وبتلتزم بدورة __dispose و __resume زي steps.js (v1047). */
  function armWord(c, ls, displayWord) {
    var wrap = document.querySelector('.steps');
    if (!wrap || !wrap.__complete || c.__armed) return;
    c.__armed = true;
    try { c.dataset.noAuto = '1'; } catch (eNA) {}   /* مفيش إتمام تلقائي بعد ٤٥٠ms */
    var fired = false, guard = null, noClipT = null, spoke = false, runTok = 0;
    /* تشخيص للقياس من برّه: window.__word — بيقول إيه اللي حصل في الخطوة دي */
    var _w = window.__word = { armed: 1, spoke: 0, done: 0, why: '', idx: -1, visible: false, voice: !!window.Voice, keys: '', word: displayWord || '' };
    function idx() { return [].slice.call(wrap.querySelectorAll('.step-card')).indexOf(c); }
    function clearTimers() {
      if (guard) { clearTimeout(guard); guard = null; }
      if (noClipT) { clearTimeout(noClipT); noClipT = null; }
    }
    function finish(why, myTok) {
      if (fired) return;
      if (myTok != null && myTok !== runTok) return;
      fired = true;
      clearTimers();
      var i = idx();
      _w.done = 1; _w.why = why; _w.idx = i;
      try { if (i >= 0 && wrap.__complete) wrap.__complete(i, true); } catch (e) {}
      try { console.log('word_done', ls.id, why); } catch (e2) {}
    }
    function keys() {
      var titleBare = pbPlainTitle(ls.title).replace(/^(حرف|رقم|لون|شكل)\s*/, '').trim();
      var w = String(displayWord || titleBare || '').trim();
      var AR = '٠١٢٣٤٥٦٧٨٩', n = -1;
      if (titleBare.length === 1 && AR.indexOf(titleBare) >= 0) n = AR.indexOf(titleBare);
      var out = [];
      /* ١) كليب الكلمة المخصص في المنهج (ar-kg1-w01..28 أو pre-*-word) */
      try { if (ls.game && ls.game.build && ls.game.build.word_key) out.push(ls.game.build.word_key); } catch (eWK1) {}
      out.push(ls.id + '-word', 'dars-' + ls.id + '-word');
      /* ٢) الأرقام */
      if (n > 0 && window.numKey) out.push(window.numKey(n));
      if (n > 0) out.push('ar-num-l' + ('0' + n).slice(-2));
      /* ٣) كليب الكلمة من فهرس الصوت (word-أسد، word-بطة...) */
      if (window.Voice && Voice.wordKey) {
        if (w) out.push(Voice.wordKey(w));
        if (titleBare && titleBare !== w) out.push(Voice.wordKey(titleBare));
      }
      /* ٤) كليب الدرس العام أو الحرف (للحروف الإضافية ٣٠–٣٣ اللي مالهاش word-* منفصل) */
      out.push(ls.id);
      try { if (ls.letter && window.Voice && Voice.letterKey) out.push(Voice.letterKey(ls.letter)); } catch (eLK) {}
      return out.filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
    }
    function playWord(myTok, onEnd) {
      var end = function () { if (myTok === runTok) { try { onEnd && onEnd(); } catch (e) {} } };
      if (!window.Voice) { end(); return; }
      Voice.loadIndex().then(function () {
        if (myTok !== runTok) return null;
        return Voice.pick(keys());
      }).then(function (k) {
        if (myTok !== runTok) return;
        try { _w.keys = String(k || 'none'); } catch (eK) {}
        if (!k) {
          noClipT = setTimeout(end, 2400);
          return;
        }
        var p = Voice.play(k, { _skipOnAbort: true, onEnd: end });
        if (p && p.catch) p.catch(function () {});
      }).catch(function () {});
    }
    function speak(fromResume) {
      if (spoke || fired) return;
      if (!document.body.contains(c)) return;
      if (!fromResume && c.offsetParent === null) return;
      spoke = true;
      _w.spoke = 1; _w.visible = true;
      var myTok = ++runTok;
      clearTimers();
      guard = setTimeout(function () { finish('guard-8s', myTok); }, 8000);
      playWord(myTok, function () { finish('ended', myTok); });
    }
    c.__sayAgain = function () {
      var myTok = ++runTok;
      clearTimers();
      playWord(myTok, function () { if (!fired) finish('ended', myTok); });
    };
    c.__dispose = function () {
      runTok++;
      clearTimers();
      if (watch) { clearInterval(watch); watch = null; }
      if (!fired) spoke = false;
    };
    c.__resume = function () {
      if (watch) { clearInterval(watch); watch = null; }
      var stepDone = false;
      try { var i = idx(); stepDone = !!(i >= 0 && wrap.__done && wrap.__done(i)); } catch (eDn) {}
      if (!stepDone) { fired = false; spoke = false; _w.done = 0; }
      if (!fired) speak(true);
    };
    /* مراقبة أول ظهور (لو الخطوة اتعرضت قبل __resume) وتتقفل فورًا مع مغادرة الصفحة */
    var ticks = 0;
    var watch = setInterval(function () {
      if (!document.body.contains(c) || fired || spoke || ++ticks > 200) {
        clearInterval(watch); watch = null; return;
      }
      try { if (c.offsetParent !== null) { clearInterval(watch); watch = null; speak(); } } catch (e) {}
    }, 120);
    window.addEventListener('hashchange', function onHash() {
      if (!document.body.contains(c)) {
        window.removeEventListener('hashchange', onHash);
        c.__dispose();
      }
    });
  }

  /* نجوم لكل خطوة + خطوة أخيرة فيها النجوم وزر الدرس الجاي */
  function hookStars(wrap, bookId, idx, count) {
    if (!wrap || wrap.__starHooked) return;
    wrap.__starHooked = true;
    var earned = {};
    var orig = wrap.__complete;
    wrap.__complete = function (i, auto) {
      var first = !earned[i];
      if (typeof orig === 'function') orig(i, auto);
      /* النجمة لفعل من الطفل بس — الإتمام التلقائي (خطوة مفيهاش مهمة) مابيديش نجمة */
      if (first && !auto && i >= 0 && i < count) {
        earned[i] = true;
        /* مفيش نجمة لكل خطوة: نجمة الدرس مصدرها awardDone عند نهاية الدرس.
           السطر ده كان بيدي نجمة عند إتمام خطوة ١ (اسمع) — الطفل ياخد درس
           كامل وهو مالعملش حاجة. النقطة بتفضل تتعلم كعلامة تقدم بس. */
        var dots = [].slice.call(wrap.querySelectorAll('.step-dot'));
        if (dots[i]) { dots[i].classList.add('is-star'); dots[i].setAttribute('title', 'خطوة'); }
      }
      /* العدد الحقيقي دلوقتي — count بيتقرا عند الـmount و__addStep بتضيف
         خطوات بعده، فكان الاحتفال بيظهر عند ٥ من ٧ والدرس يقفل بدري. */
      /* v1024: مفيش شرط على رقم هنا. finish بتترسم وبعدين بتتخفي/تظهر
         حسب الخطوة المعروضة — قبل كده كانت بتظهر عند «٤ من ٥» لأن
         __count وقت النداء مكانش العدد النهائي. */
      finish(wrap, bookId, idx, Object.keys(earned).length);
    };
  }

  /* v1024: الصندوق بيتعرض بس لما تكون الخطوة المعروضة هي الأخيرة فعلًا.
     العدد والنقاط بيتقرأوا لحظة العرض — مش لحظة الإنشاء. */
  function syncFinish(wrap) {
    try {
      var box = wrap.querySelector('[data-finish]');
      if (!box) return;
      var total = (wrap.__count ? wrap.__count() : wrap.querySelectorAll('.step-card').length) || 0;
      var cur = (wrap.__cur ? wrap.__cur() : -1);
      var last = total - 1;
      if (cur < 0 || cur < last) { box.style.display = 'none'; return; }
      var doneN = box.getAttribute('data-done') || '0';
      var tEl = box.querySelector('[data-finish-t]');
      if (tEl) {
        tEl.textContent = total > 0
          ? ('خلّصت ' + ar(+doneN) + ' خطوة من ' + ar(total))
          : ('خلّصت ' + ar(+doneN) + ' خطوة');
      }
      var dots = box.querySelector('[data-finish-dots]');
      if (dots) {
        dots.innerHTML = '';
        for (var di = 0; di < (+doneN); di++) {
          var d0 = document.createElement('span');
          d0.style.cssText = 'width:10px;height:10px;border-radius:50%;background:#E8C15A;display:inline-block';
          dots.appendChild(d0);
        }
      }
      box.style.display = '';
    } catch (eSF) {}
  }

  function finish(wrap, bookId, idx, n) {
    if (wrap.querySelector('[data-finish]')) {
      try { wrap.querySelector('[data-finish]').setAttribute('data-done', String(n)); } catch (eD) {}
      syncFinish(wrap);
      return;
    }
    var box = document.createElement('div');
    box.setAttribute('data-finish', '1');
    box.setAttribute('data-done', String(n || 0));
    box.style.display = 'none';   /* v1024: بيتعرض بس عند آخر خطوة */
    box.style.cssText = 'margin:10px 0 4px;padding:12px;border-radius:16px;background:#FFFDF8;border:1.5px solid #E8C15A;text-align:center';
    var t = document.createElement('div');
    /* n = نجوم الكلمات اللي كسبها في صفحة الكتاب. الكارت كان بيقول «خطوة»
       وهو بيعدّ نجوم، فالطفل يشوف «خلّصت ٤ خطوة ★★★★» والدرس ٨ خطوات.
       دلوقتي بيقول النجوم وبيقول مجموع خطوات الدرس جنبها. */
    var _totalSteps = 0;
    try {
      var _sw = wrap.closest ? wrap.closest('.steps') : null;
      _totalSteps = _sw ? _sw.querySelectorAll('.step-dot').length : 0;
    } catch (eTS) {}
    /* n = خطوات الطفل في صفحة الكتاب (مش نجوم). البانر كان بيرسم n نجمة دهبية
       والهيدر مايزيدش — الطفل يقرا إنه كسب نجوم وهو مكسبش. */
    t.textContent = _totalSteps > 0
      ? ('خلّصت ' + ar(n) + ' خطوة من ' + ar(_totalSteps))
      : ('خلّصت ' + ar(n) + ' خطوة');
    t.setAttribute('data-finish-t', '1');
    t.style.cssText = 'font-size:15px;font-weight:900;color:#3B3226;margin-bottom:6px';
    box.appendChild(t);
    /* نقط الخطوات — مش نجوم. النجمة الحقيقية سطر لوحدها وبتظهر بس لو اتاخدت. */
    var st = document.createElement('div');
    st.setAttribute('data-finish-dots', '1');
    st.style.cssText = 'display:flex;gap:6px;justify-content:center;margin-bottom:8px;min-height:12px';
    for (var di = 0; di < Math.max(n, 0); di++) {
      var d0 = document.createElement('span');
      d0.style.cssText = 'width:10px;height:10px;border-radius:50%;background:#E8C15A;display:inline-block';
      st.appendChild(d0);
    }
    box.appendChild(st);
    try {
      if (window.__lessonStarsGained && window.__lessonStarsGained()) {
        var sl = document.createElement('div');
        sl.textContent = 'وكسبت نجمة';
        sl.style.cssText = 'font-size:14px;font-weight:900;color:#2F7D6B;margin-bottom:6px';
        box.appendChild(sl);
      }
    } catch (eSL) {}
    var nx = document.createElement('button');
    nx.type = 'button';
    nx.className = 'btn teal wide';
    nx.textContent = 'الدرس الجاي ←';
    nx.onclick = function () { location.hash = '#/dars/' + bookId + '/' + (idx + 1); };
    box.appendChild(nx);
    wrap.appendChild(box);
    /* نراقب الخطوة المعروضة: الصندوق يظهر عند آخر خطوة بس */
    try {
      if (wrap.__show && !wrap.__finishHooked) {
        wrap.__finishHooked = true;
        var _os = wrap.__show;
        wrap.__show = function () {
          var r = _os.apply(this, arguments);
          try { syncFinish(wrap); } catch (eSF2) {}
          return r;
        };
      }
    } catch (eFH) {}
    syncFinish(wrap);
  }

  function renumber(body) {
    var cards = [].slice.call(body.querySelectorAll('.step-card'));
    cards.forEach(function (c, i) {
      var h = c.querySelector('.step-h');
      if (!h) return;
      var t = String(h.textContent || '');
      h.textContent = ar(i + 1) + t.replace(/^[٠-٩0-9]+\s*\)?/, '');
    });
  }

  /* سطر «هيتعلم إيه» — عنصر واحد، مش بيتكرر، وبيتشال لما الدرس يتغيّر */
  function goalLine(ls) {
    try {
      /* دروس الحروف التمهيدية: كارت «هيتعلم إيه» بياخد ٦٠px وبيغطي زرار السماع،
         فمش بنعرضه في شاشة الحرف (الهدف مكتوب في تقرير الأهل).
         KG1/KG2: السطر بيتعرض — الهدف هو اللي بيقول للطفل هو بيتعلم إيه. */
      if (/^pre-(let|letters)/.test(String(ls.id || ''))) return;
      if (!ls.goal) return;
      var old = document.querySelector('[data-goal]');
      if (old && old.getAttribute('data-goal') === ls.id) return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var g = document.createElement('div');
      g.setAttribute('data-goal', ls.id);
      g.style.cssText = 'margin:6px 0 4px;padding:7px 12px;border-radius:14px;background:#FFFDF8;border:1.5px dashed #E4D8C3;font-size:13px;font-weight:800;color:#3B3226;text-align:right;line-height:1.45';
      g.innerHTML = '<span style="color:#0F766E">هيتعلم إيه: </span>' + ls.goal;
      var host = document.querySelector('.steps');
      if (host && host.parentNode) host.parentNode.insertBefore(g, host);
    } catch (e) {}
  }

  function run() {
    var m = /^#\/dars\/((?:pre|kg1|kg2)-[a-z0-9-]+)\/(\d+)$/.exec(location.hash || '');
    if (!m) return;
    var ls = lessonAt(m[1], m[2]);
    if (!ls) return;
    var body = document.querySelector('.steps-body');
    if (!body) return;
    /* v1017: KG1 بقى ليه صفحة كتاب زي التمهيدي — بنضيف خطوتَي «شوف الكلمة وقولها»
       و«صفحة الكتاب» بنفس الكود. KG2 لسه من غير صفحات (مستنية قرار). */
    var isKg1 = /^kg1-/.test(String(ls.id || ''));
    if (/^kg2-/.test(String(ls.id || ''))) { try { goalLine(ls); } catch (eG) {} return; }
    if (body.querySelector('[data-book-page="' + ls.id + '"]')) return;
    /* R8: هدف الدرس مكتوب قبل ما يبدأ */
    try { goalLine(ls); } catch (e) {}
    var wrap = document.querySelector('.steps');
    if (!wrap || !wrap.__addStep) return;
    /* v1023: التمهيدي ٥ خطوات — كارت الكلمة الزيادة مبيتضافش، لكن صفحة الكتاب
       بترجع. قبل كده الـguard كان بيوقف الاتنين، فالـ٣٨ صفحة كانت موجودة ومش
       بتترندر في أي درس. */
    var skipWord = !!window.__preFiveSteps;
    if (!skipWord && !body.querySelector('[data-word-pic="' + ls.id + '"]')) {
      wrap.__addStep(wordCard(ls), 1);
    }
    if (!body.querySelector('[data-book-page="' + ls.id + '"]')) {
      /* مكانها ٤: بعد يسمع → كلمة+صورة → يرسم/يكتب */
      /* رقم الصفحة كان ثابت «صفحة ١» في كل الدروس — بياخد رقم الدرس في كتابه من الـid */
      var bpNum = (function () {
        var m = /^pre-[a-z]+-(\d+)$/.exec(String(ls.id || ''));
        if (m) return +m[1] + 1;
        /* v1017: KG1 — الرقم من ترتيب الدرس في كتابه، مش من الـid (الـid مش متسلسل) */
        try {
          var _lv = CURRICULUM.filter(function (l) { return l.id === 'kg1'; })[0];
          var _n = 0;
          (_lv.subjects || []).forEach(function (su) {
            (su.books || []).forEach(function (bk) {
              (bk.lessons || []).forEach(function (l2, k2) { if (l2.id === ls.id) _n = k2 + 1; });
            });
          });
          return _n || 1;
        } catch (eN) { return 1; }
      })();
      var bpCard = card(ls, bpNum);
      /* الدوس على صفحة الكتاب = فعل الطفل اللي بياخد النجمة (مش إتمام تلقائي) */
      bpCard.style.cursor = 'pointer';
      bpCard.addEventListener('click', function () {
        try {
          var ix = -1;
          var all = [].slice.call(document.querySelectorAll('.step-card'));
          all.forEach(function (c2, k2) { if (c2 === bpCard) ix = k2; });
          if (ix >= 0 && wrap.__complete) wrap.__complete(ix);
        } catch (e) {}
      });
      wrap.__addStep(bpCard, 3);
    }
    if (wrap) hookStars(wrap, m[1], +m[2], wrap.__count ? wrap.__count() : body.querySelectorAll('.step-card').length);
    try { window.__preBookPage = ls.id; } catch (e) {}
  }

  function schedule() { setTimeout(run, 700); setTimeout(run, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
  window.addEventListener('hashchange', schedule);
})();
