/* لوحة الحضانة — الشل: الدخول، التاب بار، الراوتر، أدوات الواجهة
   ------------------------------------------------------------------
   ملف مستقل تمامًا. مفيش أي سطر هنا بيعدّل ملف من ملفات التطبيق.
   الشاشات الأربعة في ملفات لوحدها: manager-rooms / manager-plan /
   manager-exams / manager-settings، وكلها بتسجّل نفسها في Mgr.screens.
*/
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  var ar = M.ar;

  var TABS = [
    { k: 'rooms', t: 'قاعات', e: 'rooms', h: '#/rooms' },
    { k: 'users', t: 'مستخدمين', e: 'users', h: '#/users' },
    { k: 'plan', t: 'الخطة', e: 'plan', h: '#/plan' },
    { k: 'lessons', t: 'الدروس', e: 'lessons', h: '#/lessons' },
    { k: 'hw', t: 'واجبات', e: 'hw', h: '#/hw' },
    { k: 'exams', t: 'امتحانات', e: 'exams', h: '#/exams' },
    { k: 'att', t: 'حضور', e: 'check', h: '#/att' },
    { k: 'sub', t: 'اشتراك', e: 'sub', h: '#/sub' },
    { k: 'settings', t: 'إعدادات', e: 'settings', h: '#/settings' },
    { k: 'pin', t: 'الرمز', e: 'key', h: '#/pin', noNav: true }
  ];
  M.TABS = TABS;
  M.screens = M.screens || {};
  M.state = { tab: 'rooms', classId: null, level: 'kg1', subject: 'ar-letters', sort: { col: 'name', dir: 1 } };

  /* ---------- أدوات DOM ---------- */
  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* v1060: أيقونات SVG — صفر إيموجي في واجهة المنتج.
     نفس أسلوب طقم أيقونات المشروع (games-hub.js): viewBox 24، خط 1.75، currentColor.
     مفيش مكتبة جديدة — دي مسارات مرسومة جوه المشروع. */
  var MICON = {
    rooms: '<path d="M4 20V9.5L12 4l8 5.5V20"/><path d="M9.5 20v-5.6h5V20"/>',
    users: '<circle cx="9" cy="9" r="2.8"/><path d="M4 19c0-3 2.2-5 5-5s5 2 5 5"/><path d="M15.6 6.7a2.6 2.6 0 0 1 0 4.8"/><path d="M17 14.5c2 .5 3.2 2.2 3.2 4.5"/>',
    plan: '<path d="M5 5.5h9a4 4 0 0 1 4 4V19H7.5A2.5 2.5 0 0 1 5 16.5z"/><path d="M8 9.6h7"/><path d="M8 13.2h5"/>',
    lessons: '<path d="M4 6.5c3-1.2 5.5-1.2 8 0 2.5-1.2 5-1.2 8 0V18c-3-1.2-5.5-1.2-8 0-2.5-1.2-5-1.2-8 0z"/><path d="M12 6.6V18"/>',
    hw: '<rect x="5" y="5" width="14" height="15" rx="2.5"/><path d="M9 4.2h6v2.6H9z"/><path d="M8.6 11h6.8"/><path d="M8.6 15h4.4"/>',
    exams: '<path d="M4 20h16"/><rect x="6" y="12" width="3" height="6"/><rect x="11" y="8.5" width="3" height="9.5"/><rect x="16" y="5.5" width="3" height="12.5"/>',
    check: '<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M8.5 12.2l2.6 2.6 4.6-5"/>',
    sub: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10.5h17"/><path d="M7 14.6h3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
    key: '<circle cx="8" cy="12" r="3.2"/><path d="M11.2 12H20"/><path d="M17 12v3"/><path d="M14 12v2.2"/>',
    pencil: '<path d="M4 20l1-4.2L15.6 5.2a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19z"/><path d="M14.4 6.4l3.2 3.2"/>',
    trash: '<path d="M5 7h14"/><path d="M9.5 7V5.2h5V7"/><path d="M7 7l.8 12.2h8.4L17 7"/><path d="M10.4 10.6v5.6M13.6 10.6v5.6"/>',
    warn: '<path d="M12 4.5 21 20H3z"/><path d="M12 10v4.2"/><circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none"/>',
    manager: '<circle cx="12" cy="8.2" r="3.1"/><path d="M5.6 20c0-3.5 2.9-5.8 6.4-5.8s6.4 2.3 6.4 5.8"/>',
    teacher: '<circle cx="12" cy="8.2" r="3.1"/><path d="M5.6 20c0-3.5 2.9-5.8 6.4-5.8s6.4 2.3 6.4 5.8"/><path d="M15.2 9.4l2.6-1.1"/>',
    child: '<circle cx="12" cy="9" r="2.9"/><path d="M6.4 20c0-3.2 2.5-5.2 5.6-5.2s5.6 2 5.6 5.2"/>'
  };
  function micon(name, size) {
    var sz = size || 18;
    return '<svg class="m-ico" viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (MICON[name] || '') + '</svg>';
  }
  M.icon = micon;

  function txt(s) { var t = document.createTextNode(s == null ? '' : String(s)); return t; }
  M.h = h;

  function btn(label, cls, onclick, attrs) {
    var b = h('button', 'm-btn ' + (cls || ''), label);
    b.type = 'button';
    if (onclick) b.onclick = onclick;
    if (attrs) for (var k in attrs) b.setAttribute(k, attrs[k]);
    return b;
  }
  M.btn = btn;

  function iconBtn(label, title, cls, onclick) {
    var b = btn(label, 'm-icon ' + (cls || ''), onclick);
    b.title = title || label;
    b.setAttribute('aria-label', title || label);
    return b;
  }
  M.iconBtn = iconBtn;

  var toastT = null;
  function toast(msg, kind) {
    var t = document.getElementById('m-toast');
    if (!t) { t = h('div', 'm-toast'); t.id = 'm-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'm-toast on' + (kind ? ' ' + kind : '');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.className = 'm-toast'; }, 2600);
  }
  M.toast = function (msg, ms) { try { if (window.Haptic) Haptic.ok(); } catch (e) {} return toast(msg, ms); };

  function confirmBox(msg, onYes, yesLabel) {
    var ov = h('div', 'm-ov');
    var box = h('div', 'm-box');
    box.appendChild(h('div', 'm-box-t', msg));
    var row = h('div', 'm-box-b');
    row.appendChild(btn(yesLabel || 'أيوه، امسحي', 'danger', function () { ov.remove(); onYes(); }));
    row.appendChild(btn('لأ', 'ghost', function () { ov.remove(); }));
    box.appendChild(row);
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }
  M.confirm = confirmBox;

  /* مودال إدخال بنفس ستايل التطبيق — بديل window.prompt (مش نافذة المتصفح) */
  function promptBox(title, value, onOk, okLabel) {
    var ov = h('div', 'm-ov');
    var box = h('div', 'm-box');
    box.appendChild(h('div', 'm-box-t', title));
    var inp = M.input({});
    try { inp.value = value == null ? '' : String(value); } catch (e0) {}
    var wrap = h('div', 'm-form');
    wrap.appendChild(inp);
    box.appendChild(wrap);
    var row = h('div', 'm-box-b');
    function done() {
      var v = String(inp.value || '').trim();
      if (!v) { try { inp.focus(); } catch (e1) {} return; }
      ov.remove();
      onOk(v);
    }
    row.appendChild(btn(okLabel || 'حفظ', 'teal', done));
    row.appendChild(btn('إلغاء', 'ghost', function () { ov.remove(); }));
    box.appendChild(row);
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    try { inp.focus(); inp.select(); } catch (e2) {}
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); done(); } });
  }
  M.prompt = promptBox;

  function errBox(e) {
    var msg = (e && e.message) || 'حصلت مشكلة';
    if (e && e.code === 'forbidden') msg = 'مش مسموح لك بالإجراء ده';
    if (e && e.code === 'no_session') msg = 'الجلسة انتهت — سجّلي الدخول تاني';
    toast(msg, 'bad');
  }
  M.errBox = errBox;

  /* D6: تاريخ بالمصري — ١٩/١٢/٢٠٢٦ بدل mm/dd/yyyy */
  M.dmy = function (v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
    if (!m) return '';
    return m[3] + '/' + m[2] + '/' + m[1];
  };
  /* سطر عربي تحت أي حقل تاريخ — الحقل الأصلي بيفضل لأنه أحسن على الموبايل */
  M.dateHint = function (input, label) {
    var d = document.createElement('div');
    d.className = 'm-date-ar';
    function upd() {
      d.textContent = input.value ? ((label || 'التاريخ') + ': ' + M.dmy(input.value)) : ((label || 'التاريخ') + ': اختاري من التقويم');
    }
    input.addEventListener('change', upd);
    input.addEventListener('input', upd);
    upd();
    return d;
  };

  function field(label, input) {
    var w = h('label', 'm-field');
    w.appendChild(h('span', 'm-label', label));
    w.appendChild(input);
    return w;
  }
  M.field = field;

  function input(attrs) {
    var i = h('input', 'm-input');
    i.type = 'text';
    if (attrs) for (var k in attrs) i.setAttribute(k, attrs[k]);
    return i;
  }
  M.input = input;

  function select(options, value, attrs) {
    var s = h('select', 'm-input');
    options.forEach(function (o) {
      var op = h('option', null, o.name);
      op.value = o.id;
      if (String(o.id) === String(value)) op.selected = true;
      s.appendChild(op);
    });
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    return s;
  }
  M.select = select;

  /* ---------- الهيدر والتاب بار ---------- */
  function chrome() {
    var root = document.getElementById('mgr-root');
    root.innerHTML = '';
    var head = h('header', 'm-head');
    var logo = h('a', 'm-logo');
    logo.href = '#/rooms';
    logo.innerHTML = '<b>عالم حمزة</b><span>لوحة الحضانة</span>';
    head.appendChild(logo);

    var mid = h('div', 'm-head-mid');
    mid.id = 'm-head-mid';
    head.appendChild(mid);

    var left = h('div', 'm-head-left');
    var who = h('div', 'm-who');
    who.id = 'm-who';
    left.appendChild(who);
    left.appendChild(btn(micon('key', 16) + ' الرمز', 'ghost sm', function () { M.go('pin'); }));
    left.appendChild(btn('خروج', 'ghost sm', function () {
      M.db.signOut().then(function () { M.sessionWrite(null); boot(); });
    }));
    head.appendChild(left);
    root.appendChild(head);

    /* قرار أمين ٢٤/١٢: تحذير الوضع المحلي يظهر دايمًا، مش ورا internal=1 */
    if (M.mode !== 'api') {
      var off = h('div', 'm-offline', micon('warn', 16) + ' مفيش اتصال بالسيرفر. اللي بتشوفيه قراءة بس، وأي إضافة أو تعديل مقفول.');
      off.id = 'm-offline';
      root.appendChild(off);
    }

    var nav = h('nav', 'm-nav');
    nav.id = 'm-nav';
    TABS.forEach(function (t) {
      if (t.noNav) return;
      var a = h('a', 'm-tab');
      a.href = t.h;
      a.dataset.tab = t.k;
      a.innerHTML = '<b>' + micon(t.e, 18) + '</b><span>' + t.t + '</span>';
      /* D7: الإعدادات مش للمعلمة — التاب نفسه مايظهرش */
      if (M.session && M.session.role === 'teacher' && (t.k === 'settings' || t.k === 'users' || t.k === 'sub')) { a.style.display = 'none'; return; }
      if (M.session && M.session.role === 'teacher' && t.k === 'plan') a.classList.add('m-tab-off');
      nav.appendChild(a);
    });
    root.appendChild(nav);

    var main = h('main', 'm-main');
    main.id = 'm-main';
    root.appendChild(main);
    paintWho();
  }

  function paintWho() {
    var who = document.getElementById('m-who');
    if (!who) return;
    var s = M.session || {};
    who.innerHTML = '<i>' + micon(s.role === 'manager' ? 'manager' : 'teacher', 18) + '</i><b>' + (s.name || '') + '</b>';
    var mid = document.getElementById('m-head-mid');
    if (mid) {
      var showMode = /[?&]internal=1(&|$)/.test(location.search || '');
      M.db.nursery().then(function (n) {
        mid.innerHTML = '<span class="m-nur">' + n.name + '</span>' +
          (showMode ? '<span class="m-mode' + (M.mode === 'local' ? ' loc' : '') + '">' + M.modeLabel() + '</span>' : '');
      }).catch(function () { mid.innerHTML = ''; });
    }
  }

  /* ---------- الراوتر ---------- */
  function parseTab() {
    var hh = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    for (var i = 0; i < TABS.length; i++) if (TABS[i].k === hh) return hh;
    return 'rooms';
  }

  function render() {
    if (!M.session) { boot(); return; }
    var tab = parseTab();
    if (M.session.role === 'teacher' && (tab === 'plan' || tab === 'settings' || tab === 'users' || tab === 'sub')) {
      toast('ده شغل المديرة');
      location.hash = '#/rooms';
      return;
    }
    M.state.tab = tab;
    var nav = document.getElementById('m-nav');
    if (nav) Array.prototype.forEach.call(nav.querySelectorAll('.m-tab'), function (a) {
      a.classList.toggle('on', a.dataset.tab === tab);
    });
    var main = document.getElementById('m-main');
    if (!main) { chrome(); main = document.getElementById('m-main'); }
    main.innerHTML = '';
    main.className = 'm-main m-' + tab;
    /* حالة الاشتراك: تحميل مرة واحدة + بانر تحذير لما يفضل ٣ أيام أو أقل */
    try {
      if (M.subLoad && !M.subLoaded) {
        M.subLoaded = true;
        M.subLoad().then(function () { try { if (M.subBanner) { main.innerHTML = ''; render(); } } catch (eB) {} });
      }
      if (M.subBanner) M.subBanner(main);
    } catch (eSub) {}
    var sc = M.screens[tab];
    if (!sc) {
      /* N3: على تحميل بارد السكربتات لسه بتحمّل — نستنى بدل ما نرسم شاشة غلط */
      render.__t = (render.__t || 0) + 1;
      if (render.__t <= 8) { setTimeout(function () { render.__t = 0; render(); }, 120); return; }
      main.appendChild(h('div', 'm-card', 'الشاشة دي لسه'));
      return;
    }
    try {
      var view = sc(main);
      if (view) main.appendChild(view);
    } catch (e) {
      main.appendChild(h('div', 'm-card', 'حصل خطأ في الشاشة: ' + ((e && e.message) || e)));
    }
    window.scrollTo(0, 0);
  }
  M.render = render;

  M.go = function (tab, opts) {
    if (opts) for (var k in opts) M.state[k] = opts[k];
    if (location.hash === '#/' + tab) render();
    else location.hash = '#/' + tab;
  };

  /* ---------- شاشة الدخول ---------- */
  function signIn() {
    var root = document.getElementById('mgr-root');
    root.innerHTML = '';
    var wrap = h('div', 'm-auth');
    var card = h('div', 'm-auth-card');
    card.appendChild(h('div', 'm-auth-logo', 'عالم حمزة'));
    card.appendChild(h('div', 'm-auth-sub', 'لوحة الحضانة — للمديرة والمعلمات'));
    /* تحذير الوضع المحلي: تشخيص داخلي — بيظهر بس مع ?internal=1.
       على شاشة الدخول اللي أمين هيوزّعها مفيش أي رسالة بتقول «التطبيق ناقص». */
    if (M.mode !== 'api') {
      var warn = h('div', 'm-auth-warn',
        micon('warn', 16) + ' مفيش اتصال بالسيرفر. اللوحة شغالة قراءة بس، ومفيش أي إضافة أو تعديل، والكود والرمز هنا غير اللي على السيرفر.');
      card.appendChild(warn);
    }

    var role = 'manager';
    var seg = h('div', 'm-seg');
    var bM = btn('مديرة', 'on', function () { role = 'manager'; paint(); });
    var bT = btn('معلمة', '', function () { role = 'teacher'; paint(); });
    seg.appendChild(bM); seg.appendChild(bT);
    /* J4: تاب «أدمن» اتشال — مفيش باك-إند وراه في البيلد الحالي */
    var bA = null;
    card.appendChild(seg);

    var code = input({ placeholder: 'كود الحضانة', autocomplete: 'off', inputmode: 'text' });
    var who = input({ placeholder: 'اسم المعلمة أو رقمها', autocomplete: 'off' });
    var pin = input({ placeholder: 'الرمز', type: 'password', inputmode: 'numeric' });
    var email = input({ placeholder: 'الإيميل', type: 'email', autocomplete: 'username' });
    var pass = input({ placeholder: 'كلمة السر', type: 'password', autocomplete: 'current-password' });

    var fCode = field('كود الحضانة', code);
    var fWho = field('اسم المعلمة', who);
    var fPin = field('الرمز', pin);
    var fEmail = field('الإيميل', email);
    var fPass = field('كلمة السر', pass);
    var rememberWrap = h('label', 'm-check-row');
    var remember = h('input', 'm-check');
    remember.type = 'checkbox';
    rememberWrap.appendChild(remember);
    rememberWrap.appendChild(h('span', null, 'افتكرني على الجهاز (٣٠ يوم)'));
    card.appendChild(fCode);
    card.appendChild(fWho);
    card.appendChild(fPin);
    card.appendChild(fEmail);
    card.appendChild(fPass);
    card.appendChild(rememberWrap);

    function paint() {
      var remote = M.mode === 'supabase';
      var admin = (M.mode === 'api' && role === 'admin');
      bM.classList.toggle('on', role === 'manager');
      bT.classList.toggle('on', role === 'teacher');
      if (bA) bA.classList.toggle('on', admin);
      fEmail.style.display = (remote || admin) ? '' : 'none';
      fPass.style.display = (remote || admin) ? '' : 'none';
      fCode.style.display = (remote || admin) ? 'none' : '';
      fWho.style.display = (!remote && M.mode !== 'api' && role === 'teacher') ? '' : 'none';
      fPin.style.display = (remote || admin) ? 'none' : '';
      rememberWrap.style.display = (M.mode === 'api') ? '' : 'none';
      if (M.mode === 'api') remember.checked = !!remember.checked;
    }
    paint();

    var msg = h('div', 'm-auth-msg');
    card.appendChild(msg);
    var goBtn = btn('دخول', 'teal wide', function () {
      msg.textContent = '';
      goBtn.disabled = true;
      var o = (M.mode === 'supabase' || (M.mode === 'api' && role === 'admin'))
        ? { role: 'admin', email: email.value, password: pass.value, remember: remember.checked }
        : { role: role, code: code.value, pin: pin.value, who: who.value, remember: remember.checked };
      M.db.signIn(o).then(function (s) {
        M.sessionWrite(s);
        boot();
      }).catch(function (e) {
        var m0 = (e && e.message) || 'مش عارف أدخّلك';
        /* تشخيص داخلي — مش في وش المستخدم: «مفيش اتصال بالسيرفر» بتخلي أي خطأ
           يبان كأن التطبيق عطلان. بتظهر بس مع ?internal=1. */
        if (M.mode !== 'api' && /[?&]internal=1(&|$)/.test(location.search || '')) m0 = 'مفيش اتصال بالسيرفر (وضع محلي) — ' + m0;
        msg.textContent = m0;
        goBtn.disabled = false;
      });
    });
    goBtn.classList.add('m-auth-go');
    card.appendChild(goBtn);

    /* بيانات النسخة التجريبية: بس لو ?demo=1 — مش على صفحة عامة */
    var demoOn = false;
    try { demoOn = /[?&]demo=1\b/.test((location.search || '') + '&' + (location.hash || '')); } catch (e) {}
    /* بيانات دخول على شاشة عامة = خطر: بتظهر بس مع ?internal=1 (قرار أمين ٢١/١٢) */
    var internalOn = /[?&]internal=1(&|$)/.test(location.search || '');
    if (internalOn && M.mode === 'local' && M.db.demoHint) {
      var hint = M.db.demoHint();
      if (hint) {
        card.appendChild(h('div', 'm-auth-hint',
          'نسخة تجريبية — كود الحضانة <bdi class="m-ltr">' + hint.code + '</bdi> والرمز <bdi class="m-ltr">' + hint.pin + '</bdi><br>' +
          'معلمة: <b>' + hint.teacher + '</b> برمز <bdi class="m-ltr">' + hint.teacherPin + '</bdi>'));
      }
    }
    wrap.appendChild(card);
    root.appendChild(wrap);
    code.focus();
  }

  /* ---------- الإقلاع ---------- */
  function boot() {
    var want = (location.hash || '').replace(/^#\/?/, '').split('/')[0];   /* N3: الـhash الأول */
    M.sessionRead();
    if (!M.session) {
      /* N2: أول تشغيل بعد مسح الكاش — الجلسة ممكن تتكتب بعد لحظة. نستنى قبل كارت الدخول. */
      boot.__t = (boot.__t || 0) + 1;
      if (boot.__t <= 4) { setTimeout(boot, 250); return; }
      signIn(); return;
    }
    boot.__t = 0;
    chrome();
    if (want && M.state.tab !== want) M.state.tab = want;
    render();
    /* N3: تحميل بارد على #/rooms كان بيرسم البيت — نعيد الرسم بعد ما الحالة تجهز */
    setTimeout(function () {
      try { if (/^#\//.test(location.hash || '')) render(); } catch (e) {}
    }, 250);
  }
  M.boot = boot;

  function start() {
    Promise.resolve(M.init()).then(function () {
      if (M.mode === 'supabase' && M.db._restore) M.db._restore();
      window.addEventListener('hashchange', render);
      boot();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
