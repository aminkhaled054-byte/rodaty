/* لوحة الحضانة — الإعدادات: اسم الحضانة، أسماء القاعات، كود الحضانة،
   ولينك خطة الحضانة. وكمان نسخة احتياطية من بيانات الجهاز. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  M.screens.settings = function (main) {
    var db = M.db;
    var wrap = h('div', 'm-screen m-narrow');

    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', 'الإعدادات'));
    wrap.appendChild(bar);

    /* ---- اسم الحضانة + الكود ---- */
    var c1 = h('section', 'm-card');
    c1.appendChild(h('h2', 'm-h2', 'الحضانة'));
    var name = M.input({ placeholder: 'اسم الحضانة' });
    var code = M.input({ placeholder: 'كود الحضانة', inputmode: 'text' });
    var fName = M.field('اسم الحضانة', name);
    var fCode = M.field('كود الحضانة — بتديه للمعلمات عشان يدخلوا', code);
    c1.appendChild(fName); c1.appendChild(fCode);
    var row1 = h('div', 'm-form');
    row1.appendChild(btn('حفظ', 'teal', function () {
      db.updateNursery({ name: name.value, code: code.value }).then(function (n) {
        M.toast('اتحفظ ');
        M.render();
      }).catch(M.errBox);
    }));
    row1.appendChild(btn('كود جديد', 'ghost', function () {
      code.value = 'HAMZA-' + String(Math.floor(1000 + Math.random() * 9000));
    }));
    c1.appendChild(row1);
    wrap.appendChild(c1);

    /* ---- لوجو الحضانة: بيظهر كعلامة مائية ورا الأطفال في بانر الرئيسية ---- */
    var cl = h('section', 'm-card');
    var clHead = h('div', 'm-card-head');
    clHead.appendChild(h('h2', 'm-h2', 'لوجو الحضانة'));
    cl.appendChild(clHead);
    cl.appendChild(h('p', 'm-sub', 'بيظهر ورا الأطفال في بانر الرئيسية. صورة شفافة — ولو مفيش، بترجع علامة عالم حمزة.'));
    var MAXB = 2 * 1024 * 1024;      /* ٢ ميجا قبل التصغير */

    var cur = h('div', 'm-card');
    cur.style.cssText = 'background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:16px;padding:12px;margin:0 0 12px';
    var curHead = h('div', null, 'اللوجو الحالي');
    curHead.style.cssText = 'font-size:13px;font-weight:900;color:#3B3226;margin-bottom:8px';
    cur.appendChild(curHead);
    var curRow = h('div');
    curRow.style.cssText = 'display:flex;align-items:center;gap:10px';
    var logoPrev = h('img');
    logoPrev.style.cssText = 'width:64px;height:64px;object-fit:contain;background:#fff;border:1.5px solid #EFE6D6;border-radius:14px;padding:6px;display:none';
    curRow.appendChild(logoPrev);
    var meta = h('div');
    meta.style.cssText = 'flex:1 1 auto;min-width:0;text-align:right';
    var metaName = h('div', null, 'مفيش لوجو');
    metaName.style.cssText = 'font-size:15px;font-weight:900;color:#3B3226';
    var metaLine = h('div', null, '');
    metaLine.style.cssText = 'font-size:12px;font-weight:700;color:#8A7F6B;margin-top:3px';
    meta.appendChild(metaName); meta.appendChild(metaLine);
    curRow.appendChild(meta);
    var chip = h('span', null, 'مرفوع');
    chip.style.cssText = 'display:none;background:#E4F7F3;color:#0F7A5E;border:1px solid #BFE9DF;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:900';
    curRow.appendChild(chip);
    cur.appendChild(curRow);
    cl.appendChild(cur);

    /* منطقة السحب */
    var drop = h('div');
    drop.style.cssText = 'border:2px dashed #D9CBB0;border-radius:16px;padding:18px 12px;text-align:center;background:#FFFDF8;cursor:pointer';
    var dropIcon = h('div', null, '');
    dropIcon.style.cssText = 'font-size:24px;margin-bottom:6px';
    var dropT = h('div', null, 'اسحب اللوجو هنا أو اضغط للاختيار');
    dropT.style.cssText = 'font-size:14px;font-weight:900;color:#3B3226';
    var dropS = h('div', null, 'PNG بخلفية شفافة · ٥١٢×٥١٢ على الأقل · أقصى ٢ ميجا');
    dropS.style.cssText = 'font-size:12px;font-weight:700;color:#8A7F6B;margin-top:4px';
    drop.appendChild(dropIcon); drop.appendChild(dropT); drop.appendChild(dropS);
    cl.appendChild(drop);

    var logoIn = h('input');
    logoIn.type = 'file';
    logoIn.accept = 'image/png,image/svg+xml,image/webp,image/jpeg';
    logoIn.style.cssText = 'display:none';
    cl.appendChild(logoIn);
    drop.onclick = function () { logoIn.click(); };
    drop.ondragover = function (e) { e.preventDefault(); drop.style.borderColor = '#0F4D34'; };
    drop.ondragleave = function () { drop.style.borderColor = '#D9CBB0'; };
    drop.ondrop = function (e) {
      e.preventDefault(); drop.style.borderColor = '#D9CBB0';
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handle(f);
    };

    var logoMsg = h('div', 'm-auth-msg');
    var pending = null;
    function showLogo(u, name, sizeTxt) {
      if (u) {
        logoPrev.src = u; logoPrev.style.display = '';
        metaName.textContent = name || 'لوجو الحضانة';
        metaLine.textContent = sizeTxt || '';
        chip.style.display = '';
      } else {
        logoPrev.removeAttribute('src'); logoPrev.style.display = 'none';
        metaName.textContent = 'مفيش لوجو';
        metaLine.textContent = '';
        chip.style.display = 'none';
      }
    }
    function bytesTxt(b) { return b > 1024 * 1024 ? (Math.round(b / 1024 / 10) / 100) + ' ميجا' : Math.round(b / 1024) + 'KB'; }
    function handle(file) {
      logoMsg.textContent = '';
      if (!/^image\//.test(file.type)) { logoMsg.textContent = 'الملف مش صورة'; return; }
      if (file.size > MAXB) { logoMsg.textContent = 'أقصى حجم ٢ ميجا'; return; }
      var rd = new FileReader();
      rd.onload = function () {
        var src = String(rd.result);
        var im = new Image();
        im.onload = function () {
          var w = im.width, hh = im.height, scale = 1, maxSide = 512;
          if (Math.max(w, hh) > maxSide) scale = maxSide / Math.max(w, hh);
          var cv = document.createElement('canvas');
          cv.width = Math.round(w * scale); cv.height = Math.round(hh * scale);
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
          var out = cv.toDataURL('image/png');
          if (out.length * 0.75 > 512 * 1024) {
            var q = 0.9; out = cv.toDataURL('image/jpeg', q);
            while (out.length * 0.75 > 512 * 1024 && q > 0.4) { q -= 0.12; out = cv.toDataURL('image/jpeg', q); }
          }
          pending = out;
          showLogo(out, file.name, 'PNG · ' + im.width + '×' + im.height + ' · ' + bytesTxt(file.size));
          logoMsg.textContent = 'جاهز — اضغطي «حفظ»';
        };
        im.onerror = function () { logoMsg.textContent = 'مش قادر أقرا الصورة'; };
        im.src = src;
      };
      rd.readAsDataURL(file);
    }
    logoIn.onchange = function () {
      var f = logoIn.files && logoIn.files[0];
      if (f) handle(f);
    };

    var lRow = h('div', 'm-form');
    lRow.style.cssText = 'display:flex;gap:8px;margin-top:12px';
    var bReplace = btn('استبدال اللوجو', 'teal', function () { logoIn.click(); });
    var bDel = btn('حذف', 'ghost', function () {
      db.updateNursery({ logo_url: '' }).then(function () { pending = null; showLogo(''); M.toast('اتشال'); })
        .catch(function (e) { logoMsg.textContent = (e && e.message) || 'مش قادر أشيل'; });
    });
    bDel.style.cssText += ';background:#EFE9DE;color:#5F5142;border:1px solid #E2D8C6';
    lRow.appendChild(bReplace); lRow.appendChild(bDel);
    cl.appendChild(lRow);

    var okLine = h('div', null, 'هيظهر فورًا في بانر الرئيسية لكل أطفال الحضانة');
    okLine.style.cssText = 'font-size:12.5px;font-weight:800;color:#0F7A5E;margin-top:10px;text-align:right';
    cl.appendChild(okLine);
    cl.appendChild(logoMsg);

    var bSave = btn('حفظ', 'teal', function () {
      if (!pending) { logoMsg.textContent = 'اختاري صورة الأول'; return; }
      db.updateNursery({ logo_url: pending }).then(function () {
        M.toast('اللوجو اتحفظ '); pending = null; logoMsg.textContent = 'اتحفظ';
      }).catch(function (e) { logoMsg.textContent = (e && e.message) || 'مش قادر أحفظ اللوجو'; });
    });
    bSave.style.cssText += ';width:100%;margin-top:10px';
    cl.appendChild(bSave);
    wrap.appendChild(cl);
    try {
      if (M.db && M.db.nursery) M.db.nursery().then(function (n) { if (n && n.logo_url) showLogo(n.logo_url, n.name || 'لوجو الحضانة', ''); }).catch(function () {});
    } catch (e) {}

    /* ---- وضع الإجازة: فترة + شارة + السماح بالمستوى الأعلى ---- */
    var cv = h('section', 'm-card');
    var cvh = h('div', 'm-card-head');
    cvh.appendChild(h('h2', 'm-h2', 'وضع الإجازة'));
    var vBadge = h('span', 'm-badge vac', 'إجازة');
    vBadge.style.cssText = 'display:none;background:#FFF1C9;color:#8A6D1B;border:1px solid #E8CF8A;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:800';
    cvh.appendChild(vBadge);
    cv.appendChild(cvh);
    cv.appendChild(h('p', 'm-sub', 'حددي الفترة لو الحضانة في إجازة. الشارة بتظهر للمعلمات والأهل، والواجب اليومي ما بيتطلبش خلالها.'));
    var vFrom = M.input({ placeholder: 'من تاريخ' }); vFrom.type = 'date'; vFrom.lang = 'ar-EG'; vFrom.dir = 'rtl';
    var vTo = M.input({ placeholder: 'إلى تاريخ' }); vTo.type = 'date'; vTo.lang = 'ar-EG'; vTo.dir = 'rtl';
    cv.appendChild(M.field('من تاريخ', vFrom));
    cv.appendChild(M.field('إلى تاريخ', vTo));
    var vAllow = h('label', 'm-check-row');
    var vCb = h('input', 'm-check'); vCb.type = 'checkbox';
    vAllow.appendChild(vCb);
    vAllow.appendChild(h('span', null, 'اسمح بالمستوى الأعلى في الإجازة'));
    cv.appendChild(vAllow);
    var vMsg = h('div', 'm-auth-msg');
    var vRow = h('div', 'm-form');
    vRow.appendChild(btn('احفظ الإجازة', 'teal', function () {
      vMsg.textContent = '';
      db.updateNursery({ vacation_from: vFrom.value || null, vacation_to: vTo.value || null, allow_higher_level: !!vCb.checked })
        .then(function (n) {
          M.toast('اتحفظت الإجازة');
          vBadge.style.display = (n && n.on_vacation) ? '' : 'none';
        })
        .catch(function (e) { vMsg.textContent = (e && e.message) || 'مش قادر أحفظ'; });
    }));
    vRow.appendChild(btn('شيل الإجازة', 'ghost', function () {
      vFrom.value = ''; vTo.value = ''; vCb.checked = false;
      db.updateNursery({ vacation_from: null, vacation_to: null, allow_higher_level: false })
        .then(function () { M.toast('اتشالت الإجازة'); vBadge.style.display = 'none'; })
        .catch(function (e) { vMsg.textContent = (e && e.message) || 'مش قادر أشيل'; });
    }));
    cv.appendChild(vRow);
    cv.appendChild(vMsg);
    wrap.appendChild(cv);

    /* ---- أسماء القاعات ---- */
    var c2 = h('section', 'm-card');
    var c2h = h('div', 'm-card-head');
    c2h.appendChild(h('h2', 'm-h2', 'أسماء القاعات'));
    c2h.appendChild(btn('إدارة القاعات', 'ghost sm', function () { M.go('rooms'); }));
    c2.appendChild(c2h);
    var clsList = h('div', 'm-rows');
    c2.appendChild(clsList);
    var c2f = h('div', 'm-form');
    var newName = M.input({ placeholder: 'اسم قاعة جديدة' });
    c2f.appendChild(newName);
    c2f.appendChild(btn('+ ضيفي قاعة', 'teal sm', function () {
      db.createClass({ name: newName.value, level: 'pre' }).then(function () {
        newName.value = ''; M.toast('اتضافت'); fill();
      }).catch(M.errBox);
    }));
    c2.appendChild(c2f);
    wrap.appendChild(c2);

    /* ---- الخطة ---- */
    var c3 = h('section', 'm-card');
    c3.appendChild(h('h2', 'm-h2', 'خطة الحضانة'));
    c3.appendChild(h('p', 'm-sub', 'الخطة هي اللي الواجب والاختبارات بيقروا منها — أي درس مش في الخطة مش بيتدرّس.'));
    var c3f = h('div', 'm-form');
    c3f.appendChild(btn('افتحي خطة الحضانة', 'teal', function () { M.go('plan'); }));
    c3.appendChild(c3f);
    wrap.appendChild(c3);

    /* ---- البيانات ---- */
    var c4 = h('section', 'm-card');
    c4.appendChild(h('h2', 'm-h2', 'البيانات'));
    c4.appendChild(h('div', 'm-kv',
      '<div><span>التخزين</span><b>' + M.modeLabel() + '</b></div>' +
      (M.mode === 'local' ? '<div><span>المكان</span><b>المتصفح ده بس — مسح بيانات الموقع بيمسحها</b></div>' +
        '<div><span>النسخة الاحتياطية</span><b>نزّلي نسخة كل يوم، والملف ده هو اللي بترجعي منه لو الجهاز اتغير</b></div>' : '')));
    var row4 = h('div', 'm-form');
    if (M.mode === 'local') {
      row4.appendChild(btn('نزّلي نسخة', 'ghost', function () {
        db.exportAll().then(function (d) {
          var blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'manager-backup-' + M.today() + '.json';
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        });
      }));
      /* الاستيراد: <label> فيه input مخفي — الضغط عليه بيفتح منتقي الملفات
         من المتصفح نفسه، من غير أي كود زيادة. */
      var pick = h('label', 'm-btn ghost');
      pick.setAttribute('role', 'button');
      pick.setAttribute('tabindex', '0');
      var fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = '.json,application/json';
      fileIn.className = 'm-file-hidden';
      fileIn.setAttribute('aria-label', 'استيرادي نسخة من ملف');
      pick.appendChild(fileIn);
      pick.appendChild(h('span', null, 'استيرادي نسخة'));
      row4.appendChild(pick);

      fileIn.onchange = function () {
        var f = fileIn.files && fileIn.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          var data = null;
          try { data = JSON.parse(String(fr.result)); } catch (e) {}
          if (!data || data.v !== 1) { M.toast('الملف ده مش نسخة من اللوحة'); return; }
          var nm = (data.nursery && data.nursery.name) ? data.nursery.name : '';
          var cnt = (data.children || []).length;
          M.confirm('هستبدل بيانات الجهاز ببيانات الملف' + (nm ? ' («' + nm + '»)' : '') +
            (cnt ? ' — ' + ar(cnt) + ' طفل' : '') + '. البيانات الحالية هتتمسح. متأكدة؟', function () {
            db.importAll(data).then(function () {
              M.state.classId = null; M.state.examClass = null;
              M.toast('اتقرأ الملف ');
              setTimeout(function () { location.reload(); }, 500);
            }).catch(M.errBox);
          });
        };
        fr.readAsText(f);
      };

      row4.appendChild(btn('ابدأي من جديد', 'danger', function () {
        M.confirm('هيرجع كل حاجة لبيانات البداية (قاعات وأطفال ودرجات). متأكدة؟', function () {
          db.reset().then(function () {
            M.state.classId = null; M.state.examClass = null;
            M.toast('رجعنا للبداية');
            setTimeout(function () { location.reload(); }, 500);
          });
        });
      }));
    }
    c4.appendChild(row4);
    wrap.appendChild(c4);

    function fill() {
      db.nursery().then(function (n) {
        try {
          if (n) {
            vFrom.value = n.vacation_from ? String(n.vacation_from).slice(0, 10) : '';
            vTo.value = n.vacation_to ? String(n.vacation_to).slice(0, 10) : '';
            vCb.checked = !!n.allow_higher_level;
            vBadge.style.display = n.on_vacation ? '' : 'none';
          }
        } catch (e) {}
        if (!n) return;
        name.value = n.name; code.value = n.code;
      }).catch(M.errBox);
      db.classes().then(function (cs) {
        clsList.innerHTML = '';
        if (!cs.length) clsList.appendChild(h('div', 'm-empty sm', 'مفيش قاعات'));
        cs.forEach(function (c) {
          var r = h('div', 'm-row');
          r.appendChild(h('div', 'm-row-main',
            '<b>قاعة ' + c.name + '</b><span>' + M.levelName(c.level) + ' · ' + ar(c.children_count) + ' طفل</span>'));
          r.appendChild(btn(M.icon('pencil', 18), 'm-icon', function () {
            M.prompt('اسم القاعة', c.name, function (n) {
              db.renameClass(c.id, n).then(function () { fill(); }).catch(M.errBox);
            });
          }, { title: 'تعديل', 'aria-label': 'تعديل' }));
          r.appendChild(btn(M.icon('trash', 18), 'm-icon danger', function () {
            M.confirm('أحذف قاعة «' + c.name + '» وكل أطفالها؟', function () {
              db.deleteClass(c.id).then(fill).catch(M.errBox);
            });
          }, { title: 'حذف', 'aria-label': 'حذف' }));
          clsList.appendChild(r);
        });
      }).catch(M.errBox);
    }
    fill();
    return wrap;
  };
})();
