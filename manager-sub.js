/* لوحة الحضانة — شاشة «الاشتراك» (v834)
   قرار المالك ٢٢/١٢: الصفحة بتوعد بحساب اشتراك، فلازم يبقى موجود فعلًا.
   القواعد:
   · السعر والتجربة من /api/public/price — ممنوع رقم ثابت في الكود.
   · حالة الاشتراك من /api/billing/me — لو السيرفر مش متاح نقول كده، مش نخترع تاريخ.
   · الأيام بالكلام مش رقم صغير.
   · الدفع: تحويل إنستاباي + رقم مرجع/إيصال ⇒ «بانتظار التفعيل» (التفعيل يدوي).
   · مفيش وعود كاذبة: كل حاجة مكتوبة هنا ليها شاشة أو خطوة حقيقية. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  /* عنوان التحويل **من السيرفر** (`/api/public/price` → pay_info) — ممنوع
     يبقى رقم مخمّن في الكود: الشاشة دي بتقول لناس تحوّل فلوس. */
  var PAY = { instapay: null, whatsapp: null, note: null, known: false };

  var STATUS = {
    none:       { t: 'مفيش اشتراك مسجّل', e: '⚪️', c: 'grey',  d: 'لسه مفيش اشتراك على الحضانة دي.' },
    pending:    { t: 'مستنية تفعيل',      e: '⏳', c: 'sun',   d: 'الحساب اتسجل وبانتظار تفعيل الإدارة.' },
    trial:      { t: 'تجربة مجانية',      e: '🎁', c: 'teal',  d: 'بتجربي كل حاجة مجانًا.' },
    active:     { t: 'اشتراك مدفوع',      e: '✅', c: 'green', d: 'الاشتراك شغّال.' },
    overdue:    { t: 'الاشتراك متأخر',    e: '⚠️', c: 'coral', d: 'الدفعة الأخيرة عدّت — حوّلي وابعتيلنا الإيصال.' },
    readonly:   { t: 'التجربة خلصت',      e: '🔒', c: 'coral', d: 'التجربة انتهت — الاشتراك بيفتح كل حاجة تاني.' },
    suspended:  { t: 'موقوف',             e: '⛔️', c: 'coral', d: 'الاشتراك موقوف — كلّمي الإدارة.' },
    cancelled:  { t: 'ملغي',              e: '🚫', c: 'grey',  d: 'الاشتراك ملغي.' }
  };

  /* الأيام بالكلام — مش رقم لاتيني صغير (قاعدة أمين) */
  function daysWords(n) {
    if (n == null || isNaN(n)) return '';
    if (n < 0) return 'خلص من ' + ar(Math.abs(n)) + ' يوم';
    if (n === 0) return 'النهاردة آخر يوم';
    if (n === 1) return 'فاضل يوم واحد';
    if (n === 2) return 'فاضل يومين';
    if (n <= 10) return 'فاضل ' + ar(n) + ' أيام';
    return 'فاضل ' + ar(n) + ' يوم';
  }
  function dateAr(iso) {
    if (!iso) return '';
    try {
      var d = new Date(String(iso).length <= 10 ? (iso + 'T00:00:00') : iso);
      if (isNaN(d.getTime())) return String(iso);
      return ar(d.getDate()) + ' / ' + ar(d.getMonth() + 1) + ' / ' + d.getFullYear();
    } catch (e) { return String(iso); }
  }

  /* تحميل الحالة مرة واحدة وكاتشها — البانر والشاشة بيقروا منها */
  M.subCache = null;
  M.subLoad = function () {
    if (!M.db || !M.db.subscription) return Promise.resolve(null);
    return M.db.subscription().then(function (s) { M.subCache = s; return s; })
      .catch(function () { M.subCache = M.subCache || null; return M.subCache; });
  };
  M.subPrice = null;
  function loadPrice() {
    if (M.subPrice) return Promise.resolve(M.subPrice);
    if (!M.db || !M.db.price) return Promise.resolve(null);
    return M.db.price().then(function (p) { M.subPrice = p; return p; }).catch(function () { return null; });
  }

  /* بانر التحذير: يظهر في كل شاشات اللوحة لما يفضل ٣ أيام أو أقل */
  M.subBanner = function (main) {
    var s = M.subCache;
    if (!s || !main) return;
    var d = s.days_left;
    var risky = (s.status === 'trial' || s.status === 'active' || s.status === 'overdue') && d != null && d <= 3;
    if (!risky) return;
    var box = h('div', 'm-card m-sub-warn');
    box.appendChild(h('b', null, (d < 0 ? '⏰ الاشتراك خلص' : '⏰ ' + daysWords(d))));
    box.appendChild(h('span', null, d < 0
      ? ' — حوّلي الاشتراك وابعتيلنا الإيصال عشان يفضل شغّال.'
      : ' — جدّدي الاشتراك قبل ما يخلص.'));
    var go = btn('الاشتراك والدفع', 'teal sm', function () { M.go('sub'); });
    box.appendChild(go);
    main.appendChild(box);
  };

  M.screens.sub = function (main) {
    var wrap = h('div', 'm-screen m-narrow');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '💳 الاشتراك'));
    wrap.appendChild(bar);
    main.appendChild(wrap);

    var statusCard = h('section', 'm-card');
    statusCard.appendChild(h('h2', 'm-h2', 'حالة الاشتراك'));
    var statusBody = h('div', 'm-sub-state', '<p class="m-sub">بنجيب حالة الاشتراك…</p>');
    statusCard.appendChild(statusBody);
    wrap.appendChild(statusCard);

    var payCard = h('section', 'm-card');
    payCard.appendChild(h('h2', 'm-h2', 'إزاي تدفعي'));
    wrap.appendChild(payCard);

    function paintStatus(s) {
      statusBody.innerHTML = '';
      if (!s) {
        statusBody.appendChild(h('p', 'm-sub', 'مش قادرة أجيب حالة الاشتراك من السيرفر دلوقتي — جرّبي تحديث الصفحة.'));
        return;
      }
      var meta = STATUS[s.status] || STATUS.none;
      var row = h('div', 'm-sub-row');
      row.appendChild(h('div', 'm-sub-badge ' + meta.c, meta.e + ' ' + meta.t));
      var left = h('div', 'm-sub-left');
      left.appendChild(h('b', null, s.status === 'trial' ? daysWords(s.days_left) : (s.status === 'active' ? daysWords(s.days_left) : meta.d)));
      var until = s.status === 'trial' ? s.trial_ends_at : s.paid_until;
      if (until) left.appendChild(h('span', null, (s.status === 'trial' ? 'التجربة بتخلص: ' : 'مدفوع لحد: ') + dateAr(until)));
      if (s.plan) left.appendChild(h('span', null, 'الخطة: ' + (s.plan === 'launch' ? 'سعر الإطلاق' : s.plan) + (s.price ? ' · ' + ar(s.price) + ' جنيه في الشهر' : '')));
      row.appendChild(left);
      statusBody.appendChild(row);

      /* آخر دفعة: بانتظار التفعيل؟ */
      if (M.db && M.db.payments) {
        M.db.payments().then(function (list) {
          var mine = (list || []).filter(function (p) { return p && p.status !== 'rejected'; });
          if (!mine.length) return;
          mine.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
          var p0 = mine[0];
          var line = h('div', 'm-sub-pay');
          line.appendChild(h('b', null, p0.status === 'approved' ? '✅ آخر دفعة اتقبلت' : '⏳ آخر دفعة بانتظار التفعيل'));
          line.appendChild(h('span', null, ' · ' + ar(p0.amount || 0) + ' جنيه · ' + dateAr(p0.created_at)));
          /* المرجع ما يتقسمش على سطرين — «IP-9931» لو اتقطع بيتقري غلط */
          if (p0.ref) line.appendChild(h('span', 'm-sub-ref', ' · مرجع: ' + p0.ref));
          if (p0.status !== 'approved') line.appendChild(h('span', 'm-sub-note', ' التفعيل يدوي — بيتم خلال يوم عمل بعد ما الإيصال يتأكد.'));
          statusBody.appendChild(line);
        }).catch(function () {});
      }
    }

    function paintPay(price) {
      payCard.innerHTML = '';
      payCard.appendChild(h('h2', 'm-h2', 'إزاي تدفعي'));
      var p = price || {};
      if (p.pay_info) {
        PAY.instapay = p.pay_info.instapay || null;
        PAY.whatsapp = p.pay_info.whatsapp || null;
        PAY.note = p.pay_info.note || null;
        PAY.known = !!(PAY.instapay || PAY.whatsapp);
      }
      var amount = p.price != null ? p.price : null;
      var ol = h('ol', 'm-sub-steps');
      if (PAY.instapay) {
        ol.appendChild(h('li', null, 'حوّلي المبلغ على إنستاباي: <b dir="ltr">' + PAY.instapay + '</b>'));
      } else if (PAY.whatsapp) {
        ol.appendChild(h('li', null, 'كلّمي الإدارة على واتساب <b dir="ltr">' + PAY.whatsapp + '</b> وهي بتقولك تحوّلي فين.'));
      } else {
        ol.appendChild(h('li', 'm-sub-pending-pay', 'عنوان التحويل بيتأكد من الإدارة — كلّمي الحضانة قبل ما تحوّلي.'));
      }
      ol.appendChild(h('li', null, 'ابعتيلنا رقم عملية التحويل أو صورة الإيصال من الفورم تحت.'));
      ol.appendChild(h('li', null, 'الإدارة بتفعّل الاشتراك يدويًا خلال يوم عمل.'));
      payCard.appendChild(ol);
      if (amount != null) {
        payCard.appendChild(h('p', 'm-sub-price', 'قيمة الاشتراك الشهري: <b>' + ar(amount) + ' جنيه</b>' +
          (p.child_limit ? (' · لحد ' + ar(p.child_limit) + ' طفل') : '')));
      } else {
        payCard.appendChild(h('p', 'm-sub', 'قيمة الاشتراك بتتحدد من السيرفر — مش قادرة أقراها دلوقتي.'));
      }

      var form = h('div', 'm-sub-form');
      var fAmount = M.input({ placeholder: 'المبلغ المحوّل', inputmode: 'numeric' });
      if (amount != null) fAmount.value = String(amount);
      var fMonths = M.input({ placeholder: 'عدد الشهور', inputmode: 'numeric' });
      fMonths.value = '1';
      var fRef = M.input({ placeholder: 'رقم عملية إنستاباي' });
      var fNote = M.input({ placeholder: 'ملاحظة (اختياري) — مثلًا: اتبعت الإيصال على واتساب' });
      form.appendChild(M.field('المبلغ (جنيه)', fAmount));
      form.appendChild(M.field('عدد الشهور', fMonths));
      form.appendChild(M.field('رقم عملية إنستاباي', fRef));
      form.appendChild(M.field('ملاحظة', fNote));
      var send = btn('بعتت التحويل — سجّلي الدفعة', 'teal', function () {
        var ref = String(fRef.value || '').trim();
        var note = String(fNote.value || '').trim();
        if (!ref && !note) { M.toast('اكتبي رقم العملية أو ملاحظة عن الإيصال'); fRef.focus(); return; }
        if (!M.db || !M.db.addPayment) { M.toast('السيرفر مش متاح'); return; }
        send.disabled = true;
        M.db.addPayment({
          amount: +String(fAmount.value || '').replace(/[^\d.]/g, '') || 0,
          months: Math.max(1, +String(fMonths.value || '1').replace(/[^\d]/g, '') || 1),
          ref: ref, note: note
        }).then(function () {
          M.toast('اتسجلت ✓ — بانتظار التفعيل');
          M.subLoad().then(function (s) { paintStatus(s); });
          fRef.value = ''; fNote.value = '';
        }).catch(function (e) {
          M.toast('مش قادرة أسجّل الدفعة — جرّبي تاني');
        }).then(function () { send.disabled = false; });
      });
      /* v1037: مفيش عنوان تحويل ⇒ مفيش دفع. الزرار بيتقفل والرسالة بتقول ليه. */
      if (!PAY.known) {
        try {
          send.disabled = true;
          send.setAttribute('aria-disabled', 'true');
          send.textContent = 'الدفع مقفول — عنوان التحويل لسه مااتحددش';
        } catch (ePay) {}
      }
      var sendRow = h('div', 'm-form');
      sendRow.appendChild(send);
      form.appendChild(sendRow);
      payCard.appendChild(form);
    }

    paintPay(null);
    loadPrice().then(function (p) { paintPay(p); });
    M.subLoad().then(function (s) { paintStatus(s); });

    return wrap;
  };
})();
