/* لوحة الحضانة — الحضور اليومي.
   شبكة بسيطة: كل طفل و٣ أزرار (حاضر/غائب/متأخر)، والحفظ بزرار واحد — مفيش حفظ صامت.
   «مش مسجّل» بيتعرض «—» ومش بيتحسب غياب. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  var STATES = [
    { k: 'present', t: 'حاضر' },
    { k: 'absent', t: 'غائب' },
    { k: 'late', t: 'متأخر' }
  ];

  M.screens.att = function (main) {
    var db = M.db;
    var isMgr = M.session && M.session.role === 'manager';
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', 'الحضور'));
    var chip = h('span', 'm-count', '');
    bar.appendChild(chip);
    wrap.appendChild(bar);
    if (M.mode !== 'api') {
      wrap.appendChild(h('div', 'm-empty', 'الحضور محتاج اتصال بالسيرفر — اللوحة دلوقتي في الوضع المحلي.'));
      return wrap;
    }

    var st = { classId: M.state.classId || null, day: '', today: '', editable: true, rows: [], draft: {}, dirty: false, classes: [] };

    var form = h('div', 'm-form');
    var clsSel = M.select([], '');
    var dayIn = document.createElement('input');
    dayIn.type = 'date';
    dayIn.className = 'm-input';
    dayIn.lang = 'ar-EG';
    form.appendChild(M.field('القاعة', clsSel));
    form.appendChild(M.field('اليوم', dayIn));
    wrap.appendChild(form);

    var note = h('div', 'm-empty sm', '');
    note.style.cssText = 'font-size:12px;font-weight:800;color:#8A7F6B;margin:-2px 0 8px';
    wrap.appendChild(note);

    var list = h('div', 'm-list');
    wrap.appendChild(list);

    var foot = h('div', 'm-row');
    foot.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap';
    var counter = h('div', 'm-count', '');
    counter.style.cssText = 'font-size:13px;font-weight:800;color:#3B3226';
    var saveBtn = btn('احفظ حضور اليوم', 'teal', doSave);
    saveBtn.style.cssText = 'min-width:150px;height:40px;font-size:14px;font-weight:900';
    foot.appendChild(counter);
    foot.appendChild(saveBtn);
    wrap.appendChild(foot);

    var msg = h('div', 'm-auth-msg', '');
    wrap.appendChild(msg);

    function fmtToday() { return st.today || ''; }

    function countDraft() {
      var c = { present: 0, absent: 0, late: 0, none: 0 };
      st.rows.forEach(function (r) {
        var v = st.draft[r.id];
        if (v) c[v]++; else c.none++;
      });
      return c;
    }

    function paintCounter() {
      var c = countDraft();
      counter.textContent = 'حاضر ' + ar(c.present) + ' · غائب ' + ar(c.absent) + ' · متأخر ' + ar(c.late) + ' · لسه ' + ar(c.none);
      saveBtn.disabled = !st.editable || !st.dirty;
      saveBtn.style.opacity = saveBtn.disabled ? '.55' : '1';
    }

    function paintRows() {
      list.innerHTML = '';
      if (!st.rows.length) {
        list.appendChild(h('div', 'm-empty', 'مفيش أطفال في القاعة دي لسه.'));
        paintCounter();
        return;
      }
      st.rows.forEach(function (k) {
        var card = h('div', 'm-card');
        card.style.cssText = 'padding:12px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
        var nm = h('div', null, k.name);
        nm.style.cssText = 'font-size:15px;font-weight:900;color:#3B3226;min-width:80px';
        card.appendChild(nm);
        var group = h('div', 'm-row');
        group.style.cssText = 'display:flex;gap:6px';
        STATES.forEach(function (s) {
          var b = btn(s.t, 'ghost sm', function () {
            if (!st.editable) { msg.textContent = 'اليوم ده مقفول — المديرة بس تعدّله'; return; }
            st.draft[k.id] = s.k;
            st.dirty = true;
            paintRows();
          });
          var on = st.draft[k.id] === s.k;
          b.className = 'm-btn ' + (on ? 'teal sm' : 'ghost sm');
          b.style.cssText = 'min-width:64px;height:36px;font-size:13px;font-weight:900';
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          group.appendChild(b);
        });
        card.appendChild(group);
        if (!st.draft[k.id]) {
          var dash = h('span', null, '—');
          dash.style.cssText = 'font-size:13px;font-weight:800;color:#8A7F6B';
          dash.title = 'لسه مش مسجّل';
          card.appendChild(dash);
        }
        list.appendChild(card);
      });
      paintCounter();
    }

    function load() {
      msg.textContent = '';
      list.innerHTML = '';
      var loading = h('div', 'm-empty sm', 'بنجيب الحضور…');
      list.appendChild(loading);
      return Promise.resolve(db.attendance(st.classId, st.day)).then(function (r) {
        st.day = r.day;
        st.today = r.today;
        st.editable = !!r.editable;
        st.rows = r.children || [];
        st.draft = {};
        st.rows.forEach(function (k) { if (k.state) st.draft[k.id] = k.state; });
        st.dirty = false;
        dayIn.value = st.day;
        chip.textContent = r.class_name || '';
        chip.style.display = r.class_name ? '' : 'none';   /* مفيش شيب فاضي في الهيدر */
        note.textContent = st.editable ? 'اختاري حالة كل طفل، وبعدين دوسي «احفظ حضور اليوم».'
          : 'اليوم ده مقفول للتعديل من المعلمة — المديرة بس تقدر تعدّله.';
        paintRows();
      }).catch(function (e) {
        list.innerHTML = '';
        list.appendChild(h('div', 'm-empty', (e && e.message) || 'مش قادر أجيب الحضور'));
      });
    }

    function doSave() {
      if (!st.dirty || !st.editable) return;
      var items = st.rows.filter(function (k) { return st.draft[k.id]; })
        .map(function (k) { return { child_id: k.id, state: st.draft[k.id] }; });
      if (!items.length) { msg.textContent = 'مسجّلتوش حالة لأي طفل لسه'; return; }
      saveBtn.disabled = true;
      db.saveAttendance({ class_id: st.classId, day: st.day, items: items })
        .then(function (r) {
          M.toast('اتحفظ حضور ' + ar(r.saved) + ' طفل');
          st.dirty = false;
          return load();
        })
        .catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أحفظ'; saveBtn.disabled = false; });
    }

    clsSel.onchange = function () { st.classId = clsSel.value; M.state.classId = clsSel.value; load(); };
    dayIn.onchange = function () { st.day = dayIn.value; load(); };

    Promise.resolve(db.classes()).then(function (list2) {
      st.classes = list2 || [];
      clsSel.innerHTML = '';
      st.classes.forEach(function (c) {
        var o = document.createElement('option');
        o.value = c.id; o.textContent = c.name;
        clsSel.appendChild(o);
      });
      if (!st.classId && st.classes.length) st.classId = st.classes[0].id;
      clsSel.value = st.classId;
      if (!st.classId) { list.innerHTML = ''; list.appendChild(h('div', 'm-empty', 'مفيش قاعات لسه.')); return; }
      return load();
    }).catch(function (e) { list.innerHTML = ''; list.appendChild(h('div', 'm-empty', (e && e.message) || 'مش قادر أجيب القاعات')); });

    return wrap;
  };
})();
