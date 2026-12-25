/* عالم حمزة — مكوّن خطوات الدرس (١ اسمع → ٢ اكتب → ٣ العب/كرّر)
   مكوّن واحد لكل الدروس: بيخفي كل خطوة لحد ما الطفل يخلص اللي قبلها. */
(function () {
  /* R12b: مفتاح الخطوات لكل طفل — عزل بالمفتاح، مش مسح عند التبديل */
  /* P0: مفتاح الخطوات لكل طفل بمعرّف البروفايل — نفس منطق starsKey في app.js */
  window.stepsKey = function (id) {
    var code = '';
    try { code = (window.childScope && window.childScope()) || ''; } catch (e) { code = ''; }
    if (!code) {
      try { code = String(JSON.parse(localStorage.getItem('rodaty.srv.cfg') || '{}').kid || '').toUpperCase(); } catch (e2) { code = ''; }
    }
    return code ? ('rodaty_steps_' + code + '__' + id) : ('rodaty_steps_' + id);
  };
  window.stepsGet = function (id) {
    var k = window.stepsKey(id), v = null;
    try { v = localStorage.getItem(k); } catch (e) { v = null; }
    /* المرحلة ٠: مفيش نسخ من المفتاح العام. المفتاح القديم أرشيف للاستعادة بس. */
    return v;
  };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  window.LessonSteps = function (opts) {
    var mountedAt = Date.now();
    opts = opts || {};
    var steps = (opts.steps || []).filter(function (st) { return st && st.node; });
    var wrap = el('div', 'steps');
    var bar = el('div', 'steps-dots');
    var body = el('div', 'steps-body');
    var next = el('button', 'btn sun wide steps-next', 'التالي ←');
    next.type = 'button';
    /* شريط سفلي واحد: «التالي» + أي زرار تاني جنبه (زي «اسمع تاني») — مفيش تراكب */
    var foot = el('div', 'steps-foot');
    var extra = el('div', 'steps-extra');
    foot.appendChild(extra);
    foot.appendChild(next);
    var storeKey = opts.storeKey || null;
    /* البوّابة على حالة الجلسة الحالية بس. التقدّم المحفوظ (opts.doneUpTo) كان بيفتح
       الخطوات من أول لحظة للطفل اللي بيعيد الدرس — اتقاس: بروفايل حمزة، الدرس متخلص
       قبل كده (rodaty_steps_preset-hamza__kg1-ar-let-01=3) ⇒ «خلّص الدرس» مفعّل
       واللوحة data-progress=0 · data-stroke=0. الطفل اللي بيعيد لازم يكتب تاني. */
    var done = steps.map(function (st) { return !!st.done; });
    var lock = el('div', 'steps-lock', '');
    lock.setAttribute('role', 'status');
    lock.setAttribute('aria-live', 'polite');

    var lbl = el('span', 'steps-lbl', '');
    /* الأيقونة الصغيرة كانت بتتقري كحرف عربي («س»/«د») — شيلناها، الزر نص واضح */
    var restart = el('button', 'steps-restart', 'ابدأ من جديد');
    restart.type = 'button';
    restart.setAttribute('aria-label', 'ابدأ الدرس من مرحلة ١');
    restart.onclick = function (e) {
      e.preventDefault();
      try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e1) {}
      /* v1045: «ابدأ من جديد» لازم يصفّر كروت الخطوات كمان — كانت بطاقة الكتابة
         بترجع مرسومة والخطوة مفتوحة، فالطفل بيكمل من غير ما يكتب */
      try {
        var _cards = document.querySelectorAll('.gt-card');
        for (var _ci = 0; _ci < _cards.length; _ci++) { if (_cards[_ci].__reset) _cards[_ci].__reset(); }
      } catch (eR1) {}
      /* «ابدأ من جديد» = البوّابات تقفل تاني. النجوم المحفوظة برّه الحالة دي. */
      try { for (var _di = 0; _di < done.length; _di++) done[_di] = false; unlockedOnce = []; } catch (eR2) {}
      show(0);            /* النجوم المحفوظة مش بتتمسح — هي للطفل مش للجلسة */
      try { window.scrollTo({ top: 0 }); } catch (e2) {}
    };
    bar.appendChild(lbl);
    /* اسم الدرس: «حرف الألف» — من نفس مصدر حرف الدرس */
    if (opts.label) {
      var lname = el('span', 'steps-lesson', String(opts.label));
      lname.setAttribute('dir', 'rtl');
      bar.appendChild(lname);
    }
    bar.appendChild(restart);
    function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
    var dots = [];
    /* خانات نقط محجوزة للخطوات اللي بتتضاف بعدين — المؤشر يبان كامل من أول فريم */
    var ghosts = Math.max(0, (+opts.extraDots || 0));
    for (var g0 = 0; g0 < ghosts; g0++) { bar.appendChild(el('span', 'step-dot is-ghost')); }
    steps.forEach(function (st, i) {
      var d = el('span', 'step-dot' + (i === 0 ? ' is-on' : ''));
      d.setAttribute('data-step', String(i + 1));
      /* أي مرحلة: دوس عليها تروح لها (مفيش قفل ومفيش ترتيب إجباري) */
      /* رقم النقطة من مكانها الحقيقي في الشريط وقت الدوس — مش من رقم متخزن.
         (اتقاس: دوس النقطة ٥ كان بيفتح خطوة ٣) */
      (function (kk, node) {
        d.onclick = function () {
          var i2 = kk;
          try {
            var all = [].slice.call(bar.querySelectorAll('.step-dot'));
            all = all.filter(function (x) { return !x.classList.contains('is-ghost'); });
            var at = all.indexOf(node);
            if (at >= 0 && at < steps.length) i2 = at;
          } catch (eDot) {}
          show(i2);
        };
        d.setAttribute('role', 'button'); d.setAttribute('tabindex', '0');
      })(i, d);
      dots.push(d);
      bar.appendChild(d);
      st.node.classList.add('step-node');
      try { st.node.dataset.stepIdx = String(i + 1); } catch (eIdx) {}
      /* الكارت ياخد عرض الشاشة كامل — كان بينكمش لعرض محتواه (~٢١٤px جوّه ٣٤٠) */
      try {
        st.node.style.setProperty('width', '100%', 'important');
        st.node.style.setProperty('max-width', '100%', 'important');
        st.node.style.setProperty('box-sizing', 'border-box', 'important');
      } catch (eW0) {}
      body.appendChild(st.node);
    });

    var cur = 0;
    /* القفل أحادي الاتجاه: أي خطوة اتفتحت مرة مابتتقفلش تاني في نفس الجولة.
       (كان الصوت اللي يفشل بعد الفتح بيرجّع «التالي» مقفول والطفل يتحبس.) */
    var unlockedOnce = [];
    /* v1046: حالة «التالي» دالة على حالة الكارت، مش تبديل بيتغلب فيه اللي بيجري أخيرًا.
       خطوة الكتابة مفتوحة فقط لو الحرف اتكتب فعلًا في المحاولة الحالية:
       data-progress = 100 والكارت شايل gt-won. أي حدث (احتفال متأخر، إعادة رسم،
       restart) بينادي refresh، وrefresh بيسأل الحالة — فترتيب الأحداث مابقاش مهم. */
    function cardGate(node) {
      try {
        if (!node || !node.querySelector) return null;
        var cv = node.querySelector('.gt-canvas, .tp-canvas');
        if (!cv) return null;
        var card = node.querySelector('.gt-card') || cv;
        var prog = +(cv.getAttribute('data-progress') || 0) || 0;
        var won = false;
        try { won = !!(card.classList && card.classList.contains('gt-won')); } catch (eW1) {}
        return { prog: prog, won: won, ok: prog >= 100 && won };
      } catch (eCg) { return null; }
    }
    function computeOk(i) {
      var st = steps[i] || null;
      var g = st ? cardGate(st.node) : null;
      if (g) return g.ok;
      var _isGame = !!(st && st.node && st.node.querySelector && st.node.querySelector('.fl-game'));
      if (_isGame) { try { return !!document.querySelector('.fl-card.is-solved'); } catch (eG2) {} }
      return !!(done[i] || unlockedOnce[i]);
    }
    window.__gateLog = window.__gateLog || [];
    function refresh() {
      if (done[cur]) unlockedOnce[cur] = true;
      var ok = computeOk(cur);
      try {
        var _g = cardGate(steps[cur] && steps[cur].node);
        if (window.__gateLog.length < 300) window.__gateLog.push({ t: Date.now(), i: cur, prog: _g ? _g.prog : null, won: _g ? _g.won : null, ok: ok, reason: _g ? 'card' : 'done' });
      } catch (eGl) {}
      /* v942: خطوة اللعبة (آخر خطوة) مقفولة إلا لو اللعبة محلولة فعلاً في الجلسة دي.
         القفل بيتحسب وقت الرسم من حالة الـDOM — مش من علم قديم ولا من مسار سابق.
         كان الزرار بيفتح قبل الإجابة في مسار دخول مباشر/reload. */
      try {
        var _isGameStep = !!(steps[cur] && steps[cur].node && steps[cur].node.querySelector && steps[cur].node.querySelector('.fl-game'));
        if (_isGameStep) ok = !!document.querySelector('.fl-card.is-solved');
      } catch (eGS) {}
      next.disabled = !ok;
      next.classList.toggle('is-locked', !ok);
      next.setAttribute('aria-disabled', ok ? 'false' : 'true');
      /* أرقام عربية-هندية (قاعدة المحتوى: أي رقم بيشوفه الطفل = ١٢٣).
         الـbdi + dir=ltr بيتحفظوا عشان ترتيب «١ / ٥» مايتقلبش. */
      var _an = function (v) { try { return (window.App && App.arNum) ? App.arNum(v) : String(v); } catch (e) { return String(v); } };
      /* v997: قرار المالك — «خطوة ٤ / ٤» بأرقام لاتينية وشرطة مايلة مش مقبول.
         بنكتبها كلام: «خطوة أربعة من أربعة». */
      var _wNum = function (n) {
        var w = ['', 'واحدة', 'اثنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
        return w[n] || _an(n);
      };
      /* الخطوات الديناميكية بتتضاف بعد الـmount، فالعدد الكلي كان بيظهر ٥
         وبعد لحظة ٧. بنخفي الكلي لحد ما القايمة تستقر، وبعدها بنرسمه مرة واحدة. */
      var _settled = (Date.now() - mountedAt) > 1200;
      lbl.innerHTML = 'خطوة <bdi class="stp-n" dir="rtl">' + _wNum(Math.min(cur + 1, steps.length)) +
        (_settled ? (' من ' + _wNum(steps.length)) : '') + '</bdi>';
      if (!_settled && !wrap.__settleT) {
        /* إعادة الرسم (show) كانت بتعيد بناء DOM الخطوة، والصوت اللي جوّاها بيتقطع
           (مقيس: pre-let-0.mp3 اتقطع عند ٠٫٥٤ و٠٫٦٨ و٢٫٥٢ث). تحديث العدد محتاج refresh بس. */
        wrap.__settleT = setTimeout(function () { wrap.__settleT = null; try { refresh(); } catch (eST) {} }, 1250);
      }
      var ghosts = bar.querySelectorAll('.step-dot.is-ghost');
      for (var gi = ghosts.length - 1; gi >= 0; gi--) { if (ghosts[gi].parentNode) ghosts[gi].parentNode.removeChild(ghosts[gi]); }
      /* «اختبر نفسك» ميظهرش قبل ما الطفل يخلّص كل خطوات الدرس */
      var allDone = done.length > 0 && done.every(function (x) { return !!x; });
      if (allDone && !window.__inTestStep && cur === steps.length - 1) {
        var tests = document.querySelectorAll('.dh-test');
        for (var ti = 0; ti < tests.length; ti++) tests[ti].style.display = '';
      }
      /* النقاط لازم تطابق الخطوة الحالية بالظبط */
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === cur);
        d.classList.toggle('is-done', k < cur);
        d.classList.remove('is-ghost');
      });
      var _stCur = steps[cur] || {};
      var todo = (_stCur.node && _stCur.node.dataset && _stCur.node.dataset.todo) || _stCur.todo || 'خلّص اللي في إيدك الأول';
      /* v995: خطوة مفيهاش أي حاجة الطفل يعملها = خطوة قراءة، مش تقفل «التالي».
         كان فيه deadlock: خطوة «شوف الحرف» بتستنى لعبة، واللعبة مش بتتبني لو
         كلمات الحرف ملهاش صور ⇒ الزرار مقفول للأبد والطفل محبوس (٢٥ حرف من ٣٣). */
      try {
        if (!ok && _stCur.node && _stCur.node.querySelector) {
          var _inter = _stCur.node.querySelector('.fl-game, .gt-canvas, .mic-wrap, .step-game, [data-tap], input, select, textarea');
          var _btns = Array.prototype.filter.call(_stCur.node.querySelectorAll('button'), function (b) {
            return !/(steps-next|step-hear|say-again|say-btn|mic-skip)/.test(b.className || '');
          });
          if (!_inter && !_btns.length) { ok = true; todo = ''; unlockedOnce[cur] = true; }
        }
      } catch (eReadOnly) {}
      /* الحساب ده بعد ما الزرار اتظبط فوق (سطر next.disabled) — لازم نعيده */
      try {
        next.disabled = !ok;
        next.classList.toggle('is-locked', !ok);
        next.setAttribute('aria-disabled', ok ? 'false' : 'true');
      } catch (eRe0) {}
      lock.textContent = ok ? '' : ('فاضل: ' + todo);
      lock.style.display = (ok || window.__lessonDone) ? 'none' : '';
      /* الزرار ميقولش «خلّص الدرس» وهو مقفول — يقول اللي المفروض يتعمل */
      var last = (cur === steps.length - 1);
      /* النص المقفول يقول اللي مطلوب فعلاً — مش «العب الأول» في خطوة المراجعة */
      var _lockLbl = document.querySelector('.fl-game') ? 'التالي' : (/كلمة|كلمات/.test(todo) ? 'التالي' : (/العب|لعبتين/.test(todo) ? 'العب الأول' : (/جاوب|مراجعة/.test(todo) ? 'جاوب الأول' : 'كمّل الأول')));
      next.textContent = last ? (ok ? 'خلّص الدرس' : _lockLbl) : 'التالي ←';
    }
    function complete(i, auto) {
      if (i < 0 || i >= steps.length) return;
      done[i] = true;
      if (storeKey) { try { var n = Math.max(+(localStorage.getItem(storeKey) || 0), i + 1); localStorage.setItem(storeKey, String(n)); } catch (e) {} }
      refresh();
    }
    wrap.__complete = function (i, auto) { return complete(i, auto); };
    /* الشاشة تحدّث «فاضل: …» من غير ما تغيّر الخطوة (خطوة الكتابة بتقول الضربة الناقصة) */
    wrap.__refresh = function () { try { refresh(); } catch (eR) {} };
    /* «امسح»: الخطوة ترجع مقفولة — التقدّم اللي اتمسح مش إتمام */
    wrap.__undo = function (i) { try { if (i >= 0 && i < done.length) { done[i] = false; refresh(); } } catch (eU) {} };
    /* إتمام الخطوة الأخيرة من غير ما نغيّر الخطوة المعروضة:
       بيستخدمها مسار نجاح المايك ومسار «كمّل من غير المايك» */
    wrap.__finish = function () { done[steps.length - 1] = true; refresh(); };
    wrap.__cur = function () { return cur; };
    wrap.__len = function () { return steps.length; };
    function show(i) {
      /* حصر الرقم: أي مناداة برقم أكبر من عدد الخطوات كانت بتخفي كل الكروت
         وتقفل «التالي» → شاشة فاضية والدرس بيقف (عيب على v640). */
      i = Math.max(0, Math.min(steps.length - 1, +i || 0));
      /* v1047: أي خطوة بنسيبها بتقفل مؤقتاتها، واللي بندخلها بتصفّر حالتها.
         كان مؤقت الكتابة (٣٠٠ms) شغّال والطفل في خطوة تانية. */
      try {
        var _leave = steps[cur];
        if (_leave && _leave.node && _leave.node !== (steps[i] && steps[i].node) && _leave.node.__dispose) _leave.node.__dispose();
      } catch (eLv) {}

      /* قناة صوت واحدة: أي صوت من الخطوة اللي فاتت بيتوقف قبل ما الجديدة تبدأ.
         بس مش لما نعيد رسم نفس الخطوة: الـre-render بعد ١٢٥٠ms كان بيقتل
         كليب الدرس وهو شغّال (مقيس: ٠٫٦٨ث من ٢٫٨٩ث = ٢٤٪). */
      var _sameStep = (i === cur);
      if (!_sameStep) { try { if (window.AudioBus) AudioBus.stopAll(); } catch (eAB) {} }
      cur = i;
      try {
        var _enter = steps[cur];
        if (_enter && _enter.node && _enter.node.__resume) _enter.node.__resume();
      } catch (eEn) {}
      unlockedOnce = [];   /* إعادة الضبط عند تغيير الخطوة بس */
      /* الخطوة اللي مش نشطة: تتشال من الشجرة الوظيفية — مش بس display:none.
         كل زرار/إنبت جوّاها بيتقفل (disabled + tabindex -1 + inert) عشان
         «خلّصت الحرف» أو «قلتها» مايتداسوش وانت في اللعبة. */
      function gateStep(node, on) {
        try {
          if (!node) return;
          node.style.display = on ? '' : 'none';
          if (on) { node.removeAttribute('inert'); node.removeAttribute('aria-hidden'); }
          else { node.setAttribute('inert', ''); node.setAttribute('aria-hidden', 'true'); }
          var ctl = node.querySelectorAll('button, input, select, textarea, a[href], [tabindex]');
          for (var ci = 0; ci < ctl.length; ci++) {
            var e = ctl[ci];
            if (e.__gateDis === undefined) e.__gateDis = !!e.disabled;
            if (on) { if (!e.__gateDis) e.disabled = false; if (e.__gateTab !== undefined) { try { e.tabIndex = e.__gateTab; } catch (e2) {} } }
            else { e.disabled = true; if (e.__gateTab === undefined) e.__gateTab = e.tabIndex; try { e.tabIndex = -1; } catch (e3) {} }
          }
        } catch (eG) {}
      }
      steps.forEach(function (st, k) { gateStep(st.node, k === i); });
      /* v972: خطوة الدرس بتتسجّل في تاريخ المتصفح بـreplaceState (مش push) */
      try { if (window.Nav && Nav.setStep) Nav.setStep(i); } catch (eNS) {}
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        d.classList.toggle('is-done', k < i);
      });
      /* v1034: ترقيم موحّد لكل كروت الخطوات بترتيب الـDOM. كان كل باني خطوات
         بيرقّم بطريقته، وأي درس يزيد كروته (زي كروت الآيات) كان بيطلع «undefined)». */
      try {
        var _cardsN = wrap.querySelectorAll('.step-card');
        for (var _ni = 0; _ni < _cardsN.length; _ni++) {
          var _hh = _cardsN[_ni].querySelector('.step-h');
          if (!_hh) continue;
          var _raw = String(_hh.textContent || '');
          var _body = _raw.replace(/^\s*(?:undefined|[٠-٩0-9]+)\s*\)\s*/, '');
          var _num = String(_ni + 1).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
          if (_raw !== _num + ') ' + _body) _hh.textContent = _num + ') ' + _body;
        }
      } catch (eNum) {}
      next.style.display = window.__lessonDone ? 'none' : '';   /* الدرس خلص؟ مفيش زرار تاني — الشريط هو الفعل */
      refresh();
      /* خطوة مفيهاش مهمة (نص بس) مينفعش تقفل «التالي» — الطفل مش هيعرف يعمل إيه */
      setTimeout(function () {
        if (cur !== i) return;
        var node = steps[i] && steps[i].node;
        if (!node) return;
        var btns = [].slice.call(node.querySelectorAll('button')).filter(function (b) {
          /* say-btn: سماع · kid-full: النص للكبير · kid-next: تنقّل جوّه الكارت
             steps-next: الزرار نفسه. كل دي مش «مهمة» على الخطوة.
             وكمان أي زرار مخفي (زي «خلّصت الدرس» اللي بيظهر بعد النطق) مش مهمة. */
          if (/(say-btn|say-again|kid-full|kid-next|steps-next)/.test(b.className || '')) return false;
          if (b.offsetParent === null) return false;
          return true;
        });
        var task = btns.length || node.querySelector('input, canvas, textarea, .mic-wrap, .trace-pad');
        /* خطوة فيها ألعاب/اختبار ممنوع تتم لوحدها: الألعاب بتركّب بعد فتح الخطوة،
           فكانت بتتحسب «مفيش مهمة» وتفتح «التالي» قبل ما الطفل يلعب حاجة */
        var noAuto = !!(node.dataset && node.dataset.noAuto === '1');
        if (!task && !noAuto) complete(i, true);   /* إتمام تلقائي: مش فعل طفل، ومينفعش ياخد نجمة عليه */
      }, 450);
      /* موازنة الفراغ: خطوة قصيرة في حاوية طويلة كانت بتسيب فراغ ميت تحت
         (مقيس ~١٤٠px في درس السورة). بنوسّط المحتوى لو الفراغ > ٦٠px.
         مش بنلمس align-items لو حد ظابطه inline (خطوة السورة الطويلة بتسكرول). */
      setTimeout(function () {
        try {
          if (cur !== i || !body) return;
          var node = steps[i] && steps[i].node;
          if (!node || !node.offsetHeight) return;
          if (body.style.getPropertyValue('align-items')) return;
          var gap = body.clientHeight - node.getBoundingClientRect().height;
          if (gap > 60) body.style.setProperty('justify-content', 'center', 'important');
          else body.style.removeProperty('justify-content');
        } catch (eFB) {}
      }, 230);
      if (opts.onStep) opts.onStep(i);
      /* اللوحة بتترسم وهي مخفية بعرض صفر — نعيد الرسم بعد ما تظهر */
      setTimeout(function () {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }, 60);
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }

    next.onclick = function (e) {
      e.preventDefault();
      /* v900: الزرار اللي شكله مفتوح لازم ينقل. لو الخطوة مفتوحة بـunlockedOnce
         (فك الحبس) والشرط لسه مش متحقق، بنعتبرها مكتملة وقت الدوس — قبل كده
         كان الزرار disabled=false والدوسة بترجع من غير أي حاجة = الطفل بيتحبس. */
      if (!done[cur]) {
        /* v972: خطوة اللعبة — اللعبة نفسها بتفتح الزرار (find-letter.js بيعمل
           disabled=false) من غير ما تسجّل الخطوة «خلصت»، فالزرار كان بيبان
           مفتوح والدوسة مابتعملش حاجة: الدرس مايخلصش ولا نجمة تطلع.
           دلوقتي: اللعبة محلولة ⇒ الخطوة خلصت وقت الدوس. */
        var _solvedGame = false;
        try {
          var _sn = steps[cur] && steps[cur].node;
          _solvedGame = !!(_sn && _sn.querySelector && _sn.querySelector('.fl-card.is-solved'));
        } catch (eSG) {}
        if (unlockedOnce[cur] || _solvedGame) { try { complete(cur); } catch (eU9) {} }
        else { refresh(); return; }
      }
      try { wrap.__touched = true; } catch (eT) {}
      if (cur < steps.length - 1) { show(cur + 1); return; }
      /* صوت الانتقال في نهاية الدرس بس — بين الخطوات كان بيتسابق مع صوت الخطوة الجديدة */
      try { if (window.Voice && Voice.has && Voice.has('ui-next')) Voice.play('ui-next'); } catch (eNX) {}
      if (opts.onLast) opts.onLast();               /* آخر خطوة: الطفل هو اللي بيخلّص بنفسه */
    };

    if (steps.length > 1) {
      wrap.appendChild(bar);
    }
    wrap.appendChild(body);
    wrap.appendChild(foot);
    wrap.appendChild(lock);
    /* نرجع من أول خطوة لسه ما خلصتش — التقدّم المحفوظ ما يضيعش */
    /* مطلب: فتح الحرف دايمًا يبدأ من مرحلة ١ — مفيش استئناف من نص الدرس */
    var startAt = 0;
    show(startAt);
    wrap.__show = show;
    wrap.__extra = extra;
    wrap.__foot = foot;
    wrap.__done = function (i) { return !!done[i]; };
    /* خطّاف اختبار داخلي: يفتح خطوة برقمها من غير المرور بالمايك/التتبع.
       مش ميزة للمستخدم ومفيش أي زرار بيستخدمه. */
    wrap.__show = function (i) { try { show(i); } catch (eSh) {} };
    try { window.__lessonSteps = wrap; } catch (eLS2) {}
    wrap.__count = function () { return steps.length; };
    /* إضافة خطوة جديدة بعد البناء (بتستخدمها خطوات التمهيدي: كلمة+صورة وصفحة الكتاب)
       بتتسجّل جوه قايمة الخطوات نفسها، فبتتخفي/تظهر مع «التالي» زي أي خطوة، وبتاخد نقطة. */
    wrap.__addStep = function (node, at) {
      if (!node) return;
      var prevNode = steps[cur] ? steps[cur].node : null;
      var i = (at == null) ? steps.length : Math.max(0, Math.min(at, steps.length));
      node.classList.add('step-node');
      steps.splice(i, 0, { node: node });
      done.splice(i, 0, false);
      /* بناخد مكان نقطة محجوزة لو فيه، وإلا نضيف واحدة جديدة */
      var ghost = bar.querySelector('.step-dot.is-ghost');
      var d = ghost || el('span', 'step-dot');
      if (ghost) ghost.classList.remove('is-ghost');
      dots.splice(i, 0, d);
      if (!ghost) {
        if (dots[i + 1] && dots[i + 1].parentNode) dots[i + 1].parentNode.insertBefore(d, dots[i + 1]);
        else bar.appendChild(d);
      }
      if (steps[i + 1]) body.insertBefore(node, steps[i + 1].node);
      else body.appendChild(node);
      bar.style.display = '';
      dots.forEach(function (x, k) { x.setAttribute('data-step', String(k + 1)); });
      var ARN = ['\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668'];
      steps.forEach(function (st, k) {
        var h = st.node.querySelector('.step-h');
        /* v1003: الأرقام كانت فردية بس في المسح، فرقم من خانتين (١٠/١١) كان بيسيب
           خانته التانية في العنوان — «٤) ٠) صفحة الكتاب» في آخر درسين من الأرقام.
           بقى بيمسح أي عدد من الأرقام العربية (بما فيها ٠). */
        if (h) h.textContent = h.textContent.replace(/^[\u0660-\u0669]+\s*\)?\s*/, ARN[k] + ') ');
      });
      /* R4: منمسكش الرقم — نمسك نفس عقدة الخطوة الحالية وندوّر عليها بعد الإضافة.
         قبل كده كانت الإضافة قبل الخطوة الحالية بتزقّ الرقم وتنطّ الطفل خطوات لقدام. */
      /* الطفل لسه مابدأش: أول تركيب لازم يبدأ من خطوة ١ — الخطوات اللي
         بتتحقن قبل الخطوة الحالية كانت بتزحزح الرقم لـ٣ والطفل يشوف نص الدرس. */
      if (!wrap.__touched) { cur = 0; show(0); return; }
      var keep = prevNode;
      if (keep) {
        var at2 = -1;
        for (var q = 0; q < steps.length; q++) if (steps[q].node === keep) { at2 = q; break; }
        if (at2 >= 0) cur = at2;
      }
      show(cur);
    };
    /* لو خطوة اتشالت (مفيش مقطع صوت للدرس) نعيد ترقيم الباقي */
    wrap.__drop = function (i) {
      if (steps.length <= 1 || !steps[i]) return;
      if (steps[i].node.parentNode) steps[i].node.parentNode.removeChild(steps[i].node);
      if (dots[i] && dots[i].parentNode) dots[i].parentNode.removeChild(dots[i]);
      steps.splice(i, 1);
      dots.splice(i, 1);
      if (steps.length < 2) bar.style.display = 'none';
      /* نعيد ترقيم عناوين الخطوات (١) ٢) ٣)) بعد الحذف */
      var ARN = ['\u0661', '\u0662', '\u0663', '\u0664', '\u0665'];
      steps.forEach(function (st, k) {
        var h = st.node.querySelector('.step-h');
        /* v1004: نفس عيب __addStep — رقم واحد بس كان بيتمسح، فـ«١٠)» كانت تسيب «٠)». */
        if (h) h.textContent = h.textContent.replace(/^[\u0660-\u0669]+\s*\)?\s*/, ARN[k] + ') ');
      });
      show(0);
    };
    return wrap;
  };
})();
