/* عالم حمزة — نظام الرجوع الواحد (v972)
   المشكلة اللي بيحلها:
   - كل التنقّل كان `location.hash = …` فتاريخ المتصفح هو اللي بيتحرك،
     وضغطة الرجوع من جوّه الدرس كانت بتطلع من الدرس كله، وبعد كام ضغطة
     كانت بتوصل لـabout:blank (الطفل بيخرج من التطبيق).
   - كل شاشة كان لها زرار رجوع مكتوب بالإيد في مكان تاني، فكل واحد بيروح
     مكان مختلف.

   الحل: ستاك واحد [{hash, step}] + دالة navBack() واحدة.
   - أي انتقال لقدّام: المتصفح بيعمل push (زي ما كان)، والستاك بيتسجّل هنا.
   - تغيير خطوة الدرس: replaceState على نفس المدخل (مش push) — فالرجوع
     مابيطلعش من التطبيق.
   - المدخل الأول (base) محمي: أي رجوع تحته بيرجّع الطفل للرئيسية جوّه التطبيق.
*/
(function () {
  'use strict';

  var cur = 1;                 /* رقم مدخل التاريخ الحالي */
  var stack = [];              /* [{ni, hash, step}] */
  var replacing = false;       /* location.replace جاي من عندنا */
  var popping = false;         /* الرجوع/التقدّم بيتعالج في popstate */
  var armed = false;

  function hashNow() { return location.hash || '#/home'; }
  function urlFor(h) { return location.pathname + location.search + h; }

  function stamp(ni, step) {
    var st = { ni: ni, h: hashNow(), step: step || 0, hamzaNav: 1 };
    try { history.replaceState(st, '', location.href); } catch (e) {}
    return st;
  }

  function arm() {
    if (armed) return;
    armed = true;
    /* المدخل اللي الصفحة اتفتحت عليه = ٠ (محمي) */
    try { history.replaceState({ ni: 0, h: hashNow(), base: 1, hamzaNav: 1 }, '', location.href); } catch (e) {}
    /* المدخل النشط = ١ — عشان أول رجوع يقع على ٠ اللي بنحميه */
    try { history.pushState({ ni: 1, h: hashNow(), step: 0, hamzaNav: 1 }, '', location.href); } catch (e) {}
    cur = 1;
    stack = [{ ni: 1, hash: hashNow(), step: 0 }];
    armedAt = Date.now();
  }

  function render() {
    try { if (window.App && App.render) App.render(); } catch (e) {}
  }

  /* الرجوع لتحت المدخل المحمي: ممنوع نخرج من التطبيق */
  function reArm() {
    cur = cur + 1;
    stack = [{ ni: cur, hash: '#/home', step: 0 }];
    popping = true;
    try { history.pushState({ ni: cur, h: '#/home', step: 0, hamzaNav: 1 }, '', urlFor('#/home')); } catch (e) {}
    render();
    setTimeout(function () { popping = false; }, 40);
  }

  var armedAt = 0;
  window.addEventListener('popstate', function (e) {
    if (!armed) return;
    /* ضجيج الإقلاع: بعض المتصفحات بتبعت popstate بحالة فاضية أول ما الصفحة
       تفتح (وبعد الريلود). ده مش رجوع — لو إحنا لسه على مدخلنا الحالي
       (history.state فيه رقم) والحدث جاي بحالة فاضية، بنتجاهله. */
    if (Date.now() - armedAt < 400) return;
    var st = e.state;
    /* المدخلات اللي إحنا بنحط عليها أرقام بس هي اللي بنتعامل معاها.
       popstate بحالة فاضية = ضجيج المتصفح (بيتبعت مع أول تغيير هاش)،
       ولو اتعاملنا معاه كأنه رجوع كنا بنطيّر الطفل للرئيسية. */
    if (!st || st.ni == null) return;
    if (st.ni <= 0) { reArm(); return; }
    popping = true;
    cur = st.ni;
    stack = stack.filter(function (x) { return x.ni <= cur; });
    if (!stack.length || stack[stack.length - 1].ni !== cur) {
      stack.push({ ni: cur, hash: hashNow(), step: st.step || 0 });
    }
    setTimeout(function () { popping = false; }, 40);
  });

  window.addEventListener('hashchange', function () {
    if (!armed || popping) return;
    var h = hashNow();
    var top = stack[stack.length - 1];
    if (replacing) {
      replacing = false;
      if (top) { top.hash = h; top.step = 0; }
      stamp(cur, 0);
      return;
    }
    if (top && top.hash === h) { stamp(cur, top.step || 0); return; }
    cur = cur + 1;
    stack.push({ ni: cur, hash: h, step: 0 });
    stamp(cur, 0);
  });

  var Nav = {
    /* تنقّل لقدّام — المتصفح بيعمل push والستاك بيتسجّل في hashchange */
    go: function (hash) {
      if (!hash) hash = '#/home';
      if (location.hash === hash) { render(); return; }
      location.hash = hash;
    },
    /* تنقّل بياخد مكان الشاشة الحالية (مش بيكبر التاريخ) */
    replace: function (hash) {
      if (!hash) return;
      if (location.hash === hash) { render(); return; }
      replacing = true;
      try { location.replace(urlFor(hash)); }
      catch (e) { replacing = false; location.hash = hash; }
    },
    /* خطوة الدرس: replaceState — مفيش مدخل جديد في التاريخ */
    setStep: function (i) {
      var top = stack[stack.length - 1];
      if (top) top.step = +i || 0;
      stamp(cur, +i || 0);
    },
    stackBack: function () {
      if (stack.length > 1) { history.back(); return; }
      Nav.replace('#/home');
    },
    depth: function () { return stack.length; },
    back: function () { return navBack(); }
  };
  window.Nav = Nav;

  function findLesson(lessonId) {
    var out = null;
    try {
      (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []).forEach(function (lv) {
        (lv.subjects || []).forEach(function (su) {
          (su.books || []).forEach(function (bk) {
            (bk.lessons || []).forEach(function (ls, k) {
              if (String(ls.id) === String(lessonId)) out = { book: bk.id, idx: k, level: lv.id };
            });
          });
        });
      });
    } catch (e) {}
    return out;
  }

  /* الجسر: رجوعه = آخر خطوة في الدرس اللي جاي منه */
  function backToLastStep(lessonId) {
    var f = findLesson(lessonId);
    if (!f) { Nav.replace('#/lessons'); return; }
    Nav.replace('#/dars/' + f.book + '/' + f.idx);
    setTimeout(function () {
      try {
        var sw = window.__lessonSteps;
        if (sw && sw.__show && sw.__len) sw.__show(sw.__len() - 1);
      } catch (e) {}
    }, 420);
  }

  /* دالة الرجوع الواحدة — كل أزرار الرجوع بتناديها */
  function navBack() {
    var h = hashNow();
    var m;

    /* ١) الدرس: خطوة خطوة، وآخر خطوة ترجع لصفحة المستوى (نفس المستوى) */
    m = /^#\/dars\/([^\/?]+)(?:\/(\d+))?/.exec(h);
    if (m) {
      if (m[2] != null) {
        var sw = window.__lessonSteps;
        var c = (sw && sw.__cur) ? +sw.__cur() : 0;
        if (sw && c > 0) {
          try { sw.__show(c - 1); } catch (e) {}
          Nav.setStep(c - 1);
          return;
        }
        Nav.replace('#/dars/' + m[1]);
        return;
      }
      Nav.replace('#/lessons');
      return;
    }

    /* ٢) الجسر: آخر خطوة في الدرس */
    m = /^#\/bridge\/([^\/?]+)/.exec(h);
    if (m) { backToLastStep(m[1]); return; }

    /* ٣) اللعبة: قايمة الألعاب */
    if (/^#\/game\//.test(h)) { Nav.replace('#/games'); return; }

    /* ٤) الفيديو: قايمة الفيديو */
    if (/^#\/watch\//.test(h)) { Nav.replace('#/videos'); return; }

    /* ٥) الامتحان: قايمة الامتحانات */
    if (/^#\/exam\//.test(h)) { Nav.replace('#/tests'); return; }

    /* ٦) الرئيسية: مفيش رجوع */
    if (/^#\/?$/.test(h) || /^#\/home\/?$/.test(h)) return;

    /* ٧) الباقي (الشهادة · أهلي · الإعدادات · أي شاشة): الشاشة اللي جيت منها */
    Nav.stackBack();
  }
  window.navBack = navBack;

  /* تركيب فوري: السكربت بيتحمّل defer بعد app.js وقبل DOMContentLoaded */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
  /* احتياطي: لو الصفحة كانت محمّلة قبل ما السكربت يشتغل */
  setTimeout(arm, 0);
})();
