/* أكثر من طفل على نفس الجهاز: قايمة أطفال، إضافة بكود، تبديل، وخروج بيمسح الجلسة بس.
   الجلسة = الكود الحالي على الجهاز. تقدّم الطفل على السيرفر ما يتلمسش. */
(function () {
  if (!window.KidHW || !window.App) return;
  var KIDS = 'rodaty.srv.kids', CUR = 'rodaty.srv.cur';
  function list() { try { var a = JSON.parse(localStorage.getItem(KIDS) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveList(a) { try { localStorage.setItem(KIDS, JSON.stringify(a || [])); } catch (e) {} }
  function curCode() { try { return String(localStorage.getItem(CUR) || '').toUpperCase(); } catch (e) { return ''; } }
  function setCur(code) { try { localStorage.setItem(CUR, String(code || '').toUpperCase()); } catch (e) {} }
  function api(path, body) {
    return fetch((KidHW.base || '') + path, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {})
    }).then(function (r) { return r.json().then(function (j) { return { status: r.status, json: j }; }); });
  }
  function remember(child, code) {
    var a = list().filter(function (k) { return k.code !== code; });
    /* نفس تطبيع kid-entry: الصف ممكن يجي 'KG1' أو من اسم الفصل «كيجي ١» */
    var _lv = (function (v) {
      var t = String(v || '').toLowerCase().trim();
      if (/kg2|كيجي\s*٢|كيجي\s*2/.test(t)) return 'kg2';
      if (/kg1|كيجي\s*١|كيجي\s*1/.test(t)) return 'kg1';
      if (/pre|تمهيدي/.test(t)) return 'pre';
      return '';
    })(child.level) || (function (v) {
      var t = String(v || '').toLowerCase().trim();
      if (/kg2|كيجي\s*٢|كيجي\s*2/.test(t)) return 'kg2';
      if (/kg1|كيجي\s*١|كيجي\s*1/.test(t)) return 'kg1';
      return '';
    })(child.class_name) || 'pre';
    a.unshift({ code: code, name: child.name || 'طفل', level: _lv, cls: child.class_name || '' });
    saveList(a);
  }
  function applyLevel(lv) {
    if (!lv || !window.App || !App.state) return;
    App.state.grade = lv; App.state.curLevel = lv;
    try { App.save(); } catch (e) {}
  }
  function use(code) {
    var k = list().filter(function (x) { return x.code === code; })[0];
    if (!k) return;
    try { if (window.KidSyncStart) KidSyncStart(); } catch (e) {}
    setCur(code);
    try { KidHW.save({ kid: code }); } catch (e) {}
    applyLevel(k.level);
    /* نجوم الطفل الجديد من مفتاحه هو — مش نجوم الطفل اللي قبله */
    try {
      var sk = 'rodaty_stars_' + String(code || '').toUpperCase();
      App.state.stars = +(localStorage.getItem(sk) || 0) || 0;
      App.save();
      if (window.starsSync) starsSync();
    } catch (eSt) {}
    /* الطفل اللي اتختار هو الطفل — بروفايل الطفل بيتكتب مرة واحدة ومبيتسألش تاني */
    try {
      if (k.name && window.KidProfile && KidProfile.has && !KidProfile.has()) KidProfile.set('hamza', k.name, null);
      if (k.name) { try { localStorage.setItem('hamza.student.name', k.name); localStorage.setItem('hamza.student.asked', '1'); } catch (e2) {} }
    } catch (e) {}
    if (window.App.toast) App.toast('أهلاً ' + k.name);
    try { App.go('#/home'); } catch (e) {}
    try { App.render(); } catch (e) {}
    try { KidHW.refresh().then(function () { App.render(); }).catch(function () {}); } catch (e) {}
  }
  function logout() {
    try { if (window.KidSyncStop) KidSyncStop(); } catch (e) {}
    setCur('');
    try { KidHW.clearChild(); } catch (e) {}
    try { localStorage.removeItem('rodaty.srv.cfg'); localStorage.removeItem('rodaty.srv.guest'); } catch (e) {}
    try { App.state.grade = null; App.state.curLevel = 'kg2'; App.save(); } catch (e) {}
    try { App.go('#/home'); } catch (e) {}
    setTimeout(function () { location.reload(); }, 220);
  }
  function remove(code) {
    saveList(list().filter(function (k) { return k.code !== code; }));
    if (code === curCode()) logout(); else if (window.App.render) App.render();
  }
  function add(code) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return Promise.reject('empty');
    return api('/api/child/login', { code: code }).then(function (r) {
      if (r.status !== 200 || !r.json || !r.json.child) throw new Error('bad_code');
      remember(r.json.child, code);
      use(code);
      return r.json.child;
    });
  }

  /* ---------- شيت القايمة ---------- */
  var CSS = '.ks-wrap{position:fixed;inset:0;background:rgba(20,30,28,.45);z-index:9000;display:flex;align-items:flex-end}' +
    '.ks-logout{width:100%;margin-top:10px;min-height:52px;border-radius:16px;border:1.5px solid #E4D8C3;background:#F4F1EA;color:#6B5B3E;font-family:inherit;font-size:17px;font-weight:900}' + '.ks-hint{margin-top:8px;text-align:center;font-size:12.5px;font-weight:800;color:#8A7F6B}' + '.ks-card{width:100%;background:#FFFDF8;border-radius:22px 22px 0 0;padding:14px 14px 20px;font-family:inherit;max-height:86vh;overflow:auto}' +
    '.ks-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}' +
    '.ks-t{font-size:18px;font-weight:900;color:#3B3226}' +
    '.ks-x{background:none;border:0;font-size:20px;color:#8A7F6B;padding:4px 8px}' +
    '.ks-row{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #EFE6D6;border-radius:16px;padding:10px 12px;margin-bottom:8px;width:100%;text-align:right;font-family:inherit}' +
    '.ks-row.on{border-color:#0F4D34;background:#F0FDF4}' +
    '.ks-av{width:38px;height:38px;border-radius:12px;background:#0F4D34;color:#FFE9A8;display:grid;place-items:center;font-weight:900;font-size:16px;flex:0 0 38px}' +
    '.ks-nm{font-size:15px;font-weight:900;color:#3B3226}' +
    '.ks-sub{font-size:12px;font-weight:800;color:#8A7F6B}' +
    '.ks-plus{background:#0F4D34;color:#fff;border:0;border-radius:14px;padding:11px;width:100%;font-family:inherit;font-size:15px;font-weight:900;margin-top:4px}' +
    '.ks-inp{width:100%;box-sizing:border-box;font-family:inherit;font-size:16px;font-weight:800;text-align:center;background:#fff;border:1.5px solid #E4D8C3;border-radius:14px;padding:11px;margin:8px 0;direction:ltr}' +
    '.ks-err{color:#B3261E;font-size:12.5px;font-weight:800;min-height:16px;text-align:right}';
  function styleOnce() { if (document.getElementById('ks-css')) return; var st = document.createElement('style'); st.id = 'ks-css'; st.textContent = CSS; document.head.appendChild(st); }
  function sheet(mode) {
    styleOnce();
    var wrap = document.createElement('div'); wrap.className = 'ks-wrap';
    var card = document.createElement('div'); card.className = 'ks-card';
    var h = document.createElement('div'); h.className = 'ks-h';
    var t = document.createElement('div'); t.className = 'ks-t'; t.textContent = mode === 'add' ? 'ضيف طفل بكود' : 'أطفالك على الجهاز';
    var x = document.createElement('button'); x.className = 'ks-x'; x.type = 'button'; x.textContent = '✕';
    x.onclick = function () { wrap.remove(); };
    h.appendChild(t); h.appendChild(x); card.appendChild(h);
    var err = document.createElement('div'); err.className = 'ks-err';
    if (mode === 'add') {
      var inp = document.createElement('input'); inp.className = 'ks-inp'; inp.placeholder = 'CH-XXXXXX'; inp.setAttribute('autocapitalize', 'characters');
      card.appendChild(inp); card.appendChild(err);
      var go = document.createElement('button'); go.className = 'ks-plus'; go.type = 'button'; go.textContent = 'أضف الطفل';
      go.onclick = function () {
        go.disabled = true; err.textContent = '';
        add(inp.value).then(function () { wrap.remove(); }).catch(function () { go.disabled = false; err.textContent = 'الكود مش موجود — اتأكد منه أو كلّم المعلمة'; });
      };
      card.appendChild(go);
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 120);
    } else {
      var kids = list(), cc = curCode();
      /* الطفل اللي بيلعب دلوقتي مش بالضرورة اتضاف بكود — فممنوع الشيت يقول «مفيش أطفال» وهو شغّال */
      var kid = null;
      try { kid = (window.KidProfile && KidProfile.get) ? KidProfile.get() : null; } catch (eK) {}
      var kidName = kid && (kid.name || kid.charName);
      if (!kids.length && kidName) {
        var meRow = document.createElement('div'); meRow.className = 'ks-row on';
        var av = document.createElement('span'); av.className = 'ks-av'; av.textContent = (kidName || '؟').slice(0, 1);
        var nm = document.createElement('span'); nm.className = 'ks-nm'; nm.textContent = kidName;
        meRow.appendChild(av); meRow.appendChild(nm);
        card.appendChild(meRow);
      }
      if (!kids.length && !kidName) { var e0 = document.createElement('div'); e0.className = 'ks-sub'; e0.style.cssText = 'text-align:right;margin:6px 0 10px'; e0.textContent = 'مفيش أطفال مسجلين على الجهاز لسه.'; card.appendChild(e0); }
      kids.forEach(function (k) {
        var row = document.createElement('button'); row.className = 'ks-row' + (k.code === cc ? ' on' : ''); row.type = 'button';
        var av = document.createElement('div'); av.className = 'ks-av'; av.textContent = (k.name || '?').trim().charAt(0);
        var tx = document.createElement('div');
        var nm = document.createElement('div'); nm.className = 'ks-nm'; nm.textContent = k.name || 'طفل';
        var sub = document.createElement('div'); sub.className = 'ks-sub';
        var byId = { pre: 'تمهيدي', kg1: 'كيجي ١', kg2: 'كيجي ٢' };
        sub.textContent = (byId[k.level] || k.level || '') + (k.cls ? ' · ' + k.cls : '');
        tx.appendChild(nm); tx.appendChild(sub);
        row.appendChild(av); row.appendChild(tx);
        row.onclick = function () { if (row.dataset.swiped === '1') { row.dataset.swiped = '0'; return; } wrap.remove(); use(k.code); };
        /* سحب لليسار = شيل من الجهاز (بتأكيد) */
        (function (r, kk) {
          var x0 = null;
          r.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
          r.addEventListener('touchmove', function (e) {
            if (x0 == null) return;
            var dx = e.touches[0].clientX - x0;
            if (dx < -36) { r.dataset.swiped = '1'; r.style.transform = 'translateX(-8px)'; }
          }, { passive: true });
          r.addEventListener('touchend', function () {
            if (r.dataset.swiped === '1') {
              r.style.transform = '';
              if (window.confirm && confirm('تشيل «' + (kk.name || 'الطفل') + '» من الجهاز؟ التقدّم على السيرفر مش هيتأثر.')) {
                remove(kk.code); wrap.remove(); sheet('list');
              }
            }
            x0 = null;
          });
        })(row, k);
        card.appendChild(row);
      });
      var plus = document.createElement('button'); plus.className = 'ks-plus'; plus.type = 'button'; plus.textContent = '+ ضيف طفل بكود';
      plus.onclick = function () { wrap.remove(); sheet('add'); };
      card.appendChild(plus);
      /* زرار خروج واضح — قبل كده كان مستخبي ورا السحب */
      var out = document.createElement('button');
      out.className = 'ks-logout'; out.type = 'button'; out.textContent = 'خروج من حساب الطفل';
      out.onclick = function () {
        try { if (window.confirm && !confirm('تخرج من حساب الطفل؟')) return; } catch (e) {}
        wrap.remove(); logout();
      };
      card.appendChild(out);
      var hint = document.createElement('div'); hint.className = 'ks-hint';
      hint.textContent = 'اسحب أي طفل لليسار عشان تشيله من الجهاز';
      card.appendChild(hint);
    }
    wrap.appendChild(card);
    wrap.onclick = function (e) { if (e.target === wrap) wrap.remove(); };
    document.body.appendChild(wrap);
  }

  window.KidSwitch = {
    list: list, current: curCode, use: use, add: add, remove: remove, logout: logout, sheet: sheet,
    open: function () { sheet('list'); }
  };

  /* فتح القايمة من صورة الطفل في كارت الرئيسية */
  document.addEventListener('click', function (e) {
    var av = e.target && e.target.closest ? e.target.closest('.b2-av') : null;
    if (!av) return;
    e.preventDefault(); e.stopPropagation();
    sheet('list');
  }, true);
})();
