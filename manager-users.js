/* لوحة الحضانة — شاشة «المستخدمين والصلاحيات».
   ------------------------------------------------------------------
   مكان واحد بيجاوب على السؤالين: مين المستخدمين، وكل واحد بيشوف إيه.
   المديرة: كل الحضانة · المعلمة: قاعتها · ولي الأمر والطفل: بكود الطفل، بياناته هو بس.
   الشاشة بتقرا من السيرفر (/api/staff و /api/children) — مش من ذاكرة الجهاز. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn;

  /* الأدوار الأربعة: اللي بيشوفه واللي ممنوع عليه — من نفس قواعد السيرفر */
  var ROLES = [
    { e: '👩‍💼', t: 'المديرة', sees: 'كل الحضانة: كل القاعات والمستويات، المستخدمين وأكوادهم، خطة الدروس، الواجبات، الامتحانات، النتايج، الاشتراك والإعدادات.',
      cant: 'مفيش حد مسموح له أكتر منها — بس ما تقدرش تحذف حسابها هي.' },
    { e: '👩‍🏫', t: 'المعلمة', sees: 'قاعتها بس: أطفال قاعتها وأكوادهم، دروس مستوى قاعتها، واجبات وامتحانات قاعتها، نتايج قاعتها.',
      cant: 'قاعة تانية (403 من السيرفر) · تعديل خطة الحضانة · الإعدادات · حذف طفل · إضافة أو حذف مستخدمين · إضافة دروس أو تعيين واجب إلا لو المديرة فعّلت لها الصلاحية.' },
    { e: '👨‍👩‍👧', t: 'ولي الأمر', sees: 'بكود الطفل: واجب النهاردة، اللي خلص، الدرجات، وإشعارات الواجب.',
      cant: 'أي طفل تاني · القاعات · أي تقارير · تعديل أي حاجة.' },
    { e: '🧒', t: 'الطفل', sees: 'نفس بياناته هو من شاشة الطفل: الدروس والنجوم والواجب — بالكود اللي بيديه له أهله.',
      cant: 'أي حاجة تخص طفل تاني أو الحضانة.' }
  ];

  function copyText(txt) {
    var s = String(txt || '');
    if (!s) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(function () { M.toast('اتنسخ: ' + s); }, function () { M.toast(s); });
        return;
      }
    } catch (e) {}
    M.toast(s);
  }

  function roleName(r) { return r === 'manager' ? 'مديرة' : (r === 'teacher' ? 'معلمة' : r); }

  M.screens.users = function (main) {
    var db = M.db;
    var wrap = h('div', 'm-screen m-users');

    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '👥 المستخدمين والصلاحيات'));
    bar.appendChild(h('div', 'm-bar-sp'));
    bar.appendChild(btn('تحديث', 'ghost sm', function () { M.render(); }));
    wrap.appendChild(bar);

    if (!M.session || M.session.role !== 'manager') {
      wrap.appendChild(h('div', 'm-empty', 'الشاشة دي للمديرة بس. المعلمة تشوف قاعتها من تاب «القاعات».'));
      return wrap;
    }

    /* ---------- ١) الأدوار ---------- */
    var rCard = h('section', 'm-card');
    rCard.appendChild(h('h2', 'm-h2', '🔐 مين بيشوف إيه'));
    var rTable = h('table', 'm-table m-roles');
    rTable.innerHTML = '<thead><tr><th>الدور</th><th>بيشوف</th><th>ممنوع عليه</th></tr></thead>';
    var rBody = h('tbody');
    ROLES.forEach(function (r) {
      var tr = h('tr');
      tr.appendChild(h('td', null, '<b>' + r.e + ' ' + r.t + '</b>'));
      tr.appendChild(h('td', null, r.sees));
      tr.appendChild(h('td', null, r.cant));
      rBody.appendChild(tr);
    });
    rTable.appendChild(rBody);
    rCard.appendChild(rTable);
    wrap.appendChild(rCard);

    /* ---------- ٢) المستخدمين (ستاف) ---------- */
    var sCard = h('section', 'm-card');
    var sHead = h('div', 'm-card-head');
    sHead.appendChild(h('h2', 'm-h2', '👥 المستخدمين'));
    var sCount = h('span', 'm-count', '');
    sHead.appendChild(sCount);
    sCard.appendChild(sHead);
    sCard.appendChild(h('p', 'm-sub', 'كل مستخدم بيدخل بكود الحضانة + رمزه. كود الدخول القصير للمعلمة بيتقال لها مرة واحدة، والرمز بيتغير من هنا في أي وقت.'));

    var sList = h('div', 'm-rows');
    sCard.appendChild(sList);

    var classes = [];
    var classById = {};

    function loadStaff() {
      sList.innerHTML = '';
      sList.appendChild(h('div', 'm-empty sm', 'بنقرا المستخدمين…'));
      var p = db.staff ? db.staff() : (db.teachers ? db.teachers(null) : Promise.resolve([]));
      p.then(function (rows) {
        sList.innerHTML = '';
        rows = rows || [];
        sCount.textContent = String(rows.length);
        if (!rows.length) { sList.appendChild(h('div', 'm-empty sm', 'مفيش مستخدمين غيرك')); return; }
        rows.forEach(function (s) {
          var r = h('div', 'm-row');
          var cls = s.class_id ? (classById[s.class_id] || {}).name : '';
          var permTxt = (s.permissions && (s.permissions.add_lessons || s.permissions.assign))
            ? [s.permissions.add_lessons ? 'بتضيف دروس' : '', s.permissions.assign ? 'بتعيّن واجب' : ''].filter(Boolean).join(' · ')
            : (s.role === 'teacher' ? 'قراءة بس' : 'كل الصلاحيات');
          var sub = roleName(s.role) + (cls ? ' · ' + cls : '') + (s.phone ? ' · ' + s.phone : '') + ' · ' + permTxt;
          var main = h('div', 'm-row-main', '<b>' + (s.name || '') + '</b><span>' + sub + '</span>');
          if (s.login_code) {
            var codeBtn = btn('كود الدخول: ' + s.login_code, 'ghost sm', function () { copyText(s.login_code); });
            codeBtn.title = 'انسخي الكود';
            main.appendChild(codeBtn);
          }
          main.appendChild(h('span', null, s.has_pin ? 'الرمز: <b>محدَّد</b>' : 'الرمز: <b>لسه مفيش</b>'));
          r.appendChild(main);

          r.appendChild(btn('رمز جديد', 'ghost sm', function () {
            var pin = '';
            for (var i = 0; i < 6; i++) pin += String(Math.floor(Math.random() * 10));
            if (/^(\d)\1{5}$/.test(pin) || '0123456789'.indexOf(pin) >= 0 || '9876543210'.indexOf(pin) >= 0) pin = '847291';
            db.resetStaffPin(s.id, pin).then(function () {
              var box = h('div', 'm-box');
              box.appendChild(h('div', 'm-box-t', 'رمز ' + (s.name || '') + ' الجديد'));
              var big = h('div', null, pin);
              big.style.cssText = 'font-size:26px;font-weight:900;letter-spacing:4px;text-align:center;color:#0F766E;margin:6px 0';
              box.appendChild(big);
              box.appendChild(h('div', 'm-empty sm', 'قوليه للمعلمة دلوقتي — الرمز مش بيتعرض تاني.'));
              box.appendChild(btn('تمام', 'teal sm', function () { if (box.parentNode) box.parentNode.removeChild(box); }));
              if (r.parentNode) r.parentNode.insertBefore(box, r.nextSibling);
              M.toast('اتعمل رمز جديد');
            }).catch(M.errBox);
          }));

          if (s.role === 'teacher') {
            r.appendChild(btn('صلاحيات', 'ghost sm', function () {
              var box = h('div', 'm-form');
              function chk(label, on) {
                var lab = h('label', 'm-check-row');
                var cb = h('input', 'm-check');
                cb.type = 'checkbox'; cb.checked = !!on;
                lab.appendChild(cb); lab.appendChild(h('span', null, label));
                return { el: lab, cb: cb };
              }
              var a1 = chk('تقدر تضيف دروس', s.permissions && s.permissions.add_lessons);
              var a2 = chk('تقدر تعيّن واجب', s.permissions && s.permissions.assign);
              var msg = h('div', 'm-auth-msg');
              box.appendChild(a1.el); box.appendChild(a2.el);
              box.appendChild(btn('احفظ', 'teal sm', function () {
                db.setStaffPerms(s.id, { add_lessons: !!a1.cb.checked, assign: !!a2.cb.checked })
                  .then(function () { M.toast('اتحفظت الصلاحيات'); loadStaff(); })
                  .catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أحفظ'; });
              }));
              box.appendChild(msg);
              if (r.parentNode) r.parentNode.insertBefore(box, r.nextSibling);
            }));
          }

          r.appendChild(btn('شيل', 'ghost sm', function () {
            M.confirm('أشيل «' + (s.name || '') + '»؟ مش هيقدر يدخل تاني.', function () {
              db.removeStaff(s.id).then(function () { M.toast('اتشال'); loadStaff(); }).catch(M.errBox);
            }, 'أيوه، شيله');
          }));
          sList.appendChild(r);
        });
      }).catch(function (e) {
        sList.innerHTML = '';
        sList.appendChild(h('div', 'm-empty sm', (e && e.message) || 'مش قادر أقرا المستخدمين'));
      });
    }

    /* إضافة مستخدم */
    var fCard = h('div', 'm-form');
    fCard.appendChild(h('h3', 'm-h2', '➕ مستخدم جديد'));
    var name = M.input({ placeholder: 'الاسم' });
    var phone = M.input({ placeholder: 'الموبايل (اختياري)', inputmode: 'tel' });
    var pin = M.input({ placeholder: 'رمز ٦ أرقام', inputmode: 'numeric' });
    var roleSel = M.select([{ id: 'teacher', name: 'معلمة' }, { id: 'manager', name: 'مديرة' }], 'teacher');
    var classSel = M.select([], '');
    var fName = M.field('الاسم', name);
    var fPhone = M.field('الموبايل', phone);
    var fPin = M.field('الرمز (٦ أرقام)', pin);
    var fRole = M.field('الدور', roleSel);
    var fClass = M.field('القاعة (للمعلمة)', classSel);
    fCard.appendChild(fName); fCard.appendChild(fPhone); fCard.appendChild(fPin);
    fCard.appendChild(fRole); fCard.appendChild(fClass);

    function pchk(label) {
      var lab = h('label', 'm-check-row');
      var cb = h('input', 'm-check');
      cb.type = 'checkbox';
      lab.appendChild(cb); lab.appendChild(h('span', null, label));
      return { el: lab, cb: cb };
    }
    var pLessons = pchk('تقدر تضيف دروس');
    var pAssign = pchk('تقدر تعيّن واجب');
    fCard.appendChild(pLessons.el);
    fCard.appendChild(pAssign.el);

    function syncRole() {
      var isTeacher = roleSel.value === 'teacher';
      fClass.style.display = isTeacher ? '' : 'none';
      pLessons.el.style.display = isTeacher ? '' : 'none';
      pAssign.el.style.display = isTeacher ? '' : 'none';
    }
    roleSel.onchange = syncRole;
    syncRole();

    var addMsg = h('div', 'm-auth-msg');
    fCard.appendChild(addMsg);
    fCard.appendChild(btn('ضيف المستخدم', 'teal wide', function () {
      var self = this;
      addMsg.textContent = '';
      var nm = String(name.value || '').trim();
      var pv = String(pin.value || '').trim();
      if (!nm) { addMsg.textContent = 'اكتبي الاسم'; return; }
      if (!/^\d{6}$/.test(pv)) { addMsg.textContent = 'الرمز لازم ٦ أرقام'; return; }
      if (roleSel.value === 'teacher' && !classSel.value) { addMsg.textContent = 'اختاري القاعة'; return; }
      self.disabled = true;
      db.addStaff({
        name: nm, role: roleSel.value, class_id: roleSel.value === 'teacher' ? classSel.value : null,
        phone: String(phone.value || '').trim(), pin: pv,
        permissions: { add_lessons: !!pLessons.cb.checked, assign: !!pAssign.cb.checked }
      }).then(function (st) {
        name.value = phone.value = pin.value = '';
        M.toast(st && st.login_code ? ('اتضاف · كود دخوله ' + st.login_code) : 'اتضاف');
        loadStaff();
      }).catch(function (e) { addMsg.textContent = (e && e.message) || 'مش قادر أضيف'; })
        .then(function () { self.disabled = false; });
    }));
    sCard.appendChild(fCard);
    wrap.appendChild(sCard);

    /* ---------- ٣) الأطفال وأكواد الأهل ---------- */
    var kCard = h('section', 'm-card');
    var kHead = h('div', 'm-card-head');
    kHead.appendChild(h('h2', 'm-h2', '🧒 الأطفال وأكواد الدخول'));
    var kCount = h('span', 'm-count', '');
    kHead.appendChild(kCount);
    kCard.appendChild(kHead);
    kCard.appendChild(h('p', 'm-sub', 'الكود بيدخل بيه الطفل من شاشة الطفل، وولي الأمر بيدخل بيه من «واجب النهاردة» — كل واحد بيشوف بيانات الطفل ده بس.'));

    var kTable = h('table', 'm-table');
    kTable.innerHTML = '<thead><tr><th>الاسم</th><th>القاعة</th><th>المستوى</th><th>الكود</th><th></th></tr></thead>';
    var kBody = h('tbody');
    kTable.appendChild(kBody);
    kCard.appendChild(kTable);
    wrap.appendChild(kCard);

    function loadClasses() {
      return db.classes().then(function (list) {
        classes = list || [];
        classById = {};
        classes.forEach(function (c) { classById[c.id] = c; });
        classSel.innerHTML = '';
        classes.forEach(function (c) {
          var op = h('option', null, c.name + ' — ' + M.levelName(c.level));
          op.value = c.id;
          classSel.appendChild(op);
        });
        if (!classes.length) {
          var op2 = h('option', null, 'مفيش قاعات — اعملها من تاب القاعات');
          op2.value = '';
          classSel.appendChild(op2);
        }
      });
    }

    function loadKids() {
      kBody.innerHTML = '<tr><td colspan="5">بنقرا الأطفال…</td></tr>';
      var p = db.childrenList ? db.childrenList() : db.children();
      p.then(function (kids) {
        kids = kids || [];
        kCount.textContent = String(kids.length);
        kBody.innerHTML = '';
        if (!kids.length) {
          kBody.appendChild(h('tr', null, '<td colspan="5">مفيش أطفال مسجلين</td>'));
          return;
        }
        kids.forEach(function (k) {
          var tr = h('tr');
          tr.appendChild(h('td', null, k.name || ''));
          tr.appendChild(h('td', null, k.class_name || (classById[k.class_id] || {}).name || ''));
          tr.appendChild(h('td', null, M.levelName(k.level)));
          tr.appendChild(h('td', null, k.code ? '<b>' + k.code + '</b>' : '—'));
          var td = h('td');
          if (k.code) td.appendChild(btn('انسخ', 'ghost sm', function () { copyText(k.code); }));
          tr.appendChild(td);
          kBody.appendChild(tr);
        });
      }).catch(function (e) {
        kBody.innerHTML = '';
        kBody.appendChild(h('tr', null, '<td colspan="5">' + ((e && e.message) || 'مش قادر أقرا الأطفال') + '</td>'));
      });
    }

    loadClasses().then(function () { loadStaff(); loadKids(); }, function () { loadStaff(); loadKids(); });
    return wrap;
  };
})();
