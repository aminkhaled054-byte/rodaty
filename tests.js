/* ---------- محرك الاختبارات: بيقرا البنوك، مفيش سؤال مكتوب هنا ----------
   درس → أسئلته من البنك. مستوى+مادة → امتحان المستوى من نفس البنك. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  /* عدّاد النجوم في الهيدر: مصدره نجوم الاختبار الحالية (مش صفر ثابت). */
  function _setCounter(n) {
    try {
      window.__testStars = n;
      var _sc = document.getElementById('star-count');
      if (_sc) { _sc.textContent = (window.App && App.starsAr) ? App.starsAr(n) : String(n); }
    } catch (eSC) {}
  }
  function ar(n) { return (App.arNum ? App.arNum(n) : String(n)); }
  function bdi(n) { return '<bdi dir="ltr">' + String(n == null ? '' : n) + '</bdi>'; }
  function iso(s) { return (window.HW && HW.iso) ? HW.iso(s) : String(s == null ? '' : s); }
  var SUBS = {
    ar: 'عربي', en: 'إنجليزي', math: 'حساب', rel: 'تربية دينية',
    kg1_ar: 'KG1 عربي', kg1_en: 'KG1 إنجليزي', kg1_math: 'KG1 حساب', kg1_rel: 'KG1 دين',
    pre_ar: 'تمهيدي عربي', pre_math: 'تمهيدي حساب', pre_rel: 'تمهيدي دين', pre_col: 'تمهيدي ألوان', pre_skill: 'تمهيدي مهارات',
    kg2_ar: 'KG2 عربي', kg2_math: 'KG2 حساب', kg2_en: 'KG2 إنجليزي', kg2_rel: 'KG2 دين',
    kg1_quran: 'KG1 قرآن', kg2_quran: 'KG2 قرآن',
    kg1_mawadi: 'KG1 مواد', kg2_hisab: 'KG2 حساب'
  };
  var SK = 'rodaty.tests';

  function banks() { return window.TEST_BANKS || {}; }
  function lessons() {
    var out = [], B = banks();
    Object.keys(B).forEach(function (k) {
      ((B[k] || {}).lessons || []).forEach(function (L) {
        out.push({ sub: k, lesson_id: L.lesson_id, title: L.lesson_title, book: L.book_id, qs: L.questions || [] });
      });
    });
    return out;
  }
  /* أسئلة الاختيار بس اللي المشغّل بيعرضها دلوقتي؛ أسئلة التوصيل بتتخطى (بتتحسب في التقرير) */
  function kindOf(q) {
    if (!q) return null;
    if (q.type === 'match' && (q.pairs || []).length >= 2) return 'match';
    if (q.type === 'order' && (q.answer || []).length >= 2 && (q.options || []).length >= 2) return 'order';
    if (q.options && q.options.length && q.answer != null &&
        q.options.some(function (o) { return String(o) === String(q.answer); })) return 'choice';
    return null;
  }
  function playable(qs) {
    return (qs || []).filter(function (q) { return kindOf(q) !== null; });
  }
  /* درس في المنهج اسمه غير اسمه في البنك: بنربطهم صريح بدل ما نكتب أسئلة جديدة */
  var ALIAS = { 'kg1-man-truth': 'kg1-sidq' };
  function byLesson(id) {
    var out = [], want = ALIAS[id] || id;
    lessons().forEach(function (L) { if (L.lesson_id === want) out = out.concat(L.qs); });
    return playable(out);
  }
  function examOf(sub) { var B = banks(); return (B[sub] || {}).exam || null; }
  function results() { try { return JSON.parse(localStorage.getItem(SK) || '{}'); } catch (e) { return {}; } }
  function saveResult(key, c, n) {
    var r = results();
    var prev = r[key];
    if (!prev || c > prev.c) r[key] = { c: c, n: n, at: Date.now() };
    try { localStorage.setItem(SK, JSON.stringify(r)); } catch (e) {}
  }
  function counts() {
    /* بنعد اللي الطفل يقدر يجاوبه بس — أسئلة الاسترجاع النصّي مستثناة */
    var out = { questions: 0, lessons: 0, exams: 0, pending: 0 };
    lessons().forEach(function (L) {
      var p = playable(L.qs).length;
      var raw = L.qs.length;
      out.pending += (raw - p);
      if (p) { out.lessons++; out.questions += p; }
    });
    Object.keys(banks()).forEach(function (k) { if (examOf(k)) out.exams++; });
    return out;
  }

  function css() {
    if (document.getElementById('ts-css')) return;
    var st = document.createElement('style'); st.id = 'ts-css';
    st.textContent = [
      '.ts-screen{position:relative;padding:8px 12px 10px}',
      '.ts-top{background:linear-gradient(135deg,#0F766E,#14B8A6);color:#fff;border-radius:15px;padding:8px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}',
      '.ts-top b{font-size:16px}',
      '.ts-top span{font-size:12px;opacity:.92}',
      '.ts-q{background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:15px;padding:11px 12px;margin-bottom:6px}',
      /* شاشة الاختبار: عمود بيملأ الارتفاع المتاح، والشخصية بتاخد الفراغ الفاضل */
      '.ts-screen{display:flex;flex-direction:column;justify-content:center}',
      '.ts-screen > .ts-top, .ts-screen > div:not(.ts-kid){flex:0 0 auto}',
      '.ts-kid{display:none;justify-content:center;align-items:flex-end;margin-top:10px}',
      '.ts-kid.is-on{display:flex}',
      '.ts-kid img{width:auto;max-width:100%;object-fit:contain;display:block;filter:drop-shadow(0 6px 14px rgba(120,70,20,.18))}',
      '@media (min-height:900px){ .ts-opt{min-height:64px} .ts-q{padding:14px} }',
      '.ts-p{font-size:15.5px;font-weight:800;color:#243B34;line-height:1.45;margin-bottom:7px}',
      '.ts-opt{width:100%;min-height:56px;border:1.5px solid #E4D8C3;background:#FFF9EE;border-radius:13px;font-family:inherit;font-size:20px;font-weight:800;color:#3A2E1E;margin-bottom:8px;padding:8px}',
      '.ts-opt-pic{display:flex;align-items:center;gap:10px;justify-content:center;min-height:64px}',
      '.ts-opt-pic .ts-opt-im{font-size:30px;line-height:1;display:inline-flex;align-items:center;justify-content:center}',
      '.ts-opt-pic .ts-opt-im svg{width:30px;height:30px;display:block}',
      '.ts-opt-pic .ts-opt-tx{font-size:20px;font-weight:800}',
      '.ts-opt.ok{background:#DCFCE7;border-color:#86EFAC;color:#166534}',
      '.ts-opt.try{background:#FEF3F2;border-color:#F5C2BC;color:#9B3B30}',
      '.ts-opt.try:disabled,.ts-opt.is-wrong:disabled{opacity:1;border-color:#E4572E;border-width:2.5px;background:#FDE7E2;color:#8A2B12}',
      '.ts-opt.is-wrong{background:#FDE7E2;border-color:#E4572E;border-width:2.5px;color:#8A2B12;position:relative}',
      '.ts-x{position:absolute;top:2px;inset-inline-start:4px;width:18px;height:18px;border-radius:50%;background:#E4572E;color:#fff;font-size:12px;line-height:18px;text-align:center;font-weight:900}',
      '.ts-fb{font-size:15.5px;font-weight:900;color:#8A2B12;text-align:center;min-height:20px;line-height:1.45;padding:6px 4px 0}',
      '.ts-fb.ok{color:#166534}',
      '.ts-res{background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:16px;padding:16px;text-align:center}',
      '.ts-res .big{font-size:34px;font-weight:800;color:#0F766E}',
      '.ts-res .lbl{font-size:13px;color:#6B7F76;margin-top:2px}',
      '.ts-btn{width:100%;height:42px;border:0;border-radius:13px;font-family:inherit;font-weight:800;font-size:15px;margin-top:6px;background:#0F766E;color:#fff}',
      '.ts-btn.alt{background:#F4EDE0;color:#4A3B22}',
      '.ts-list{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}',
      '.ts-match{display:flex;gap:10px}',
      '.ts-col{flex:1;display:flex;flex-direction:column;gap:8px;min-width:0}',
      '.ts-opt.ts-half{min-height:44px;font-size:16px;margin:0}',
      '.ts-opt.sel{border-color:#0F766E;background:#E6FFFA}',
      '.ts-slots{display:flex;gap:8px;justify-content:center;margin-bottom:10px;flex-direction:row}',
      '.ts-slot{width:46px;height:46px;border:1.5px dashed #CBBEA6;border-radius:12px;display:grid;place-items:center;font-size:22px;font-weight:800;color:#243B34;background:#FFF9EE}',
      '.ts-slot.has{border-style:solid;border-color:#0F766E;background:#E6FFFA}',
      '.ts-bank{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
      '.ts-opt.ts-chip-l{width:52px;min-height:52px;font-size:22px;margin:0;padding:4px}',
      '.ts-order-hint{font-size:15px;font-weight:900;color:#7A5C22;text-align:center;margin:2px 0 8px}',
      '.ts-chip{background:#E6FFFA;color:#0F766E;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800}',
      '.ts-hear{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;height:44px;border:1.5px solid #BFEDE6;background:#E6FFFA;color:#0F766E;border-radius:13px;font-family:inherit;font-weight:800;font-size:15px;margin-bottom:8px}',
      '.ts-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:6px}',
      /* الهمزة بتطلع فوق الصندوق: ارتفاع السطر 1.05 (88px) والحبر محتاج 117px،
         فأعلى العنصر كان واقع على حد الكارت والهمزة بتتقص. سطر أطول + overflow ظاهر. */
      '.ts-glyph{display:flex;align-items:center;justify-content:center;font-family:inherit;font-weight:900;font-size:76px;line-height:1.35;color:#1F5D50;margin:2px 0 6px;overflow:visible;padding:2px 0 4px}',
      '.ts-tile{position:relative;min-height:104px;border-radius:18px;border:2px solid #E4D8C3;background:#FFF9EE;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 4px;font-family:inherit;font-weight:800;color:#243B34;margin:0}',
      '.ts-tile .ts-tile-tx{font-size:34px;line-height:1.1;text-align:center}',
      '.ts-tile .ts-tile-tx.sm{font-size:17px;line-height:1.25}',
      '.ts-tile .ts-opt-im{font-size:34px;line-height:1}',
      '.ts-tile .ts-opt-im svg{width:34px;height:34px;display:block}',
      /* ممنوع لون مختلف لكل خانة: كان c1 (الأصفر/الذهبي) دايمًا هو الإجابة الصح
         لأن الإجابة في البنك دايمًا index 1 — فالطفل يعرفها من لونها من غير ما يسمع.
         التلاتة محايدين، واللون الأخضر يظهر بعد الإجابة الصح بس (.ok). */
      '.ts-tile.c0,.ts-tile.c1,.ts-tile.c2{background:#FFF9EE;border-color:#E4D8C3}',
      '.ts-tile.ok{background:#DCFCE7;border-color:#86EFAC;color:#166534}',
      '.ts-tile.try{opacity:1}',
      '.ts-tile.try .ts-opt{border-color:#E4572E;border-width:2.5px;background:#FDE7E2}',
      '.ts-ospk{position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.9);display:grid;place-items:center;border:1px solid rgba(0,0,0,.07);opacity:.85}',
      '.ts-ospk svg{width:13px;height:13px}',
      '.ts-tile{padding-top:30px!important}',
      '.ts-cel{background:linear-gradient(180deg,#FFF9EE,#FFFDF8);border:1.5px solid #EFE6D6;border-radius:20px;padding:14px 12px;text-align:center}',
      '.ts-cel img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #F5D48A;background:#FFF}',
      '.ts-cel .h{font-size:23px;font-weight:800;color:#0F766E;margin:8px 0 2px}',
      '.ts-cel .s{font-size:14px;color:#6B7F76;margin-bottom:6px}',
      '.ts-cel .stars{font-size:30px;letter-spacing:4px;margin:4px 0 8px;display:flex;justify-content:center;gap:4px}',
      '.ts-cel .stars svg{fill:#F5B301;stroke:#C98A00;stroke-width:1.4}',
      '.ts-cel .stars .off svg{fill:none;stroke:#D8CDBB;stroke-width:1.4}',
      '.ts-half{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 26px 8px 8px!important;min-height:60px!important;position:relative}',
      '.ts-half .ts-half-im{font-size:26px;line-height:1}',
      '.ts-half .ts-half-im svg{width:26px;height:26px;display:block}',
      '.ts-half .ts-half-tx{font-size:14.5px;font-weight:800;line-height:1.2;text-align:center;word-break:break-word}',
      '.ts-half .ts-half-tx.lg{font-size:24px}',
    ].join('\n');
    document.head.appendChild(st);
  }
  css();

  /* ---------- التوصيل: دوس على الشمال وبعده على اليمين ---------- */
  function _svgSound(sz) {
    var x = window.SVGI ? SVGI('sound', sz) : '';
    if (x) return x;
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3l5 4V5.5l-5 4H4Z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.6 6.4a7.8 7.8 0 0 1 0 11.2"/></svg>';
  }
  function shuffle(a) { var x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function _bareWord(x) { return String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(/^ال/, '').trim(); }
  /* صورة الكلمة من قاموس word-pics.js — نفس التطابق اللي في شاشة الاختيار */
  function picFor(label) {
    if (!window.WORD_PIC) return null;
    if (window.WORD_PIC[label]) return window.WORD_PIC[label];
    if (!window.__WPICN) { window.__WPICN = {}; for (var _k in window.WORD_PIC) window.__WPICN[_bareWord(_k)] = window.WORD_PIC[_k]; }
    return window.__WPICN[_bareWord(label)] || null;
  }
  function paintMatch(card, q, fb, okAll, miss) {
    var pairs = q.pairs || [];
    var left = shuffle(pairs.map(function (p, i) { return { t: p.left, i: i }; }));
    var right = shuffle(pairs.map(function (p, i) { return { t: p.right, i: i }; }));
    var picked = null, done = 0;
    var wrap = el('div', 'ts-match');
    var colL = el('div', 'ts-col'), colR = el('div', 'ts-col');
    function btn(item, side) {
      var b = el('button', 'ts-opt ts-half');
      b.type = 'button';
      b.dataset.i = item.i;
      var pic = picFor(item.t);
      if (pic) {
        var im = el('span', 'ts-half-im');
        if (/^\s*<svg/i.test(String(pic))) im.innerHTML = pic; else im.textContent = pic;
        b.appendChild(im);
      }
      b.appendChild(el('span', 'ts-half-tx' + (String(item.t).length <= 2 ? ' lg' : ''), item.t));
      var spk = el('span', 'ts-ospk', _svgSound(13));
      spk.setAttribute('role', 'button');
      spk.setAttribute('aria-label', 'اسمع ' + item.t);
      spk.onclick = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); hear(item.t); };
      b.appendChild(spk);
      b.onclick = function () {
        if (b.disabled) return;
        if (side === 'l') {
          Array.prototype.forEach.call(colL.children, function (x) { x.classList.remove('sel'); });
          b.classList.add('sel');
          picked = b;
          return;
        }
        if (!picked) { miss(); return; }
        if (picked.dataset.i === b.dataset.i) {
          picked.classList.remove('sel');
          picked.classList.add('ok'); b.classList.add('ok');
          picked.disabled = true; b.disabled = true;
          picked = null; done++;
          fb.className = 'ts-fb ok';
          fb.textContent = 'تمام 💚';
          if (done === pairs.length) okAll();
        } else {
          b.classList.add('try');
          setTimeout(function () { b.classList.remove('try'); }, 500);
          picked.classList.remove('sel');
          picked = null;
          miss();
        }
      };
      return b;
    }
    left.forEach(function (x) { colL.appendChild(btn(x, 'l')); });
    right.forEach(function (x) { colR.appendChild(btn(x, 'r')); });
    wrap.appendChild(colL); wrap.appendChild(colR);
    card.appendChild(wrap);
  }

  /* ---------- الترتيب: دوس الحروف بالترتيب ---------- */
  function paintOrder(card, q, fb, okAll, miss) {
    var answer = (q.answer || []).map(String);
    var bank = shuffle((q.options || []).map(String));
    var slots = [];
    var row = el('div', 'ts-slots');
    /* الخانة الأولى = أول حرف، ولازم تبان أقصى اليمين (العربي بيتقرا من اليمين).
       الصفحة RTL وflex-direction:row-reverse كانت بتقلب مرتين فالخانة الأولى تطلع
       على الشمال والكلمة تتعرض مقلوبة «د س أ» — اتقاس: خانة ٠ كانت x=118 وخانة ٢ x=226. */
    row.setAttribute('dir', 'rtl');
    var bankRow = el('div', 'ts-bank');
    function paintSlots() {
      row.innerHTML = '';
      answer.forEach(function (_, k) {
        row.appendChild(el('div', 'ts-slot' + (slots[k] ? ' has' : ''), slots[k] || '·'));
      });
    }
    function paintBank() {
      bankRow.innerHTML = '';
      bank.forEach(function (ch, k) {
        var b = el('button', 'ts-opt ts-chip-l', ch);
        b.type = 'button';
        b.disabled = bank[k] === null;
        b.onclick = function () {
          if (slots.length >= answer.length) return;
          slots.push(ch);
          bank[k] = null;
          paintSlots(); paintBank();
          if (slots.length === answer.length) {
            var ok = slots.every(function (c, n) { return c === answer[n]; });
            if (ok) okAll();
            else {
              miss();
              /* تراجع خطوة واحدة: الغلط بيرجّع آخر حرف للبنك — مش بيمسح الترتيب كله */
              var last = slots.pop();
              for (var bk2 = 0; bk2 < bank.length; bk2++) { if (bank[bk2] === null) { bank[bk2] = last; break; } }
              paintSlots(); paintBank();
            }
          }
        };
        bankRow.appendChild(b);
      });
    }
    /* تعليمة واحدة واضحة: الطفل مش عارف إنه المفروض يرتّب */
    var hint = el('div', 'ts-order-hint', 'رتّب الحروف: دوس على الحرف اللي بعده');
    hint.setAttribute('dir', 'rtl');
    paintSlots(); paintBank();
    card.appendChild(hint);
    card.appendChild(row);
    card.appendChild(bankRow);
  }

  /* اسم الحرف → مفتاح كليب الاسم (name-<x>). الأسماء بتيجي بالتشكيل من البنك. */
  var NAME2CLIP = {
    'أَلِف': 'alef', 'بَاء': 'ba', 'تَاء': 'ta', 'ثَاء': 'tha', 'جِيم': 'jeem', 'حَاء': 'haa',
    'خَاء': 'kha', 'دَال': 'dal', 'ذَال': 'dhal', 'رَاء': 'ra', 'زَاي': 'zay', 'سِين': 'seen',
    'شِين': 'sheen', 'صَاد': 'sad', 'ضَاد': 'dad', 'طَاء': 'taa', 'ظَاء': 'zaa', 'عَيْن': 'ain',
    'غَيْن': 'ghain', 'فَاء': 'fa', 'قَاف': 'qaf', 'كَاف': 'kaf', 'لَام': 'lam', 'مِيم': 'meem',
    'نُون': 'noon', 'هَاء': 'ha', 'وَاو': 'waw', 'يَاء': 'ya', 'هَمْزَة': 'hamza',
    'أَلِف مَدّ': 'alef-madda', 'وَاو بِهَمْزَة': 'waw-hamza', 'يَاء بِهَمْزَة': 'ya-hamza'
  };
  function nameClip(n) {
    var b = String(n || '').replace(/[\u064B-\u0652\u0670]/g, '').replace(/^ال/, '').replace(/\s+/g, ' ').trim();
    var k = NAME2CLIP[b];
    if (k) return 'name-' + k;
    /* مطابقة مرنة لو التشكيل مختلف */
    var hit = null;
    Object.keys(NAME2CLIP).forEach(function (kk) {
      var bk = kk.replace(/[\u064B-\u0652\u0670]/g, '');
      if (!hit && (bk === b || bk.indexOf(b) === 0 || b.indexOf(bk) === 0)) hit = NAME2CLIP[kk];
    });
    return hit ? 'name-' + hit : null;
  }
  /* ---------- الصوت: كليبات الحروف الـ٢٨ + صوت الجهاز العربي ---------- */
  var LETTER_SND = { 'ا':'alef','أ':'alef','ب':'ba','ت':'ta','ث':'tha','ج':'jeem','ح':'hha','خ':'kha',
    'د':'dal','ذ':'thal','ر':'ra','ز':'zay','س':'seen','ش':'sheen','ص':'sad','ض':'dad','ط':'taa','ظ':'zaa',
    'ع':'ain','غ':'ghain','ف':'fa','ق':'qaf','ك':'kaf','ل':'lam','م':'meem','ن':'noon','ه':'ha','و':'waw','ي':'ya' };
  var LETTER_NAME = { 'أَلِف':'ا','بَاء':'ب','تَاء':'ت','ثَاء':'ث','جِيم':'ج','حَاء':'ح','خَاء':'خ','دَال':'د',
    'ذَال':'ذ','رَاء':'ر','زَاي':'ز','سِين':'س','شِين':'ش','صَاد':'ص','ضَاد':'ض','طَاء':'ط','ظَاء':'ظ',
    'عَيْن':'ع','غَيْن':'غ','فَاء':'ف','قَاف':'ق','كَاف':'ك','لَام':'ل','مِيم':'م','نُون':'ن','هَاء':'ه','وَاو':'و','يَاء':'ي' };
  var _cur = null;
  /* تحميل فهرس الأصوات بدري: `Voice.has()` بيرجّع false قبل ما الفهرس يوصل،
     فأزرار الاختيار كانت بتدوس قبل ما تعرف إن كليب الكلمة موجود. */
  try { if (window.Voice && Voice.loadIndex) Voice.loadIndex(); } catch (eIdx) {}
  function playLetter(ch) {
    var slug = LETTER_SND[ch];
    if (!slug) return false;
    try {
      if (_cur) { _cur.pause(); _cur = null; }
      _cur = new Audio('assets/sounds/letter-' + slug + '.mp3');
      var p = _cur.play();
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  /* بيرجع true لو طلع صوت فعلاً: كليب حرف لو النص حرف/اسم حرف، وإلا صوت الجهاز العربي */
  /* خريطة النص → مفتاح الكليب المسجّل (assets/sounds/text-map.json) */
  window.__SMAP = window.__SMAP || null;
  window.__SMAP_P = window.__SMAP_P || (function loadSoundMap() {
    if (window.__SMAP) return Promise.resolve(window.__SMAP);
    try {
      return fetch('assets/sounds/text-map.json?v=' + (window.ASSET_V || '1'))
        .then(function (r) { return r.json(); })
        .then(function (m) { window.__SMAP = m || {}; return window.__SMAP; })
        .catch(function () { window.__SMAP = {}; return window.__SMAP; });
    } catch (e) { window.__SMAP = {}; return Promise.resolve(window.__SMAP); }
  })();

  function hear(text, fallbackLetter, opts) {
    var t = String(text == null ? '' : text).trim();
    /* كليب الكلمة المسجّل أولًا: أزرار الاختيار كانت بتدوس وتفضل ساكتة لأن
       كتلة الخريطة تحت بترجع قبل ما تحمّل، والـTTS مش مضمون. */
    try {
      if (window.Voice && Voice.wordKey && Voice.has) {
        var _wk0 = Voice.wordKey(t);
        if (_wk0 && Voice.has(_wk0)) { Voice.play(_wk0, { silent: !!(opts && opts.silent) }); return true; }
      }
    } catch (eWk0) {}
    /* سؤال «إيه اسم الحرف ده: «أ»؟» — الكليب المسجّل بيتكلم اسم الحرف جوّه السؤال نفسه،
       فالطفل بيسمع الإجابة قبل ما يختار. بنشيل الجزء اللي فيه الحرف قبل أي صوت. */
    try {
      if (/اسم الحرف/.test(t)) {
        var _g = t.replace(/[:：]?\s*«[^»]*»/g, '').replace(/\s+/g, ' ').trim();
        if (_g) {
          /* الكليب المسجّل بصوت التطبيق الأول (سؤال عام من غير حرف)، والـTTS fallback بس */
          var _rec = window.__SMAP && window.__SMAP[_g];
          if (_rec && window.Voice) { try { Voice.play(_rec); return true; } catch (eRG) {} }
          if (!window.__SMAP && window.__SMAP_P) {
            window.__SMAP_P.then(function (m2) {
              var k3 = m2 && m2[_g];
              if (k3 && window.Voice) { try { Voice.play(k3); } catch (e3b) {} }
            });
            return true;
          }
          if (window.Speak && Speak.arabic) { try { if (Speak.arabic(_g)) return true; } catch (eSG) {} }
          return false;
        }
      }
    } catch (eQN) {}
    /* الكليب المسجّل الأول — النص الحرفي هو اللي بيتكلم */
    try {
      var rec = window.__SMAP && window.__SMAP[t];
      if (rec && window.Voice && (!Voice.has || Voice.has(rec))) { Voice.play(rec); return true; }
      /* الخريطة لسه بتحمّل: نستنى وندوس على الكليب المسجّل */
      if (!window.__SMAP && window.__SMAP_P) {
        window.__SMAP_P.then(function (m) {
          var k2 = m && m[t];
          if (k2 && window.Voice) { try { Voice.play(k2); } catch (e3) {} }
        });
        return true;
      }
    } catch (eR) {}
    /* كليب الكلمة المسجّل (word-<الكلمة بدون تشكيل>) — أزرار الاختيار في أسئلة
       الكلمات كانت بتدوس وتفضل ساكتة لأن مفيش كليب للنص الحرفي ومفيش TTS. */
    try {
      if (window.Voice && Voice.wordKey && Voice.has) {
        var _wk = Voice.wordKey(t);
        if (_wk && Voice.has(_wk)) { Voice.play(_wk); return true; }
      }
    } catch (eWk) {}
    if (LETTER_NAME[t]) return playLetter(LETTER_NAME[t]);
    if (t.length === 1 && LETTER_SND[t]) return playLetter(t);
    if (window.Speak && Speak.arabic) { try { if (Speak.arabic(t)) return true; } catch (e) {} }
    if (fallbackLetter) return playLetter(fallbackLetter);
    return false;
  }
  function answerLetter(q) {
    var a = String(q && q.answer != null ? q.answer : '').trim();
    if (LETTER_NAME[a]) return LETTER_NAME[a];
    if (a.length === 1 && LETTER_SND[a]) return a;
    return '';
  }

  /* ---------- مشغّل الأسئلة ---------- */
  function run(title, qs, key, backHash) {
    var s = el('section', 'screen ts-screen');
    var i = 0, firstTry = 0, tried = false;
    /* لو في الاختبار سؤال «اسم الحرف» ⇒ الترويسة «اختبار الحروف» من أول سؤال لآخره */
    var _nameQTest = (qs || []).some(function (q) { return q && /اسم الحرف/.test(String(q.prompt || '')); });
    var top = el('div', 'ts-top');
    s.appendChild(top);
    /* سطر «مرحلة الاختبار»: ثابت فوق لحد ما الطفل يجاوب أول سؤال */

    /* الرقم بأرقام لاتينية جوه bdi — الأرقام العربية-الهندية ٥ بتتقري ٠ في خط التطبيق */
    /* شريط «المرحلة الجاية: اختبار …» اتشال — كان بيكرر نفس عنوان الشاشة
       («اختبار: حرف أ» فوقه) فالطفل بيقرا نفس الجملة مرتين. */
    var host = el('div');
    s.appendChild(host);
    /* شخصية المرحلة تملأ الفراغ بشكل مفيد — عنصر في تدفّق الشاشة، مش عايم */
    try {
      var _sp = window.LevelKid && LevelKid.sprite ? LevelKid.sprite() : '';
      if (_sp) { var _k = el('div', 'ts-kid'); var _ki = document.createElement('img'); _ki.alt = ''; _ki.setAttribute('aria-hidden','true'); _ki.src = _sp; _k.appendChild(_ki); s.appendChild(_k); }
    } catch (e) {}
    try { new MutationObserver(function () { fitKid(); }).observe(host, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    try { fitKid(); setTimeout(fitKid, 120); } catch (e) {}

    function paintTop() {
      top.innerHTML = '';
      /* سؤال «اسم الحرف»: الهيدر ميكتبش اسم الحرف قبل ما الطفل يجاوب */
      /* الترويسة ثابتة طول الاختبار والنتيجة — قبل كده كانت بتتقلب بين
         «اختبار: حرف أَلِف» و«اختبار الحروف» حسب السؤال المعروض. */
      var _tt = _nameQTest ? 'اختبار الحروف' : title;
      top.appendChild(el('b', null, _tt));
      top.appendChild(el('span', null, 'سؤال ' + bdi(Math.min(i + 1, qs.length)) + ' من ' + bdi(qs.length)));
    }
    /* الشخصية بتاخد الفراغ الحقيقي بين آخر عنصر وشريط التابات — مقيس من الشاشة نفسها */
    function fitKid() {
      try {
        var k = s.querySelector('.ts-kid'); if (!k) return;
        var img = k.querySelector('img'); if (!img) return;
        var tab = document.getElementById('tabs');
        var tabTop = (tab && tab.getBoundingClientRect().height > 4) ? tab.getBoundingClientRect().top : window.innerHeight;
        var hdr = document.querySelector('header, .app-head, #head, .topbar');
        var hdrBot = hdr ? hdr.getBoundingClientRect().bottom : 0;
        var sTop = s.getBoundingClientRect().top;
        var padB = parseFloat(getComputedStyle(s).paddingBottom) || 0;
        var others = 0;
        Array.prototype.forEach.call(s.children, function (c) { if (c !== k) others += c.getBoundingClientRect().height; });
        var room = Math.round(tabTop - sTop - others - padB - 8);
        if (room >= 60) { k.classList.add('is-on'); img.style.height = Math.min(360, room) + 'px'; }
        else { k.classList.remove('is-on'); img.style.height = '0px'; }
      } catch (e) {}
    }
    try { window.addEventListener('resize', fitKid); } catch (e) {}

    function paint() {
      if (i >= qs.length) return done();
      /* شريط «المرحلة الجاية» اتشال من الشاشة خلاص — مفيش حاجة تتشال هنا */
      paintTop();
      host.innerHTML = '';
      var q = qs[i];
      var kind = kindOf(q);
      var card = el('div', 'ts-q');
      /* نص السؤال من غير الحرف: الجليف هو المرجع الوحيد، والجملة تبقى «إيه اسم الحرف ده؟» */
      var _isNameQ = /اسم الحرف/.test(String(q.prompt || ''));
      var _promptTxt = String(q.prompt || '');
      if (_isNameQ) _promptTxt = _promptTxt.replace(/[:：]?\s*«[^»]*»\s*/g, '').trim();
      /* سؤال «إيه اسم الحرف ده؟»: الحرف نفسه لازم يبان كبير — «ده» محتاجة مرجع بصري،
         والكليب بقى بينطق السؤال من غير اسم الحرف. الاختيارات أسماء حروف مش حروف. */
      try {
        if (/اسم الحرف/.test(String(q.prompt || ''))) {
          var _gm = String(q.prompt).match(/«([^»]*)»/);
          var _gl = _gm ? _gm[1] : '';
          if (_gl) {
            var _gEl = el('div', 'ts-glyph', _gl);
            _gEl.setAttribute('aria-hidden', 'false');
            card.appendChild(_gEl);
          }
        }
      } catch (eGlyph) {}
      card.appendChild(el('div', 'ts-p', _promptTxt));
      var fb = el('div', 'ts-fb', '');
      var okAll = function () {
        fb.className = 'ts-fb ok';
        fb.textContent = tried ? 'أحسنت! 💚' : 'أحسنت! 💚';
        if (!tried) firstTry++;
        if (window.Sound && Sound.sfx && Sound.sfx.win) { try { Sound.sfx.win(); } catch (e) {} }
        Array.prototype.forEach.call(card.querySelectorAll('button'), function (x) { x.disabled = true; });
        setTimeout(function () { i++; tried = false; paint(); }, 650);
      };
      var miss = function () {
        fb.className = 'ts-fb';
        fb.textContent = q.wrong_feedback || 'قربت، جرّب تاني';
        tried = true;
      };
      /* تسخين كليبات الخيارات قبل عرضها: أول ضغطة كانت بتطلع توست «الصوت مش جاهز» */
      try {
        if (window.Voice && Voice.warm && Voice.wordKey) {
          /* أسئلة اسم الحرف بتشغّل كليبات name-* مش word-* — كانت مش مسخّنة خالص،
             فأول ضغطة غلط كانت بتفتح عنصر جديد بمصدر فاضي (٤ تشغيلات بمصدر فاضي). */
          var _isNameW = /اسم الحرف/.test(String(q.prompt || ''));
          (q.options || []).forEach(function (o3) {
            try {
              if (_isNameW && window.Tests && Tests.nameClip) {
                var kn = Tests.nameClip(String(o3)); if (kn) Voice.warm(kn);
              } else {
                var k3 = Voice.wordKey(String(o3)); if (k3) Voice.warm(k3);
              }
            } catch (e3) {}
          });
          if (_isNameW && window.Tests && Tests.nameClip) {
            try { var ka2 = Tests.nameClip(String(q.answer)); if (ka2) Voice.warm(ka2); } catch (e4) {}
          }
        }
      } catch (eWarm3) {}
      /* كليبات الغلط نفسها (ui-wrong2 · conn-deh-harf · conn-bendawwar · game-try-again)
         كانت بتتعمل لحظة الضغطة بمصدر فاضي — بنسخّنها مع عرض السؤال */
      try { if (window.warmWrong) window.warmWrong(); } catch (eWarmW) {}
      var hearBtn = el('button', 'ts-hear', _svgSound(18) + '<span>اسمع السؤال</span>');
      hearBtn.type = 'button';
      /* ممنوع كليب الحرف كـfallback لصوت السؤال: كان بيقول الإجابة
         (سؤال ٢ في اختبر نفسك كان بيشغّل letter-alef.mp3 = «ألف، أ، أسد»).
         مفيش مفتاح للجملة ⇒ TTS، ولو مفيش TTS ⇒ سكوت. الصمت أهون من الإجابة. */
      hearBtn.onclick = function () { hear(q.prompt); };
      /* السؤال بيتقرا لما يفتح */
      /* الصوت في المسار العادي ساكت: مفيش توست على كل سؤال — التوست بس
         لو الطفل دوس «اسمع السؤال» والتشغيل فشل فعلًا. */
      try {
        if (window.Voice && Voice.warm && Voice.wordKey) {
          var _wq = Voice.wordKey(String(q.prompt || ''));
          if (_wq) Voice.warm(_wq);
        }
      } catch (eWarm) {}
      setTimeout(function () { try { hear(q.prompt, null, { silent: true }); } catch (eP) {} }, 220);
      if (kind === 'match') { card.appendChild(hearBtn); paintMatch(card, q, fb, okAll, miss); host.appendChild(card); card.appendChild(fb); return; }
      if (kind === 'order') { card.appendChild(hearBtn); paintOrder(card, q, fb, okAll, miss); host.appendChild(card); card.appendChild(fb); return; }
      card.appendChild(hearBtn);
      var grid = el('div', 'ts-tiles');
      var _nOpt = (q.options || []).length;
      grid.style.gridTemplateColumns = 'repeat(' + (_nOpt === 4 ? 2 : Math.min(_nOpt || 3, 3)) + ',1fr)';
      if (_nOpt === 4) grid.style.gridAutoRows = '1fr';
      card.appendChild(grid);
      /* الخلط كل مرة السؤال بيتعرض — الترتيب الثابت كان بيسرّب مكان الإجابة
         (الإجابة دايمًا index 1 = الخانة الوسطى). الصور بتتحرك مع اختياراتها. */
      var _pairs = (q.options || []).map(function (o, k) { return { v: o, pic: (q.option_images || [])[k] }; });
      _pairs = shuffle(_pairs);
      _pairs.forEach(function (pair, oi) {
        var opt = pair.v;
        /* ٣ مربعات كبيرة: مساحة لمس كبيرة وحرف كبير — الطفل مش بيقرا سطر رفيع */
        var label = (typeof opt === 'number') ? ar(opt) : opt;
        var pic = pair.pic;
        if (window.WORD_PIC) {
          var _nk = function (x) { return String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(/^ال/, '').trim(); };
          if (!window.__WPICN) { window.__WPICN = {}; for (var _k in window.WORD_PIC) window.__WPICN[_nk(_k)] = window.WORD_PIC[_k]; }
          var wp = window.WORD_PIC[label] || window.__WPICN[_nk(label)];
          if (wp) pic = wp;
        }
        var b = el('button', 'ts-opt ts-tile c' + (oi % 3));
        if (pic) {
          b.classList.add('ts-opt-pic');
          var im = el('span', 'ts-opt-im');
          if (/^\s*<(svg|img)\b/i.test(String(pic))) im.innerHTML = pic; else im.textContent = pic;
          b.appendChild(im);
        }
        var _L = String(label).length;
        var tx = el('span', 'ts-tile-tx' + (_L > 3 ? ' sm' : ''), label);
        tx.style.fontSize = (_L <= 2 ? 44 : _L <= 5 ? 30 : _L <= 8 ? 24 : 18) + 'px';
        b.appendChild(tx);
        var spk = el('span', 'ts-ospk', _svgSound(13));
        spk.setAttribute('role', 'button');
        spk.setAttribute('aria-label', 'اسمع ' + label);
        spk.onclick = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); hear(label); };
        b.appendChild(spk);
        b.setAttribute('aria-label', label);
        b.type = 'button';
        b.onclick = function () {
          /* الاختيار بيتنطق لما الطفل يدوس عليه — قبل الحكم */
          var right = (opt === q.answer) || (String(opt) === String(q.answer));
          var _isNameQ2 = /اسم الحرف/.test(String(q.prompt || ''));
          var _heardClip = false;
          /* صح: كليب الكلمة. غلط: مفيش كليب هنا — التسلسل بيتكلم (بيبدأ بـ«غلط») */
          if (right && !_isNameQ2) {
            try { _heardClip = hear(label, null, { silent: true }); } catch (eH) {}
          }
          if (right) {
            b.classList.add('ok');
            fb.className = 'ts-fb ok';
            fb.textContent = 'برافو يا ' + ((window.KidName && window.KidName()) || 'بطل') + '! 💚';
            /* كان بيكتب «برافو» من غير أي كليب — المدح بقى صوت كمان */
            try { if (window.Praise && Praise.show) Praise.show(); } catch (eSp) {}
            if (!tried) { firstTry++; _setCounter(firstTry); }
            if (window.Sound && Sound.sfx && Sound.sfx.win) { try { Sound.sfx.win(); } catch (e) {} }
            Array.prototype.forEach.call(card.querySelectorAll('.ts-opt'), function (x) { x.disabled = true; });
            setTimeout(function () { i++; tried = false; paint(); }, 1500);   /* ثانية ونص: الطفل يشوف ويسمع التأكيد */
          } else {
            b.classList.add('try');
            b.disabled = true;
            fb.className = 'ts-fb';
            /* سؤال اسم الحرف: الطفل لازم يسمع «غلط · ده حرف (اللي داس عليه) · وإحنا بندور
               على حرف (الصح)» — والنص على الشاشة يقول نفس الكلام. */
            var _isNameWrong = /اسم الحرف/.test(String(q.prompt || ''));
            /* نص واحد لكل الشاشات — مفيش مدح على إجابة غلط، ومفيش wrong_feedback من البنك */
            fb.textContent = (window.wrongStrip)
              ? window.wrongStrip(label, q.answer, _isNameWrong)
              : ('غلط — ده «' + String(label) + '»، وإحنا بندور على «' + String(q.answer) + '»');
            /* الاختيار الغلط يبان غلط: أحمر + علامة ✗ + مش باهت */
            try {
              b.classList.add('is-wrong');
              b.style.opacity = '1';
              /* العلامة في ركن الكارت — مش جوه السطر (كانت بتقلب المحتوى أفقي) */
              if (!b.querySelector('.ts-x')) {
                var _x = el('span', 'ts-x', '✗');
                _x.setAttribute('aria-hidden', 'true');
                b.appendChild(_x);
              }
            } catch (eWS) {}
            /* غلط ⇒ الأول كليب الحرف اللي الطفل داس عليه، وبعده «جرّب تاني».
               قبل كده ui-wrong كان بيشتغل فورًا فبيقطع نطق الحرف. */
            try {
              if (window.Voice) {
                if (_isNameWrong) {
                  /* التسلسل بصوت التطبيق: غلط · ده حرف · اسم الحرف اللي داس عليه ·
                     وإحنا بندور على حرف · اسم الحرف الصح · جرّب تاني */
                  if (window.playWrong) window.playWrong(nameClip(label), nameClip(q.answer), { letters: true });
                  else if (Voice.play) Voice.play('ui-wrong2', {});
                } else {
                  /* أسئلة الكلمات: «غلط» ← كليب الكلمة اللي داس عليها ← «جرّب تاني» */
                  var _wk2 = null, _wkOk = null;
                  try { if (Voice.wordKey) { _wk2 = Voice.wordKey(label); _wkOk = Voice.wordKey(q.answer); } } catch (eWK) {}
                  /* لازم ينطق الإجابة الصح كمان — النص مكتوب والصوت لازم يقوله */
                  if (window.playWrong) window.playWrong(_wk2, _wkOk, { letters: false });
                  else { try { Voice.play('ui-wrong2', {}); } catch (eWr2) {} }
                }
              }
            } catch (eWr) {}
            tried = true;
          }
        };
        grid.appendChild(b);
      });
      card.appendChild(fb);
      host.appendChild(card);
      var hasAnswer = (q.options || []).some(function (o) { return String(o) === String(q.answer); });
      if (!hasAnswer) setTimeout(function () { i++; paint(); }, 30);
    }
    function nextHashFor(hash) {
      /* «الدرس اللي بعده» من نفس الكتاب — بنقرا المنهج نفسه مش قائمة مكتوبة.
         بنفهم الشكلين: #/test/<lesson> و #/dars/<book>/<index> */
      try {
        var h = String(hash || '');
        var dm = /^#\/dars\/([^\/]+)\/(\d+)/.exec(h);
        var tm = /^#\/test\/(.+)$/.exec(h);
        var C = window.CURRICULUM || (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []) || [];
        for (var a = 0; a < C.length; a++) {
          var subs = C[a].subjects || [];
          for (var b = 0; b < subs.length; b++) {
            var books = subs[b].books || [];
            for (var c = 0; c < books.length; c++) {
              var ls = books[c].lessons || [];
              if (dm && books[c].id === dm[1]) {
                var n = ls[+dm[2] + 1];
                if (n) return '#/dars/' + dm[1] + '/' + (+dm[2] + 1);
              }
              for (var d = 0; d < ls.length; d++) {
                if (tm && ls[d].id === tm[1] && ls[d + 1]) return '#/dars/' + books[c].id + '/' + (d + 1);
              }
            }
          }
        }
      } catch (e) {}
      return '';
    }
    function done() {
      saveResult(key, firstTry, qs.length);
      /* الدرجة بترجع للمعلمة لو الدرس ده واجب النهاردة (كود الطفل) */
      try {
        if (window.KidHW && KidHW.reportScore) {
          var m = /^#\/dars\/([^\/]+)\/(\d+)/.exec(backHash || '');
          KidHW.reportScore(firstTry, qs.length, m ? { book: m[1], idx: +m[2] } : null);
        }
      } catch (e) {}
      paintTop();
      /* الهيدر في شاشة النتيجة ميقولش «سؤال ٣ من ٣» — ده عنوان النتيجة */
      top.innerHTML = '';
      top.appendChild(el('b', null, _nameQTest ? 'اختبار الحروف' : title));
      top.appendChild(el('span', null, 'خلصت!'));
      host.innerHTML = '';
      var kid = {};
      try { kid = (window.KidProfile && KidProfile.get && KidProfile.get()) || {}; } catch (e) {}
      var nm = (window.KidName && window.KidName()) || kid.name || 'بطل';
      var pic = kid.img || 'img/hamza.png';
      var ratio = qs.length ? (firstTry / qs.length) : 1;
      /* المدح مشروط بالنسبة (قرار المالك): فوق ٨٠٪ مدح · ٥٠–٨٠ تشجيع · أقل «يلا نجرب تاني».
         قبل كده أي نتيجة من ٥٠٪ لفوق كانت بتاخد «حلو يا» — والطفل اللي جاوب ١ من ٨ كان
         بياخد نفس المدح اللي واخده اللي جاوب ٨. */
      var pct = ratio * 100;
      var full = pct > 80, mid = (pct >= 50 && pct <= 80);
      /* النجوم = عدد الإجابات الصح من أول مرة (بحد أقصى ٥). نفس الرقم اللي
         الطفل شافه في العدّاد وهو بيجاوب — مش حساب تاني بيطلع رقم مختلف. */
      var filled = Math.min(5, Math.max(0, firstTry));
      var head = full ? ('برافو يا ' + nm + '!') : (mid ? ('حلو يا ' + nm + '!') : ('تعالى نجرب تاني يا ' + nm));
      /* الكلام يتبع النتيجة: ٤ من ٥ مش «فاضل شوية»، و٢ من ٣ مش «محاولة تانية» */
      var sub = full ? (firstTry >= qs.length ? 'كله صح من أول مرة' : ('جبت ' + ar(firstTry) + ' من ' + ar(qs.length) + ' — شغل حلو'))
        : (mid ? ('جبت ' + ar(firstTry) + ' من ' + ar(qs.length) + ' — قرّبت، كمّل')
        : ('جبت ' + ar(firstTry) + ' من ' + ar(qs.length) + '. يلا نعيد الدرس الأول وبعدها نجرّب تاني'));
      var starHtml = '';
      for (var si = 0; si < 5; si++) {
        var one = window.SVGI ? SVGI('star', 26) : '★';
        starHtml += (si < filled) ? one : ('<span class="off">' + one + '</span>');
      }
      var cel = el('div', 'ts-cel');
      /* R11: نتيجة الاختبار ونجوم الدرس في نفس اللوحة — مش واحدة بدل التانية */
      /* D4: رقم واحد للنجوم في الشاشة — نفس النجوم المرسومة، والنتيجة بتتسجل في عدّاد الطفل */
      if (!cel.__awarded) {
        cel.__awarded = true;
        /* العدّاد بيدي نجمة واحدة للدرس (قاعدة المالك)، والنتيجة كانت بتديه لحد ٥
           فالشاشة تقول ٥ والعدّاد يقول ١. الامتحان له حسابه. */
        /* رقم واحد للنجوم: اللي اتشال في العدّاد = اللي بيتكتب في السجل.
           (كان الدرس بيدّي نجمة واحدة والنتيجة بتوري ٣ — رقمين في نفس الشاشة.) */
        var _award = filled;
        try { if (filled > 0 && window.App && App.addStars) App.addStars(_award); } catch (e) {}
        /* ممنوع نصفّر العدّاد هنا: الرقم اللي الطفل شافه وهو بيجاوب هو نفسه
           اللي لازم يفضل في شاشة النتيجة. بيتشال لما يخرج من الاختبار. */
      }
      /* الرقم لازم يساوي النجوم المضيئة بالظبط، والاتنين يعبّروا عن الأداء (٣/٤ ≠ ٤/٤).
         قبل كده: الصف بيولّع filled (لحد ٥) والرقم مكتوب ١ — نجوم مضيئة ٥ والرقم ١.
         عدّاد الطفل (App.addStars) لسه على قاعدة المالك (نجمة للدرس) — ده حاجة تانية
         ومالوش لازمة يتعرض هنا، عشان ميبقاش فيه رقمين مختلفين في نفس الشاشة. */
      var lstars = filled;
      /* نجوم النتيجة بتاعة الحاجة اللي الطفل خلصها: امتحان مادة ≠ اختبار درس.
         قبل كده كان مكتوب «نجومك في الدرس» جوّه امتحان المادة، والرقم بيتقرا من مكان تاني. */
      var isExam = String(key || '').indexOf('E:') === 0;
      /* «نتيجتك: 5 من 5» على 4/4 كانت بتتلخبط (النتيجة 4 مش 5). الصف نجوم،
         فاللي بيتكتب جنبه نجوم كمان — والدرجة الحقيقية في السطر اللي فوقه
         («جبت 4 من 4 من أول مرة»). */
      var starsLabel = isExam ? 'نجوم الامتحان: ' : 'نجوم الاختبار: ';
      cel.innerHTML =
        '<img src="' + pic + '" alt="">' +
        '<div class="h">' + head + '</div>' +
        '<div class="s">' + sub + '</div>' +
        /* الطفل بيقرا دي — بالكلام مش أرقام: «٥» الصغيرة بتتقري «٠» */
        (lstars > 0 ? ('<div class="s ts-mystars">' + starsLabel + (window.App && App.starsAr ? App.starsAr(lstars) : ar(lstars)) + ' من خمسة</div>') : '') +
        (filled ? ('<div class="stars">' + starHtml + '</div>') : '');
      host.appendChild(cel);
      /* صوت الاحتفال: كليب جاهز لو موجود، وإلا صوت الجهاز */
      /* الصوت كمان بيتبع النتيجة: كليب المدح للنتيجة العالية بس، والنتيجة الضعيفة
         بتسمع دعوة للإعادة — قبل كده كان «برافو» بيتشغّل على ١ من ٨. */
      try {
        /* كليب مسجّل بس — مفيش نطق آلي في شاشة النتيجة (أمين بيرفض الأصوات الصناعية) */
        if (full && window.Voice && Voice.play) Voice.play('praise-generic-1');
      } catch (e) {}
      var nh = nextHashFor(backHash);
      /* النتيجة الضعيفة: الأولوية إنه يعيد، مش إنه يعدّي */
      var nx = null;
      /* النتيجة الضعيفة: مفيش «الدرس اللي بعده» — الأولوية إعادة الدرس (قرار المالك) */
      if (nh && (full || mid)) {
        nx = el('button', 'ts-btn' + (full ? '' : ' alt'), 'الدرس اللي بعده ←');
        nx.type = 'button';
        nx.onclick = function () { App.go(nh); };
      }
      var again = el('button', 'ts-btn' + (full ? ' alt' : ''), 'العب مرة تانية');
      again.type = 'button';
      again.onclick = function () { i = 0; firstTry = 0; tried = false; paint(); };
      cel.appendChild(again);
      /* النتيجة الضعيفة: دعوة صريحة لإعادة الدرس نفسه، مش الاختبار بس */
      if (!full && !mid && backHash) {
        var redo = el('button', 'ts-btn', 'أعد الدرس');
        redo.type = 'button';
        redo.onclick = function () { App.go(backHash); };
        cel.appendChild(redo);
      }
      if (nx) cel.appendChild(nx);
      var back = el('button', 'ts-btn alt', 'ارجع');
      back.type = 'button';
      back.onclick = function () { App.go(backHash || '#/home'); };
      cel.appendChild(back);
      if ((full || mid) && window.confetti) { try { confetti(50); } catch (e) {} }
    }

    paint();
    return s;
  }

  /* ---------- شاشات ---------- */
  /* ---------- البطاقة الفاصلة: بين التعلّم والاختبار ----------
     شاشة مستقلة، زرار واحد أساسي: «ابدأ الاختبار». التعلّم صفحة، والاختبار صفحة. */
  App.Screens.bridge = function (lessonId) {
    /* v972: الجسر = إتمام الدرس (الخطوات الأربع + الجسر). لو الدرس ماتسجّلش
       في آخر خطوة (زرار مقفول/مسار قديم) بنسجّله هنا: نجمة واحدة والعدّاد
       بيتحدث فورًا. awardDone نفسه محروس بمفتاح الدرس فمفيش نجمة مكررة. */
    try { setTimeout(function () { try { if (App.awardDone) App.awardDone(lessonId); } catch (eAD) {} }, 80); } catch (eBD) {}
    var nm = (window.KidName && window.KidName()) || 'بطل';
    /* الطفل مش «ضيف» — دي كانت fallback لما مفيش اسم */
    if (!nm || nm === 'ضيف') nm = 'بطل';
    var t = '';
    lessons().forEach(function (L) { if (L.lesson_id === lessonId) t = L.title || lessonId; });
    var n = byLesson(lessonId).length;
    var s = el('div', 'screen br-screen');
    /* وصلنا لآخر الدرس: كليب الانتقال المسجّل (كان موجود ومش مستخدم) */
    try { if (window.Voice && Voice.has && Voice.has('line-lessondone')) setTimeout(function () { try { Voice.play('line-lessondone'); } catch (e0) {} }, 250); } catch (eLD2) {}
    var card = el('div', 'br-card');
    var m = el('div', 'br-mascot');
    try { if (window.Mascot && Mascot.big) m.appendChild(Mascot.big(96)); } catch (eM) {}
    card.appendChild(m);
    card.appendChild(el('div', 'br-h', 'خلصت الدرس يا ' + nm + '!'));
    /* رقم واحد بس في الشاشة: «٣ أسئلة» هنا كانت بتتعارض مع «جولة ١ من ٥» بتاعة اللعبة
       اللي بتشتغل في نفس الشاشة. اللعبة بتقول جولاتها، والاختبار بيقول سؤاله لما يبدأ. */
    /* اسم الحرف كامل: «حرف أ» كانت بتتقري ناقصة لطفل ٥ سنين */
    var _lnm = '';
    try {
      var _Lt = String(t || '').replace(/^\s*حرف\s*/, '').trim();
      _lnm = (_Lt && window.letterName) ? window.letterName(_Lt) : _Lt;
    } catch (eLnm) {}
    card.appendChild(el('div', 'br-s', _lnm ? ('درس «حرف ' + _lnm + '» خلص') : 'الدرس خلص'));
    var go = el('button', 'br-btn', 'ابدأ الاختبار');
    go.type = 'button';
    go.onclick = function () { App.go('#/test/' + lessonId); };

    /* زرار «العب اللعبة»: بيفتح لعبة الدرس الحقيقية جوّه البطاقة الفاصلة.
       مش كارت فاضي ومش بيانات معلنة — المحرّك هو اللي بيرسم اللعبة.
       بيانات اللعبة: من الدرس نفسه لو موجودة (الحروف)، وإلا من سؤال الدرس الأول
       (أرقام/ألوان/أشكال/مهارات/سور) — عشان كل الـ٣٨ درس يكون لهم لعبة حقيقية. */
    var play = el('button', 'br-btn play', 'العب اللعبة');
    play.type = 'button';
    var gameHost = el('div', 'br-game');
    /* اللعبة في كارت مستقل بشاشتها — مش جوه بطاقة «خلصت الدرس» (٣٣٠px بـoverflow
       فكانت بتقصّ الاختيارات). كارت «خلصت الدرس» ما اتغيّرش، والتنقّل بينهم بالعرض. */
    var gameCard = el('div', 'br-game-card');
    gameCard.appendChild(gameHost);
    try { gameCard.style.display = 'none'; } catch (eGC) {}
    function showGame(on) {
      try {
        gameCard.style.display = on ? '' : 'none';
        card.style.display = on ? 'none' : '';
      } catch (eSG) {}
    }
    function lessonGameData() {
      try {
        var L = null;
        (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []).forEach(function (lv) {
          (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (bk) {
            (bk.lessons || []).forEach(function (l) { if (l && l.id === lessonId) L = l; });
          }); });
        });
        if (L && L.game && L.game.find && L.game.find.answer) return { answer: L.game.find.answer, choices: (L.game.find.choices || []).slice(0, 3) };
      } catch (e0) {}
      try {
        var q = byLesson(lessonId)[0];
        if (q && q.answer != null) {
          var ch = (q.options || []).filter(function (o) { return String(o) !== String(q.answer); }).slice(0, 3);
          if (ch.length) return { answer: String(q.answer), choices: ch.map(String) };
        }
      } catch (e1) {}
      return null;
    }
    play.onclick = function () {
      var data = lessonGameData();
      if (!data || !window.startGame) { play.textContent = 'مفيش لعبة للدرس ده'; play.disabled = true; return; }
      play.style.display = 'none'; go.style.display = 'none'; back.style.display = 'none';
      gameHost.style.display = ''; showGame(true);
      try { window.__lessonGame = { kind: 'find', data: { answer: data.answer, choices: data.choices }, back: null }; } catch (eG) {}
      var done = false;
      function finish() {
        if (done) return; done = true;
        gameHost.style.display = 'none'; showGame(false);
        play.textContent = 'لعبت اللعبة ✓ العب تاني';
        play.style.display = ''; go.style.display = ''; back.style.display = '';
      }
      try { window.startGame('find', gameHost, finish); } catch (eS) { finish(); }
      setTimeout(function () { try { if (gameHost.children.length) return; } catch (e) {} finish(); }, 4000);
    };
    card.appendChild(play);
    card.appendChild(go);
    var back = el('button', 'br-btn alt', 'ارجع للدرس');
    back.type = 'button';
    back.onclick = function () { App.go('#/dars/' + (window.__lastBook || 'pre-letters') + '/' + (window.__lastIdx || 0)); };
    card.appendChild(back);
    try { gameHost.style.display = 'none'; } catch (eGH) {}
    s.appendChild(card);
    s.appendChild(gameCard);

    /* ===== المسار التلقائي: تعلّم ← لعب ← اختبار =====
       أمين: «المفروض خلص التعلم يدخل على اللعب — ما يظهرلوش خيارين. هو لعب،
       وبعد اللعب الاختبار.» فمفيش أزرار اختيار في وش الطفل؛ اللعبة بتبدأ لوحدها
       وبعدها الاختبار لوحده. زرار «ارجع للدرس» فضل موجود بس صغير تحت. */
    try {
      play.style.display = 'none';
      go.style.display = 'none';
      /* «ارجع للدرس» اتشال من نص الشاشة — الرجوع من سهم الهيدر زي أي شاشة. */
      back.style.display = 'none';

      var autoNote = el('div', 'br-s br-auto', 'يلا نلعب اللعبة…');
      card.insertBefore(autoNote, play);
      var hasQuiz = false;
      try { hasQuiz = byLesson(lessonId).length > 0; } catch (eQ) { hasQuiz = false; }
      function toTest() {
        /* درس من غير أسئلة: منقفش — نروح لقايمة الدروس */
        try { App.go(hasQuiz ? ('#/test/' + lessonId) : '#/lessons'); } catch (eGo) {}
      }
      var data0 = lessonGameData();
      if (!data0 || !window.startGame) {
        /* مفيش لعبة للدرس ده: نعدّي على الاختبار على طول */
        autoNote.textContent = 'يلا الاختبار…';
        setTimeout(toTest, 500);
      } else {
        gameHost.style.display = ''; showGame(true);
        var _done = false;
        var _finish = function () {
          if (_done) return; _done = true;
          gameHost.style.display = 'none'; showGame(false);
          autoNote.textContent = 'خلصت اللعبة — يلا الاختبار!';
          setTimeout(toTest, 700);
        };
        try { window.__lessonGame = { kind: 'find', data: { answer: data0.answer, choices: data0.choices }, back: null }; } catch (eG2) {}
        try { window.startGame('find', gameHost, _finish); } catch (eS2) { _finish(); }
        setTimeout(function () { try { if (gameHost.children.length) return; } catch (e3) {} _finish(); }, 6000);
      }
    } catch (eAuto) {}
    try {
      var st = document.createElement('style');
      st.textContent = '.br-screen{display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px calc(132px + env(safe-area-inset-bottom))}'
        /* الاختبار على الشاشات الكبيرة: الكارت كان بيبدأ عند ٥٦٧ من ١٣٦٦ — نص الشاشة فاضي فوقه */
        + '@media (min-width:600px){.ts-screen{display:flex;flex-direction:column;justify-content:center;min-height:calc(100vh - 150px)}.ts-screen .ts-q{max-width:min(92vw,760px);margin-left:auto;margin-right:auto;width:100%}}'
        + '.br-card{background:#FFFDF7;border:2px solid #EADFC8;border-radius:26px;padding:14px 14px 10px;text-align:center;width:100%;max-width:330px;box-shadow:0 8px 26px rgba(90,70,40,.10);max-height:calc(100dvh - 150px);overflow-y:auto}'
      /* الشاشات الكبيرة: الكارت كان واقف ٣٣٠px في نص ١٤٤٠ وفراغ هائل حواليه */
      + '@media (min-width:600px){.br-card{max-width:min(92vw,560px)!important;margin-left:auto!important;margin-right:auto!important}.br-card .br-t{font-size:26px}.br-card .btn{font-size:20px;min-height:56px}.br-screen{align-items:center!important}}'
        + '.br-mascot{display:flex;justify-content:center;margin-bottom:2px;transform:scale(.72);transform-origin:center}'
        + '.br-h{font-size:19px;font-weight:900;color:#2F6F63;margin:2px 0 2px}'
        + '.br-s{font-size:13px;color:#6B5B4B;margin-bottom:8px;line-height:1.5}'
        + '.br-btn{width:100%;border:0;border-radius:18px;padding:15px;font-size:17px;font-weight:900;background:#2F6F63;color:#fff;margin-top:8px;font-family:inherit}'
        + '.br-btn.alt{background:#FFF3D6;color:#8A5A0B;border:2px solid #F5D48A}'
        + '.br-btn.play{background:#FFC53D;color:#4A3427;border:2px solid #E0A200}'
        + '.br-game{margin-top:10px;text-align:right}'
        + '.br-game-card{background:#FFFDF7;border:2px solid #EADFC8;border-radius:26px;padding:14px 14px 18px;width:100%;max-width:min(94vw,560px);margin:0 auto;box-shadow:0 8px 26px rgba(90,70,40,.10)}'
        + '.br-game-card .br-game{margin-top:0;text-align:center}'
        + '.br-game-card .eng-dots,.br-game-card .rounds{display:flex;flex-wrap:nowrap;justify-content:center;gap:6px}'
        + '.br-back-sm{width:auto;background:transparent;color:#8A7358;border:0;font-size:13px;font-weight:700;margin-top:10px;padding:6px 8px;text-decoration:underline;font-family:inherit}'
        + '.br-auto{font-weight:800;color:#2F6F63}';
      s.appendChild(st);
    } catch (eSt) {}
    return s;
  };

  App.Screens.test = function (lessonId) {
    var qs = byLesson(lessonId);
    if (!qs.length) return App.Screens.home();
    /* «اختبر نفسك» من خطوة ٤ = جولة قصيرة: ٣ أسئلة عشوائية من البنك، مش الـ٨ كلهم.
       الاختبار الكامل (زرار «ابدأ الاختبار» في البطاقة الفاصلة) بيفضل على البنك كله. */
    if (window.__quickTest && qs.length > window.__quickTest) {
      qs = shuffle(qs).slice(0, window.__quickTest);
    }
    window.__quickTest = 0;
    /* عدد أسئلة الاختبار = عدد أسئلة البنك بالحرف. مفيش تكرار سؤال في نفس الاختبار:
       لو الدرس عنده ٣، الاختبار ٣. (كان بيكمّل لـ٥ بتكرار الأسئلة) */
    var t = '';
    lessons().forEach(function (L) { if (L.lesson_id === lessonId) t = L.title || lessonId; });
    /* الكتاب والفهرس من الـlesson_id نفسه — قبل كده كان بيرجع لـkg1-ar-letters
       لما الاختبار يتفتح من غير درس قبله، فالطفل التمهيدي كان بيتبعت لمستوى تاني. */
    function bookOf(id) {
      var x = String(id || ''), m = /^pre-([a-z]+)-(\d+)$/.exec(x);
      if (!m) return null;
      var k = m[1], n = parseInt(m[2], 10);
      if (k === 'let') return ['pre-letters', n];
      if (k === 'num') return ['pre-numbers', Math.max(0, n - 1)];
      if (k === 'col') return ['pre-colors', n];
      if (k === 'shp') return ['pre-colors', 6 + n];
      if (k === 'skl') return ['pre-skills', n];
      if (k === 'sur') return ['pre-quran', n];
      return null;
    }
    var bk = bookOf(lessonId);
    var back = bk ? ('#/dars/' + bk[0] + '/' + bk[1]) : ('#/dars/' + (window.__lastBook || 'kg1-ar-letters') + '/' + (window.__lastIdx || 0));
    return run('اختبار: ' + t, qs, 'L:' + lessonId, back);
  };

  App.Screens.exam = function (sub) {
    var ex = examOf(sub);
    if (!ex || !(ex.questions || []).length) return App.Screens.home();
    /* امتحان المادة: ١٠ أسئلة مختلفة. قبل كده كان بيكرر نفس السؤال
       (اتشاف: «سؤال ١٠ من ١٠» = «سؤال ٢» بالحرف). بنشيل المكرر بالمحتوى. */
    /* مجموعة أسئلة المادة = كل أسئلة دروسها في البنك (مش قايمة ثابتة)،
       وبعدها نختار ١٠ مختلفة. لو المجموعة أقل، العدد الحقيقي. */
    var pool = [], seen = {};
    function addQ(q) {
      var k = String(q.prompt || q.q || '') + '|' + JSON.stringify(q.options || []) + '|' + String(q.answer);
      if (seen[k]) return; seen[k] = 1; pool.push(q);
    }
    lessons().forEach(function (L) { if (L.sub === sub) (L.qs || []).forEach(addQ); });
    playable((ex && ex.questions) || []).forEach(addQ);
    pool = shuffle(pool);
    var want = Math.min(10, pool.length);
    var picked = pool.slice(0, want);
    return run('امتحان ' + (SUBS[sub] || sub), picked, 'E:' + sub, '#/tests');
  };

  /* ---------- تاب الامتحانات عند المدير ---------- */
  App.Screens.testsHome = function () {
    if (window.HWmgrChrome) HWmgrChrome('ex');
    var s = el('section', 'screen ts-screen');
    var c = counts();
    var top = el('div', 'ts-top');
    top.innerHTML = '';
    top.appendChild(el('b', null, 'الامتحانات'));
    top.appendChild(el('span', null, ar(c.questions) + ' سؤال درس · ' + ar(c.lessons) + ' درس · ' + ar(c.exams) + ' امتحان مادة'));
    s.appendChild(top);
    var r = results();
    Object.keys(banks()).forEach(function (k) {
      var ex = examOf(k);
      var L = (banks()[k].lessons || []);
      var qn = 0;
      L.forEach(function (x) { qn += playable(x.questions || []).length; });
      var card = el('div', 'ts-q');
      card.appendChild(el('div', 'ts-p', SUBS[k] || k));
      var chips = el('div', 'ts-list');
      chips.appendChild(el('div', 'ts-chip', ar(L.length) + ' درس'));
      chips.appendChild(el('div', 'ts-chip', ar(qn) + ' سؤال'));
      if (ex) chips.appendChild(el('div', 'ts-chip', 'امتحان ' + ar(playable(ex.questions || []).length) + ' سؤال'));
      card.appendChild(chips);
      var done = 0;
      L.forEach(function (x) { if (r['L:' + x.lesson_id]) done++; });
      card.appendChild(el('div', 'ts-fb ok', 'اتعمل ' + ar(done) + ' من ' + ar(L.length) + ' درس'));
      if (ex) {
        var b = el('button', 'ts-btn', 'ابدأ امتحان ' + (SUBS[k] || k));
        b.type = 'button';
        b.onclick = function () { App.go('#/exam/' + k); };
        card.appendChild(b);
      }
      s.appendChild(card);
    });
    return s;
  };

  window.Tests = { has: function (id) { return byLesson(id).length > 0; }, byLesson: byLesson, counts: counts, results: results, lessons: lessons, nameClip: nameClip };
})();
