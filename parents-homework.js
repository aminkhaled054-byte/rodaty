/* لوحة الأهل: «واجب النهاردة» و«آخر نتيجة» من السيرفر بكود الطفل.
   بتتضاف فوق لوحة الأهل الموجودة، وبتحترم بوابة الأهل (مفيش حاجة بتظهر قبل القفل يتفتح). */
(function () {
  if (!window.App || !App.Screens || !App.Screens.parents) return;
  var el = App.el;
  function ar(n) { return window.App.arNum ? App.arNum(n) : String(n); }
  var SUBJ = { ar: 'عربي', ma: 'حساب', en: 'إنجليزي', re: 'دين' };
  var inner = App.Screens.parents;
  var lastRefresh = 0;

  function rowsBox(list, res, hwItems) {
    var hasText = !!(hwItems && hwItems.length);
    var card = el('div', 'par-hw');
    card.style.cssText = 'background:#FFFDF8;border:1.5px solid #E4D8C3;border-radius:16px;padding:10px 12px;margin:0 0 12px';
    card.appendChild(el('div', 'par-hw-t', 'واجب النهاردة')).style.cssText = 'font-weight:800;color:#3B3226;margin-bottom:6px';
    /* واجب الحضانة المكتوب الأول — ده اللي الأم محتاجة تشوفه */
    if (hasText) {
      hwItems.forEach(function (it) {
        var r = el('div', 'par-hw-text-row', (SUBJ[it.subject] || it.subject) + ': ' + it.body);
        r.style.cssText = 'font-size:14px;font-weight:800;color:#3B3226;line-height:1.5;margin:2px 0';
        card.appendChild(r);
      });
    }
    if (!list.length) {
      var none = el('div', null, hasText ? 'مفيش دروس متعيّنة النهاردة' : 'مفيش واجب النهاردة');
      none.style.cssText = 'font-size:13px;color:#8A7F6B;font-weight:700;margin-top:' + (hasText ? '6px' : '0');
      card.appendChild(none);
    }
    /* خريطة هدف كل درس من المنهج — عشان ولي الأمر يشوف «هيتعلم إيه» */
    function goalOf(title) {
      try {
        if (typeof CURRICULUM === 'undefined') return null;
        var found = null;
        CURRICULUM.forEach(function (lv) {
          (lv.subjects || []).forEach(function (su) {
            (su.books || []).forEach(function (bk) {
              (bk.lessons || []).forEach(function (ls) {
                if (!found && ls && ls.title === title && ls.goal) found = ls.goal;
              });
            });
          });
        });
        return found;
      } catch (e) { return null; }
    }
    list.forEach(function (a) {
      var row = el('div', 'par-hw-row');
      row.style.cssText = 'display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px dashed #EFE6D6;font-size:14px';
      var cell = el('span', null, a.title || 'درس');
      var g = goalOf(a.title);
      if (g) {
        var sub = el('span', null, 'هيتعلم إيه: ' + g);
        sub.style.cssText = 'display:block;font-size:12px;font-weight:700;color:#8A7F6B;margin-top:2px;line-height:1.4';
        cell.appendChild(sub);
      }
      row.appendChild(cell);
      var state = a.done
        ? ('خلّص' + (a.score != null && a.total != null ? ' · ' + ar(a.score) + ' من ' + ar(a.total) : ''))
        : 'لسه';
      var st = el('b', null, state);
      st.style.cssText = 'color:' + (a.done ? '#0F766E' : '#8A7F6B') + ';font-weight:800';
      row.appendChild(st);
      card.appendChild(row);
    });
    var last = (res || []).slice(-1)[0];
    if (last) {
      var r2 = el('div', 'par-res');
      r2.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1.5px solid #EFE6D6;font-size:14px;font-weight:700;color:#3B3226';
      r2.textContent = 'آخر نتيجة: ' + (SUBJ[last.subject] || last.subject || 'اختبار') + ' — ' + ar(last.score) + ' من ' + ar(last.total);
      card.appendChild(r2);
    }
    return card;
  }

  App.Screens.parents = function () {
    /* البوابة أول حاجة: مقفولة = مفيش أي حاجة من لوحة الأهل على الشاشة
       (كانت الشاشات اللي فوق البوابة بتحط محتواها برضه، فالطفل كان بيغيّر المستوى من غير ما يحل) */
    if (window.ParentGate && ParentGate.isUnlocked && !ParentGate.isUnlocked() && ParentGate.ask) {
      var gate = el('section', 'screen');
      gate.appendChild(ParentGate.ask(function () { try { App.go('#/parents'); } catch (e) {} }));
      return gate;
    }
    var s = inner.apply(App.Screens, arguments);
    try {
      if (window.ParentGate && !ParentGate.isUnlocked()) return s;
      /* D10: مفيش كود محفوظ؟ مدخل كود + زرار — الواجب على بُعد ضغطتين */
      if (!window.KidHW || !KidHW.cfg || !KidHW.cfg()) {
        var ec = el('div', 'list-card');
        var eTitle = el('div', 'r-title', 'واجب الحضانة');
        eTitle.style.cssText = 'font-weight:800;color:#3B3226;margin-bottom:6px';
        ec.appendChild(eTitle);
        var ein = el('input');
        ein.type = 'text';
        ein.placeholder = 'كود الطفل';
        ein.setAttribute('dir', 'ltr');
        ein.style.cssText = 'width:100%;box-sizing:border-box;font-size:16px;padding:12px;border:1.5px solid #E6DAC6;border-radius:14px;text-align:center;letter-spacing:2px';
        var eb = el('button', 'btn teal wide', 'اعرض واجب النهاردة');
        eb.type = 'button';
        var emsg = el('div', null, '');
        emsg.style.cssText = 'font-size:13px;color:#8A7F6B;font-weight:700;margin-top:6px';
        eb.onclick = function () {
          var code = String(ein.value || '').trim().toUpperCase();
          if (!code) { emsg.textContent = 'اكتب كود الطفل اللي وصلك من الحضانة'; return; }
          try { KidHW.save({ kid: code }); } catch (e) {}
          try { KidHW.refresh(true); } catch (e) {}
          try { App.render(); } catch (e) {}
        };
        ec.appendChild(ein); ec.appendChild(eb); ec.appendChild(emsg);
        s.appendChild(ec);
        return s;
      }
      var hwNow = null;
      try { hwNow = (KidHW.hw && KidHW.hw()) || null; } catch (e) {}
      var box = rowsBox(KidHW.cached(), KidHW.cachedResults(), hwNow && hwNow.items);
      /* (٢)(٣) الأهل لازم يعرفوا: كود غلط ≠ مفيش واجب · وواجب محفوظ مش محدّث ≠ واجب النهاردة */
      var st = (KidHW.stale && KidHW.stale()) || null;
      if (st) {
        var bad = st.reason === 'bad_code';
        var warn = el('div', bad ? 'par-hw-bad' : 'warn-card par-hw-stale',
          bad ? 'كود الطفل مش موجود — اتأكد من الكود اللي وصلك، أو كلّم المعلمة.'
              : 'مش قادر أجيب آخر تحديث — جرّب تاني');
        warn.style.cssText = 'font-size:13px;font-weight:800;text-align:right;border-radius:14px;padding:9px 12px;margin:0 0 10px' +
          (bad ? ';color:#B3261E;background:#FEF3F2;border:1.5px solid #E8B4AE' : ';color:#8A5A00;background:#FFF7E6;border:1.5px solid #E8C15A');
        var rt = el('button', 'par-hw-retry', 'جرّب تاني');
        rt.type = 'button';
        rt.style.cssText = 'display:block;width:100%;margin-top:7px;font-family:inherit;font-size:13px;font-weight:800;background:#FFFDF8;color:#0F766E;border:1.5px solid #14B8A6;border-radius:12px;padding:7px 10px';
        rt.onclick = function () {
          try { (KidHW.retry ? KidHW.retry() : KidHW.refresh()).then(function () { App.go('#/parents'); }).catch(function () { App.go('#/parents'); }); } catch (e) {}
        };
        warn.appendChild(rt);
        s.insertBefore(warn, s.firstChild);
      }
      s.insertBefore(box, s.firstChild);
      /* تحديث هادي في الخلفية — مرة كل دقيقة بالكتير.
         (من غير المهلة دي، إعادة الرسم بعد التحديث بتعمل تحديث تاني → حلقة لا نهائية
          والشاشة تفضل شفافة لأن أنيميشن الدخول بيبدأ من الصفر كل مرة.) */
      var now = Date.now();
      if (!lastRefresh || now - lastRefresh > 60000) {
        lastRefresh = now;
        KidHW.refresh().then(function () { return KidHW.results(); }).catch(function () {}).then(function () {
          try { App.go(location.hash || '#/parents'); } catch (e) {}
        });
      }
    } catch (e) {}
    return s;
  };
})();

/* v978: صندوق «واجب النهاردة» فوق لوحة الأهل — كان على بُعد ٤٧١١px (٥ شاشات تحت) */
(function () {
  function hoist() {
    try {
      var box = document.querySelector('.hw-box');
      var scr = document.querySelector('.screen');
      if (!box || !scr) return;
      if (scr.children[1] && scr.children[1] === box) return;
      scr.insertBefore(box, scr.children[1] || null);
    } catch (e) {}
  }
  function hook() {
    var app = document.getElementById('app');
    if (!app || !window.MutationObserver) return;
    new MutationObserver(function () { hoist(); }).observe(app, { childList: true, subtree: true });
    hoist();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
