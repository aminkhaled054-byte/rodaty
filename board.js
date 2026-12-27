/* عالم حمزة — لوحة الترتيب اللي الطفل يشوفها: بالنجوم والدروس، بلطف.
   التلاتة الأوائل بأرقام، والباقي «معانا في الرحلة» من غير رقم، وكل واحد بيشوف إيه اللي يطلّعه فوق.
   الأهل بيختاروا مين يظهر على اللوحة من شاشة الأطفال. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, ar = App.arNum;

  function rows() {
    var list = (App.fullProfiles ? App.fullProfiles() : App.profiles()) || [];
    var out = list.slice();          /* كل الأطفال المسجلين — الترتيب بتاع التطبيق */
    /* الطفل اللي بيلعب لازم يلاقي نفسه على اللوحة. كان بيحصل إن اللستة فاضية
       (مفيش بروفايلات) فالشاشة تقول «لسه مفيش أطفال» وهو لاعب دروس. */
    try {
      var st = (window.App && App.state) || null;
      var curId = (App.currentProfileId ? App.currentProfileId() : null);
      var hasMe = out.some(function (p) { return p && curId && p.id === curId; });
      /* اسم الطفل ممكن يكون في KidProfile مش في App.state (دخول الضيف) */
      var kid = null;
      try { kid = (window.KidProfile && KidProfile.get) ? KidProfile.get() : null; } catch (eK) {}
      /* اسم الطفل في KidProfile ممكن يكون في charName (شخصية جاهزة) مش name */
      var nm = (st && st.name) || (kid && (kid.name || kid.charName)) || '';
      if (!hasMe && nm) {
        out.push({ id: curId || 'me', name: nm, stars: (st && st.stars) || 0,
          learned: (st && st.learned) || {}, color: (st && st.color) || (kid && kid.color),
          avatar: (st && st.avatar) || (kid && kid.avatar),
          level: st && st.level, curLevel: st && st.curLevel, grade: (st && st.grade) || null });
      }
    } catch (eRows) {}
    out.sort(function (a, b) {
      var sa = a.stars || 0, sb = b.stars || 0;
      if (sb !== sa) return sb - sa;
      return lessonsDone(b) - lessonsDone(a);
    });
    return out;
  }
  function lessonsDone(p) {
    var n = 0, L = (p && p.learned) || {};
    Object.keys(L).forEach(function (k) { if (k.indexOf('dars_') === 0) n++; });
    return n;
  }

  /* التنظيف: قيمة المفتاح اللي اتشال متبقاش مخزّنة لحد */
  try {
    if (!localStorage.getItem('rodaty_board_toggle_removed')) {
      if (App.clearBoardFlags) App.clearBoardFlags();
      localStorage.setItem('rodaty_board_toggle_removed', '1');
    }
  } catch (e) {}

  /* صورة الطفل: كرتونته لو دي شخصيته على الجهاز ده، وإلا الأفاتار العادي */
  function avatarHTML(p, cls) {
    var kid = null;
    try { kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null; } catch (e) {}
    var curId = (App.currentProfileId ? App.currentProfileId() : null);
    if (kid && kid.who === 'custom' && kid.img && p && p.id === curId) {
      return '<img class="' + cls + '-img" src="' + kid.img + '" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:3px solid #FFD34E;display:inline-block;vertical-align:middle">';
    }
    return '<span class="' + cls + '">' + ((p && p.avatar) || Ic('smile')) + '</span>';
  }
  function nameOf(p) {
    var kid = null;
    try { kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null; } catch (e) {}
    var curId = (App.currentProfileId ? App.currentProfileId() : null);
    if (kid && (kid.name || kid.charName) && p && p.id === curId) return kid.name || kid.charName;
    return (p && p.name) || 'بَطَل';
  }

  App.Screens.board = function () {
    var s = el('section', 'screen board');
    var list = rows();
    s.appendChild(el('h1', 'page-title', '🏅 لوحة الشطار'));
    s.appendChild(el('p', 'sub', 'كل واحد بيكسب نجومه — واللي ورا بيشوف إيه اللي يطلّعه فوق.'));

    if (list.length < 1) {
      s.appendChild(el('p', 'sub', 'لسه مفيش أطفال على اللوحة. الأهل بيضيفوهم من شاشة الأطفال.'));
      var b = el('button', 'btn teal wide', 'رجوع');
      b.type = 'button'; b.onclick = function () { App.go('#/home'); };
      s.appendChild(b);
      return s;
    }

    var top = list.slice(0, 3);
    var rest = list.slice(3);
    var podium = el('div', 'board-podium');
    var medals = ['🥇', '🥈', '🥉'];
    top.forEach(function (p, i) {
      var card = el('div', 'bp-card ' + (p.color || 'coral') + (i === 0 ? ' first' : ''));
      card.innerHTML =
        '<span class="bp-medal">' + medals[i] + '</span>' +
        avatarHTML(p, 'bp-av') +
        '<span class="bp-name">' + nameOf(p) + '</span>' +
        '<span class="bp-nums">⭐ ' + ar(p.stars || 0) + ' نجمة · ' + ar(lessonsDone(p)) + ' درس</span>';
      podium.appendChild(card);
    });
    s.appendChild(podium);

    if (rest.length) {
      s.appendChild(el('h2', 'section-title', '🌟 معانا في الرحلة'));
      var wrap = el('div', 'board-rest');
      rest.forEach(function (p) {
        var r = el('div', 'br-row');
        r.innerHTML = avatarHTML(p, 'br-av') +
          '<span class="br-name">' + nameOf(p) + '</span>' +
          '<span class="br-nums">⭐ ' + ar(p.stars || 0) + ' نجمة · ' + ar(lessonsDone(p)) + ' درس</span>';
        wrap.appendChild(r);
      });
      s.appendChild(wrap);
    }

    /* إيه اللي يطلّعك فوق — لكل واحد مش في المركز الأول */
    var me = null;
    var curId = (App.currentProfileId ? App.currentProfileId() : null);
    for (var i = 0; i < list.length; i++) if (list[i].id === curId) me = list[i];
    if (me && list.length > 1) {
      var idx = list.indexOf(me);
      var box = el('div', 'board-tip');
      if (idx === 0) {
        /* v1011: لو مفيش اسم، «يا » بتفضل معلقة — نفس نمط app.js:842 */
        var _nm1 = String(me.name || '').trim();
        box.innerHTML = '<b>' + (_nm1 ? ('أنت الأول يا ' + _nm1 + '!') : 'أنت الأول!') + ' 🎉</b><span>خلّيها كده — كل درس جديد بيزوّد نجمة.</span>';
      } else {
        var above = list[idx - 1];
        var need = Math.max(1, (above.stars || 0) - (me.stars || 0) + 1);
        box.innerHTML = '<b>فاضلك ' + ar(need) + ' نجمة توصل لـ' + (above.name || '') + ' 💪</b>' +
          '<span>كل درس بتخلصه بياخد نجمة، وكل لعبة بتفتح بعد درسها، وبتاخد نجوم على إجاباتك الصح.</span>';
      }
      s.appendChild(box);
    }

    var back = el('button', 'btn ghost wide', 'رجوع');
    back.type = 'button'; back.onclick = function () { App.go('#/home'); };
    s.appendChild(back);
    return s;
  };
})();
