/* تشكيل عربي — للعرض بس. بعض الخطوط مش بتعمل shaping صح للحركات على الأحجام الصغيرة،
   فالاسم بيتشوّه. البيانات بتفضل زي ما هي. */
function noTashkeel(s) {
  return String(s == null ? '' : s).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
}
window.noTashkeel = noTashkeel;
/* لوحة الحضانة — القاعات: إنشاء/تعديل/حذف قاعة، معلمات القاعة، أطفالها */
(function () {
  /* اسم القاعة بيتعرض مرة واحدة — لو الاسم نفسه بيبدأ بـ«قاعة» مانكررهوش */
  function clsLabel(n) {
    var t = String(n == null ? '' : n).trim();
    return /^قاعة(\s|$)/.test(t) ? t : 'قاعة ' + t;
  }

  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  /* العدّاد بالكلام لحد ١٠: «٥» في الخط العربي بتتقري «٠» في سكرين صغير
     (أمين قرا «٥ قاعة» على إنها «٠ قاعة»)، فبنتكلم بدل الرقم. فوق ١٠ أرقام. */
  var W3 = ['تلات', 'أربع', 'خمس', 'ست', 'سبع', 'تمان', 'تسع', 'عشر'];
  function countLabel(n, u) {
    if (n === 0) return 'مفيش ' + u.plural;
    if (n === 1) return u.one;
    if (n === 2) return u.two;
    if (n <= 10) return W3[n - 3] + ' ' + u.plural;
    return ar(n) + ' ' + u.singular;
  }
  var ROOMS_U = { one: 'قاعة واحدة', two: 'قاعتين', plural: 'قاعات', singular: 'قاعة' };
  var KIDS_U = { one: 'طفل واحد', two: 'طفلين', plural: 'أطفال', singular: 'طفل' };
  var TEACHERS_U = { one: 'معلمة واحدة', two: 'معلمتين', plural: 'معلمات', singular: 'معلمة' };

  M.screens.rooms = function (main) {
    var wrap = h('div', 'm-screen');
    var db = M.db;
    var isMgr = M.isManager();

    /* ---- الهيدر ---- */
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', 'القاعات'));
    var count = h('span', 'm-count', '');
    bar.appendChild(count);
    if (isMgr) {
      var addBtn = btn('+ قاعة جديدة', 'teal', function () { newClass(); });
      bar.appendChild(addBtn);
    }
    bar.appendChild(h('div', 'm-bar-sp'));
    wrap.appendChild(bar);

    /* J2: توجيه أول مرة — يختفي بعد أول قاعة فيها أطفال */
    (function firstRun() {
      var hint = h('div', 'm-hint-first', 'ابدأي بقاعة، بعدين ضيفي أطفالك، وهنطلعلك كود لكل طفل');
      hint.style.cssText = 'font-size:14px;font-weight:800;color:#0F766E;background:#E6FFFA;border:1.5px solid #14B8A6;border-radius:14px;padding:10px 12px;margin:0 0 10px;text-align:right';
      wrap.appendChild(hint);
      setTimeout(function () {
        var kids = document.querySelectorAll('#m-rooms-detail .m-kidcode').length;
        if (kids > 0) hint.style.display = 'none';
      }, 2500);
    })();

    var cols = h('div', 'm-cols');
    var aside = h('div', 'm-aside');
    var list = h('div', 'm-list');
    list.id = 'm-rooms-list';
    aside.appendChild(list);
    var detail = h('div', 'm-detail');
    detail.id = 'm-rooms-detail';
    cols.appendChild(aside);
    cols.appendChild(detail);
    wrap.appendChild(cols);

    function newClass() {
      var ov = h('div', 'm-ov');
      var box = h('div', 'm-box');
      box.appendChild(h('div', 'm-box-t', 'قاعة جديدة'));
      var name = M.input({ placeholder: 'اسم القاعة (مثال: أ)' });
      var level = M.select(M.levels().map(function (l) { return { id: l.id, name: l.name }; }), 'pre');
      box.appendChild(M.field('اسم القاعة', name));
      box.appendChild(M.field('المستوى', level));
      var row = h('div', 'm-box-b');
      row.appendChild(btn('أضيفي', 'teal', function () {
        var self = this; if (self && self.disabled) return; if (self) self.disabled = true;
        db.createClass({ name: name.value, level: level.value }).then(function (c) {
          ov.remove();
          M.state.classId = c.id;
          M.toast('اتعملت قاعة «' + c.name + '»');
          load();
        }).catch(function (e) { if (self) self.disabled = false; M.errBox(e); });
      }));
      row.appendChild(btn('إلغاء', 'ghost', function () { ov.remove(); }));
      box.appendChild(row);
      ov.appendChild(box);
      document.body.appendChild(ov);
      name.focus();
    }

    function load() {
      db.classes().then(function (classes) {
        count.textContent = countLabel(classes.length, ROOMS_U);
        list.innerHTML = '';
        if (!classes.length) {
          list.appendChild(h('div', 'm-empty', 'مفيش قاعات لسه — ابدأي بـ«قاعة جديدة».'));
          /* v988: الشاشة كانت ٧٣٪ فراغ بعد «مفيش قاعات» (٥٧٨px فاضي من ٧٨٨).
             بدل الفراغ: خطوات أول مرة + زرار كبير. */
          detail.innerHTML = '';
          var first = h('div', 'm-first');
          first.appendChild(h('div', 'm-first-t', 'أول قاعة في ٣ خطوات'));
          var steps = [
            ['١', 'اعملي قاعة', 'اسمها + المستوى (تمهيدي · KG1 · KG2). القاعة هي اللي بتجمع الأطفال.'],
            ['٢', 'ضيفي أطفالك', 'كل طفل بياخد كود خاص بيه، وده اللي الأهل بيدخلوا بيه.'],
            ['٣', 'اكتبي واجب النهاردة', 'الواجب اللي بتكتبيه بيظهر للأهل على نفس الكود — ومن غير أي ورق.']
          ];
          steps.forEach(function (st) {
            var row = h('div', 'm-first-row');
            row.appendChild(h('span', 'm-first-n', st[0]));
            var tx = h('div', 'm-first-tx');
            tx.appendChild(h('b', null, st[1]));
            tx.appendChild(h('span', null, st[2]));
            row.appendChild(tx);
            first.appendChild(row);
          });
          var big = btn('+ اعملي أول قاعة', 'teal wide', function () { newClass(); });
          big.style.marginTop = '10px';
          first.appendChild(big);
          detail.appendChild(first);
          return;
        }
        var cur = M.state.classId;
        if (!cur || !classes.some(function (c) { return c.id === cur; })) cur = classes[0].id;
        M.state.classId = cur;
        classes.forEach(function (c) {
          var b = h('button', 'm-cls' + (c.id === cur ? ' on' : ''));
          b.type = 'button';
          b.innerHTML =
            '<span class="m-cls-n">' + c.name + '</span>' +
            /* «·» جنب رقم عربي بيتقري صفر (٥ · = ٥٠). فاصل واضح + العدّ بالكلام. */
            '<span class="m-cls-m">' + M.levelName(c.level) + ' — ' + countLabel(c.children_count, KIDS_U) +
            (c.teacher ? ' — ' + c.teacher : '') + '</span>';
          b.onclick = function () { M.state.classId = c.id; load(); };
          list.appendChild(b);
        });
        detailFor(classes.filter(function (c) { return c.id === cur; })[0], classes);
      }).catch(M.errBox);
    }

    function detailFor(c, classes) {
      detail.innerHTML = '';
      if (!c) return;
      var head = h('div', 'm-detail-head');
      var ttl = h('div', 'm-detail-ttl');
      ttl.appendChild(h('b', null, clsLabel(c.name)));
      ttl.appendChild(h('span', null, M.levelName(c.level) + ' — ' + countLabel(c.children_count, KIDS_U) + ' — ' + countLabel(c.teachers_count, TEACHERS_U)));
      head.appendChild(ttl);

      if (isMgr) {
        head.appendChild(btn('تعديل الاسم', 'ghost sm', function () {
          M.prompt('اسم القاعة', c.name, function (n) {
            db.renameClass(c.id, n).then(function () { M.toast('اتغيّر الاسم'); load(); }).catch(M.errBox);
          });
        }));
        head.appendChild(btn('حذف القاعة', 'danger sm', function () {
          M.confirm('أحذف قاعة «' + c.name + '»؟ هيتشال معاها ' + ar(c.children_count) + ' طفل ودرجاتهم.', function () {
            db.deleteClass(c.id).then(function () {
              M.state.classId = null;
              M.toast('اتحذفت');
              load();
            }).catch(M.errBox);
          }, 'أيوه، احذفي');
        }));
      }
      detail.appendChild(head);

      /* ---- المعلمات ---- */
      var tCard = h('section', 'm-card');
      tCard.appendChild(h('h2', 'm-h2', ' معلمات القاعة'));
      var tList = h('div', 'm-rows');
      tCard.appendChild(tList);
      db.teachers(c.id).then(function (ts) {
        tList.innerHTML = '';
        /* D13: كارت الأطفال الأول دايماً — المعلمات بعده */
        try {
          var kc0 = document.getElementById('m-kids-card');
          if (kc0 && tCard && tCard.parentNode) tCard.parentNode.insertBefore(kc0, tCard);
        } catch (e0) {}
        if (!ts.length) {
          tList.appendChild(h('div', 'm-empty sm', 'مفيش معلمة على القاعة دي'));
          /* قاعة ب٠ معلمة: كارت الأطفال يطلع فوق كارت المعلمات */
          try {
            var kc = document.getElementById('m-kids-card');
            if (kc && tCard && tCard.parentNode) tCard.parentNode.insertBefore(kc, tCard);
          } catch (e) {}
        }
        ts.forEach(function (t) {
          var r = h('div', 'm-row');
          var permTxt = (t.permissions && (t.permissions.add_lessons || t.permissions.assign))
            ? [t.permissions.add_lessons ? 'بتضيف دروس' : '', t.permissions.assign ? 'بتعيّن واجب' : ''].filter(Boolean).join(' · ')
            : 'قراءة بس';
          var main = h('div', 'm-row-main', '<b>' + noTashkeel(t.name) + '</b><span>' + (t.phone || 'من غير رقم') + ' · ' + permTxt + '</span>');
          /* كود الدخول القصير بتاع المعلمة — المديرة هي اللي بتشوفه وتقوله لها */
          if (t.login_code) main.appendChild(h('span', null, 'كود دخولها: <b>' + t.login_code + '</b>'));
          /* قرار أمين: المديرة تدّي المعلمة رمز جديد من نفس المكان */
          main.appendChild(h('span', null, t.has_pin ? 'رمزها: <b>محدَّد</b> (مش بيتعرض للأمان)' : 'رمزها: <b>لسه مفيش</b>'));
          r.appendChild(main);
          if (isMgr) {
            r.appendChild(btn('رمز جديد', 'ghost sm', function () {
              var pin = '';
              for (var i = 0; i < 6; i++) pin += String(Math.floor(Math.random() * 10));
              if (['123456', '654321', '111111', '000000', '222222', '333333'].indexOf(pin) >= 0) pin = '847291';
              db.resetStaffPin(t.id, pin).then(function () {
                var box = h('div', 'm-box');
                box.appendChild(h('div', 'm-box-t', 'رمز ' + t.name + ' الجديد'));
                var big = h('div', null, pin);
                big.style.cssText = 'font-size:26px;font-weight:900;letter-spacing:4px;text-align:center;color:#0F766E;margin:6px 0';
                box.appendChild(big);
                box.appendChild(h('div', 'm-empty sm', 'قوليه للمعلمة دلوقتي — الرمز مش بيتعرض تاني.'));
                box.appendChild(btn('تمام', 'teal sm', function () { if (box.parentNode) box.parentNode.removeChild(box); }));
                if (r.parentNode) r.parentNode.insertBefore(box, r.nextSibling);
                M.toast('اتعمل رمز جديد');
              }).catch(function (e) { M.errBox(e); });
            }));
          }
          if (isMgr) {
            /* صلاحيات المعلمة: بتضيف دروس؟ بتعيّن واجب؟ */
            r.appendChild(btn('صلاحيات', 'ghost sm', function () {
              var box = h('div', 'm-form m-perm-box');
              function chk(label, on) {
                var lab = h('label', 'm-check-row');
                var cb = h('input', 'm-check');
                cb.type = 'checkbox';
                cb.checked = !!on;
                lab.appendChild(cb);
                lab.appendChild(h('span', null, label));
                return { el: lab, cb: cb };
              }
              var a1 = chk('تقدر تضيف دروس', t.permissions && t.permissions.add_lessons);
              var a2 = chk('تقدر تعيّن واجب', t.permissions && t.permissions.assign);
              var msg = h('div', 'm-auth-msg');
              box.appendChild(a1.el); box.appendChild(a2.el);
              box.appendChild(btn('احفظ', 'teal sm', function () {
                db.setStaffPerms(t.id, { add_lessons: !!a1.cb.checked, assign: !!a2.cb.checked })
                  .then(function () { M.toast('اتحفظت الصلاحيات'); load(); })
                  .catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أحفظ'; });
              }));
              box.appendChild(msg);
              r.parentNode.insertBefore(box, r.nextSibling);
            }));
            /* reset لرمز المعلمة — المديرة بس. اللي فوق بيولّد رمز عشوائي، وده اللي بتختاره بنفسها */
            r.appendChild(btn('رمز من عندي', 'ghost sm', function () {
              var box = h('div', 'm-form m-pin-reset');
              var pin = M.input({ placeholder: 'رمز جديد ٦ أرقام', inputmode: 'numeric' });
              var msg = h('div', 'm-auth-msg');
              box.appendChild(pin);
              box.appendChild(btn('احفظ', 'teal sm', function () {
                var v = String(pin.value || '').trim();
                if (!/^\d{6}$/.test(v)) { msg.textContent = 'الرمز لازم ٦ أرقام'; return; }
                if (/^(\d)\1{5}$/.test(v) || '0123456789'.indexOf(v) >= 0 || '9876543210'.indexOf(v) >= 0) {
                  msg.textContent = 'الرمز ده سهل — اختاري ٦ أرقام مش متكررة ومش متسلسلة'; return;
                }
                db.resetStaffPin(t.id, v).then(function () {
                  M.toast('اتغيّر رمز ' + t.name);
                  box.parentNode && box.parentNode.removeChild(box);
                }).catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أغيّر'; });
              }));
              box.appendChild(msg);
              r.parentNode.insertBefore(box, r.nextSibling);
            }));
            r.appendChild(btn('شيل', 'ghost sm', function () {
              db.removeTeacher(t.id).then(load).catch(M.errBox);
            }));
          }
          tList.appendChild(r);
        });
      });
      if (isMgr) {
        var tForm = h('div', 'm-form');
        var tName = M.input({ placeholder: 'اسم المعلمة' });
        var tPhone = M.input({ placeholder: 'الموبايل (اختياري)', inputmode: 'tel' });
        var tPin = M.input({ placeholder: 'رمز دخولها', inputmode: 'numeric' });
        tForm.appendChild(tName); tForm.appendChild(tPhone); tForm.appendChild(tPin);
        function pchk(label) {
          var lab = h('label', 'm-check-row');
          var cb = h('input', 'm-check');
          cb.type = 'checkbox';
          lab.appendChild(cb); lab.appendChild(h('span', null, label));
          return { el: lab, cb: cb };
        }
        var pLessons = pchk('تقدر تضيف دروس');
        var pAssign = pchk('تقدر تعيّن واجب');
        tForm.appendChild(pLessons.el);
        tForm.appendChild(pAssign.el);
        tForm.appendChild(btn('ضيفي معلمة', 'teal sm', function () {
          var self = this; if (self && self.disabled) return; if (self) self.disabled = true;
          /* رمز افتراضي '0000' كان بيرجع ٤٠٠ من السيرفر (الرمز ٦ أرقام) — المديرة كانت
             تشوف خطأ مش فاهماه. دلوقتي بنقول لها تكتب الرمز قبل ما نضيف. */
          if (!/^\d{6}$/.test(String(tPin.value || '').trim())) {
            M.toast('اكتبي رمز ٦ أرقام للمعلمة الأول');
            if (self) self.disabled = false;
            try { if (window.Warn) Warn.shake(tPin); } catch (eW) {}
            return;
          }
          db.addTeacher({ class_id: c.id, name: tName.value, phone: tPhone.value, pin: String(tPin.value).trim(),
            permissions: { add_lessons: !!pLessons.cb.checked, assign: !!pAssign.cb.checked } })
            .then(function (st) {
              tName.value = tPhone.value = tPin.value = '';
              M.toast(st && st.login_code ? ('اتضافت · كود دخولها ' + st.login_code) : 'اتضافت');
              load();
            })
            .catch(function (e) { if (self) self.disabled = false; M.errBox(e); });
        }));
        tCard.appendChild(tForm);
      }
      detail.appendChild(tCard);

      /* ---- الأطفال ---- */
      var kCard = h('section', 'm-card');
      kCard.id = 'm-kids-card';
      var kHead = h('div', 'm-card-head');
      kHead.appendChild(h('h2', 'm-h2', 'أطفال القاعة'));
      var kCount = h('span', 'm-count', '');
      kHead.appendChild(kCount);
      kCard.appendChild(kHead);

      var table = h('table', 'm-table');
      table.innerHTML = '<thead><tr><th>الاسم</th><th>الكود</th><th>المستوى</th><th>القاعة</th><th></th></tr></thead>';
      var tbody = h('tbody');
      table.appendChild(tbody);
      kCard.appendChild(table);

      var kForm = h('div', 'm-form');
      var kName = M.input({ placeholder: 'اسم الطفل' });
      var kClass = M.select(classes.map(function (x) { return { id: x.id, name: clsLabel(x.name) }; }), c.id);
      var kLevel = M.select(M.levels().map(function (l) { return { id: l.id, name: l.name }; }), c.level || 'pre');
      kForm.appendChild(kName); kForm.appendChild(kClass); kForm.appendChild(kLevel);
      kForm.appendChild(btn('+ ضيفي طفل', 'teal sm', function () {
        var self = this; if (self && self.disabled) return; if (self) self.disabled = true;
        db.addChild({ name: kName.value, class_id: kClass.value, level: kLevel.value })
          .then(function () { kName.value = ''; if (self) self.disabled = false; M.toast('اتضاف'); load(); })
          .catch(function (e) { if (self) self.disabled = false; M.errBox(e); });
      }));
      kCard.appendChild(kForm);
      detail.appendChild(kCard);

      /* (٤) هيكل تحميل بدل جدول فاضي ٦ ثواني — المعلمة تشوف إن فيه شغل بيحصل */
      (function skeleton() {
        try {
          tbody.innerHTML = '';
          for (var i = 0; i < 4; i++) {
            var tr = h('tr', 'm-skel-row');
            for (var j = 0; j < 5; j++) {
              var td = h('td');
              var bar = h('span', 'm-skel');
              bar.style.cssText = 'display:block;height:12px;border-radius:6px;background:linear-gradient(90deg,#EFE6D6 25%,#F8F2E6 50%,#EFE6D6 75%);background-size:200% 100%;animation:mskel 1.2s infinite';
              td.appendChild(bar);
              tr.appendChild(td);
            }
            tbody.appendChild(tr);
          }
          if (!document.getElementById('mskel-kf')) {
            var st = document.createElement('style');
            st.id = 'mskel-kf';
            st.textContent = '@keyframes mskel{0%{background-position:200% 0}100%{background-position:-200% 0}}';
            (document.head || document.documentElement).appendChild(st);
          }
        } catch (e) {}
      })();
      db.children(c.id).then(function (kids) {
        kCount.textContent = countLabel(kids.length, KIDS_U);
        tbody.innerHTML = '';
        if (!kids.length) {
          var tr = h('tr');
          var td = h('td', 'm-empty sm', 'مفيش أطفال في القاعة دي');
          td.colSpan = 5;
          tr.appendChild(td); tbody.appendChild(tr);
          return;
        }
        kids.forEach(function (k) {
          var tr = h('tr');
          var tdN = h('td', null, noTashkeel(k.name)); tdN.dataset.l = 'الاسم';
          /* كود الطفل: الأهل بيدخلوا بيه التطبيق — بالضغط عليه بيتنسخ */
          var tdB = h('td', 'm-kidcode'); tdB.dataset.l = 'الكود';
          var codeBtn = btn(k.code || '—', 'ghost sm m-code-btn', function () {
            var code = String(k.code || '');
            if (!code) return;
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code);
              else { var ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
              M.toast('اتنسخ كود ' + k.name + ': ' + code);
            } catch (e) { M.toast('الكود: ' + code); }
          }, { title: 'انسخي كود الطفل', 'aria-label': 'كود الطفل' });
          tdB.appendChild(codeBtn);
          var tdL = h('td', null, M.levelName(k.level)); tdL.dataset.l = 'المستوى';
          var cl = classes.filter(function (x) { return x.id === k.class_id; })[0];
          var tdC = h('td', null, cl ? clsLabel(cl.name) : ''); tdC.dataset.l = 'القاعة';
          var tdA = h('td', 'm-acts'); tdA.dataset.l = '';
          /* D8: النقل والتعديل والحذف للمديرة بس */
          if (isMgr) {
            var mv = M.select(classes.map(function (x) { return { id: x.id, name: clsLabel(x.name) }; }), k.class_id, { 'aria-label': 'نقل الطفل' });
            mv.className = 'm-input m-input-sm m-move';
            mv.onchange = function () {
              db.updateChild(k.id, { class_id: mv.value }).then(function () { M.toast('اتنقل'); load(); }).catch(M.errBox);
            };
            tdA.appendChild(mv);
            var ren = btn(M.icon('pencil', 18), 'm-icon', function () {
              M.prompt('اسم الطفل', k.name, function (n) {
                db.updateChild(k.id, { name: n }).then(load).catch(M.errBox);
              });
            }, { title: 'تعديل الاسم', 'aria-label': 'تعديل الاسم' });
            tdA.appendChild(ren);
            var del = btn(M.icon('trash', 18), 'm-icon danger', function () {
              M.confirm('أحذف «' + k.name + '» من القاعة؟', function () {
                db.deleteChild(k.id).then(function () {
                  /* D17: الصف يختفي فورًا — مش بعد ريفريش */
                  try { if (tr && tr.parentNode) tr.parentNode.removeChild(tr); } catch (e) {}
                  M.toast('اتحذف');
                  load();
                }).catch(M.errBox);
              });
            }, { title: 'حذف', 'aria-label': 'حذف' });
            tdA.appendChild(del);
          }
          /* تقدّم الطفل — قراءة بس، للمعلمة (قاعتها) والمديرة (أي طفل) */
          var PROG_SUBJ = { ar: 'عربي', ma: 'حساب', en: 'إنجليزي', re: 'دين' };
          function dayShort(iso) {
            try {
              var d = new Date(iso);
              if (isNaN(d.getTime())) return '';
              var mon = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
              return d.getDate() + ' ' + mon[d.getMonth()];
            } catch (e) { return ''; }
          }
          function bookName(b) {
            var m = { 'kg1-ar-letters': 'حروفي', 'kg1-en': 'إنجليزي', 'kg1-ma': 'أرقامي', 'kg1-re': 'قرآن' };
            return m[b] || b || '';
          }
          function line(txt, css) {
            var d = h('div', null, txt);
            d.style.cssText = css || 'font-size:13px;font-weight:700;color:#3B3226;margin:2px 0';
            return d;
          }
          var progBtn = btn('تقدّم', 'ghost sm', function () {
            var nx = tr.nextSibling;
            if (nx && nx.classList && nx.classList.contains('m-prog-box')) { nx.parentNode.removeChild(nx); return; }
            var box = h('div', 'm-form m-prog-box');
            var ttl = h('div', 'm-box-t', 'تقدّم ' + noTashkeel(k.name));
            box.appendChild(ttl);
            var body = h('div', null, 'بنجيب التقدّم…');
            body.style.cssText = 'font-size:13px;font-weight:700;color:#8A7F6B;margin:4px 0';
            box.appendChild(body);
            tr.parentNode.insertBefore(box, tr.nextSibling);
            db.childProgress(k.id).then(function (pr) {
              body.parentNode && body.parentNode.removeChild(body);
              var stars = h('div', null, pr.lessons_recorded ? ('★ ' + ar(pr.stars) + ' نجمة') : 'لسه مفيش دروس متسجلة');
              stars.style.cssText = 'font-size:15px;font-weight:900;color:#0F766E;margin:2px 0 8px';
              box.appendChild(stars);
              (pr.lessons || []).slice(0, 5).forEach(function (ls) {
                var parts = String(ls.lesson_id || '').split('/');
                var idx = parseInt(parts[1], 10);
                box.appendChild(line('درس ' + ar(isNaN(idx) ? 1 : idx + 1) + ' · ' + bookName(parts[0]) + (ls.done_at ? ' · ' + dayShort(ls.done_at) : '')));
              });
              if (!(pr.results || []).length) box.appendChild(line('مفيش نتايج امتحانات لسه', 'font-size:13px;font-weight:700;color:#8A7F6B;margin:6px 0 2px'));
              (pr.results || []).slice(0, 4).forEach(function (r) {
                box.appendChild(line((PROG_SUBJ[r.subject] || r.subject) + ' · ' + (r.kind === 'exam' ? 'امتحان' : r.kind === 'homework' ? 'واجب' : 'درس') + ' · ' + ar(r.score) + ' من ' + ar(r.total) + (r.at ? ' · ' + dayShort(r.at) : '')));
              });
              var aw = pr.assignments || { total: 0, done: 0 };
              box.appendChild(line('الواجبات: ' + ar(aw.done) + ' من ' + ar(aw.total) + ' خلصهم', 'font-size:13px;font-weight:800;color:#3B3226;margin-top:8px'));
            }).catch(function (e) { body.textContent = (e && e.message) || 'مش قادر أجيب التقدّم'; });
          }, { title: 'تقدّم الطفل', 'aria-label': 'تقدّم الطفل' });
          /* مقاس مقصود: الزرار مايتكسرش على سطرين وسط أزرار الصف */
          progBtn.style.cssText = 'white-space:nowrap;min-width:66px;height:34px;padding:0 10px;font-size:13px;font-weight:800';
          tdA.appendChild(progBtn);

          tr.appendChild(tdN); tr.appendChild(tdB); tr.appendChild(tdL); tr.appendChild(tdC); tr.appendChild(tdA);
          tbody.appendChild(tr);
        });
      }).catch(M.errBox);
    }

    load();
    return wrap;
  };
})();
