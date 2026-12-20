/* عالم حمزة — باقي الألعاب + المشغّل */

(function () {
  var TOTAL = Game.TOTAL;
  var el = Game.el;

  /* ---------- 5) ابني الكلمة ---------- */
  function gameBuild(host, onDone) {
    var st = { i: 0, ok: 0 };
    var words = [];
    AR_LETTERS.forEach(function (L) { L.words.forEach(function (w) { if (w.w.replace(/[\u064B-\u0652]/g, '').length <= 5) words.push({ w: w.w, e: w.e, bare: w.w.replace(/[\u064B-\u0652]/g, '') }); }); });
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'build', st.ok, onDone);
      Game.head(host, 'build', st.i + 1, st.ok);
      var LG = window.__lessonGame;
      /* الجولة الأولى على كلمة الدرس، وبعدها كلمة مختلفة كل جولة — ممنوع نفس الكلمة في الخمس جولات */
      var useLG = !!(LG && LG.kind === 'build' && LG.data && LG.data.word) && st.i === 0;
      st.seen = st.seen || {};
      var W;
      if (useLG) {
        W = { w: LG.data.word, e: String(LG.data.word), bare: String(LG.data.word).replace(/[\u064B-\u0652]/g, '') };
      } else {
        var _poolW = words.filter(function (x) { return !st.seen['W' + x.bare]; });
        if (!_poolW.length) _poolW = words;
        W = _poolW[randInt(0, _poolW.length - 1)];
      }
      st.seen['W' + W.bare] = 1;
      var letters = W.bare.split('');
      var p = el('div', 'prompt');
      /* صورة الكلمة بس لو الكلمة هي كلمة الحرف نفسها — غير كده الصورة هتكون غلط
         (صورة الحرف بتاعة «بَطَّة» مش هتصلح لكلمة «بَيْت»)، فبنكتب الكلمة نص */
      var _canon = (window.LETTER_WORDS || {})[W.bare.charAt(0)];
      var _isCanon = !!(_canon && String(_canon.w || '').replace(/[\u064B-\u0652]/g, '') === W.bare);
      var _bw = _isCanon ? wordImg(W.bare.charAt(0)) : null;
      if (_bw) { var _bp = el('div', 'prompt-pic'); _bp.innerHTML = '<img class="word-pic" src="' + _bw + '" alt="">'; p.appendChild(_bp); }
      else if (_isCanon && W.e && String(W.e).indexOf('<svg') === 0) { var _bp2 = el('div', 'prompt-pic'); _bp2.innerHTML = W.e; p.appendChild(_bp2); }
      else p.appendChild(el('div', 'q build-word', W.w));
      p.appendChild(el('div', 'q', 'رتّب الحروف وابني الكلمة'));
      var spk = (window.GameListenBtn ? window.GameListenBtn() : el('button', 'btn sun sm game-listen', 'اسمع تاني'));
      spk.type = 'button';
      if (useLG && LG.data.word_key && window.Voice) Voice.bind(spk, LG.data.word_key);
      else if (window.Voice) Voice.bind(spk, Voice.wordKey(W.w));
      else spk.style.display = 'none';
      p.appendChild(spk);
      host.appendChild(p);

      var slots = el('div', 'slots');
      var filled = [];
      letters.forEach(function () {
        var s = el('div', 'slot', '');
        slots.appendChild(s);
        filled.push(s);
      });
      host.appendChild(slots);

      var pool = el('div', 'letter-pool');
      var order = shuffle(letters.map(function (c, idx) { return { c: c, idx: idx }; }));
      order.forEach(function (o) {
        var b = el('button', 'pool-btn', o.c);
        b.type = 'button';
        b.onclick = function () {
          if (b.classList.contains('used') || b.classList.contains('is-wrong')) return;
          /* العربية من اليمين: أول حرف بيروح أقصى خانة على اليمين */
          var pos = -1;
          for (var qi = filled.length - 1; qi >= 0; qi--) {
            if (!filled[qi].classList.contains('filled')) { pos = qi; break; }
          }
          if (pos < 0) return;
          /* الحرف الغلط: أحمر ويرجع البنك — الكلمة مبتتصفّرش والجولة مبتتقدمش */
          if (o.c !== letters[pos]) {
            filled[pos].textContent = o.c;
            filled[pos].classList.add('is-wrong');
            b.classList.add('is-wrong');
            Sound.sfx.bad();
            Sound.say([{ t: 'مش هنا — جرّب حرف تاني', lang: 'ar' }]);
            setTimeout(function () {
              filled[pos].textContent = '';
              filled[pos].classList.remove('is-wrong');
              b.classList.remove('is-wrong');
            }, 700);
            return;
          }
          filled[pos].textContent = o.c;
          filled[pos].classList.add('filled');
          b.classList.add('used');
          Sound.sfx.tap();
          Sound.say([{ t: o.c, lang: 'ar' }]);
          if (filled.every(function (s) { return s.classList.contains('filled'); })) {
            st.ok++;
            Sound.sfx.good();
            Sound.say([{ t: praise('ar'), lang: 'ar' }, { t: W.w, lang: 'ar' }]);
            confetti(10);
            st.i++;
            setTimeout(round, 1100);
          }
        };
        pool.appendChild(b);
      });
      host.appendChild(pool);

    }
    round();
  }

  /* ---------- 6) الذاكرة ---------- */
  function gameMemory(host, onDone) {
    var st = { pairs: 3, found: 0, moves: 0, first: null, lock: false, wrong: 0 };
    var lvl = (window.App && App.settings().level) || 2;
    st.pairs = lvl === 1 ? 3 : (lvl === 2 ? 4 : 6);
    host.innerHTML = '';
    var top = el('div', 'play-top');
    top.appendChild(el('div', 'round', '🃏 الذاكرة'));
    var movesEl = el('div', 'round', 'محاولات: ' + App.arNum(0));
    top.appendChild(movesEl);
    host.appendChild(top);

    var LP0 = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
    var chosen = pickN(LP0.correct.length >= st.pairs ? LP0.correct : LP0.all, st.pairs);
    var cards = [];
    chosen.forEach(function (L) {
      var W = L.words[0];
      cards.push({ id: L.ch, face: L.ch, kind: 'letter' });
      cards.push({ id: L.ch, face: W.e, kind: 'pic' });
    });
    cards = shuffle(cards);
    var grid = el('div', 'mem-grid');
    grid.style.gridTemplateColumns = 'repeat(4,1fr)';
    host.appendChild(grid);
    cards.forEach(function (c) {
      var b = el('button', 'mem-card');
      b.type = 'button';
      b.innerHTML = '<span class="face">' + c.face + '</span>';
      b.dataset.id = c.id;
      b.onclick = function () {
        if (st.lock || b.classList.contains('flipped') || b.classList.contains('done')) return;
        b.classList.add('flipped');
        Sound.sfx.tap();
        if (c.kind === 'letter') Say(['g-harf', window.Voice ? Voice.letterKey(c.face) : null]);
        if (!st.first) { st.first = b; return; }
        st.moves++;
        movesEl.textContent = 'محاولات: ' + App.arNum(st.moves);
        if (st.first.dataset.id === b.dataset.id) {
          st.first.classList.add('done'); b.classList.add('done');
          st.first = null; st.found++;
          Sound.sfx.good();
          if (st.found === st.pairs) {
            var ok = st.moves <= st.pairs + 2 ? TOTAL : Math.max(1, TOTAL - Math.floor((st.moves - st.pairs) / 2));
            setTimeout(function () { Game.result(host, 'memory', Math.min(TOTAL, ok), onDone); }, 700);
          }
        } else {
          st.lock = true; st.wrong++;
          var a = st.first, bb = b;
          st.first = null;
          setTimeout(function () {
            a.classList.remove('flipped'); bb.classList.remove('flipped');
            st.lock = false;
          }, 750);
        }
      };
      grid.appendChild(b);
    });
    setTimeout(function () { Say(['g-la2i']); }, 300);
  }

  /* ---------- 7) رتّب ---------- */
  function gameOrder(host, onDone) {
    var st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'order', st.ok, onDone);
      Game.head(host, 'order', st.i + 1, st.ok);
      var useNumbers = true;   /* العنوان «رتّب الأرقام» — فالمحتوى أرقام دايمًا */
      var len = 4;
      var seq = [];
      if (useNumbers) {
        var start = randInt(0, 6);
        for (var k = 0; k < len; k++) seq.push({ key: String(start + k), label: App.arNum(start + k) });
      } else {
        var idx = randInt(0, AR_ALPHABET.length - len);
        for (var m = 0; m < len; m++) seq.push({ key: AR_ALPHABET[idx + m], label: AR_ALPHABET[idx + m] });
      }
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', useNumbers ? 'اضغط الأرقام من الأصغر للأكبر' : 'اضغط الحروف بالترتيب'));
      host.appendChild(p);
      var grid = el('div', 'opts four');
      var shown = shuffle(seq);
      var nextIdx = 0;
      try { (window.__ord = window.__ord || { taps: [], expect: [], rounds: 0 }).expect.push(seq.map(function (x) { return x.key; }).join(',')); } catch (eOd2) {}
      shown.forEach(function (item) {
        var b = el('button', 'opt', item.label);
        b.type = 'button';
        b.onclick = function () {
          try { (window.__ord = window.__ord || { taps: [], expect: [], rounds: 0 }).taps.push(item.key); } catch (eOd) {}
          if (b.disabled) return;
          if (item.key === seq[nextIdx].key) {
            b.classList.add('correct');
            b.disabled = true;
            nextIdx++;
            Sound.sfx.pop();
            Sound.say([{ t: item.label, lang: 'ar' }]);
            if (nextIdx === seq.length) {
              st.ok++;
              Sound.sfx.good(); confetti(8);
              st.i++;
              setTimeout(round, 800);
            }
          } else {
            b.classList.add('wrong');
            Sound.sfx.bad();
            setTimeout(function () { b.classList.remove('wrong'); }, 600);
          }
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
      setTimeout(function () { Sound.say([{ t: useNumbers ? 'رَتِّب الْأَرْقَام' : 'رَتِّب الْحُرُوف', lang: 'ar' }]); }, 300);
    }
    round();
  }

  /* ---------- 8) اقرأ واختار ---------- */
  function gameRead(host, onDone) {
    var st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'read', st.ok, onDone);
      Game.head(host, 'read', st.i + 1, st.ok);
      var LP1 = (window.Unlock && Unlock.letterPool) ? Unlock.letterPool() : { correct: AR_LETTERS, all: AR_LETTERS };
      var L = LP1.correct[randInt(0, LP1.correct.length - 1)];
      var W = L.words[randInt(0, L.words.length - 1)];
      var okChars = LP1.correct.map(function (x) { return x.ch; });
      var words = (LP1.correct.length >= 3) ? ALL_AR_WORDS.filter(function (x) { return okChars.indexOf(x.letter) >= 0; }) : ALL_AR_WORDS;
      if (words.length < 3) words = ALL_AR_WORDS;
      var others = [];
      var guard = 0;
      while (others.length < 2 && guard++ < 60) {
        var o = words[randInt(0, words.length - 1)];
        if (o.w !== W.w && others.every(function (x) { return x.e !== o.e; })) others.push(o);
      }
      var opts = shuffle(others.concat([W]));
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'اقرأ الكلمة واضغط صورتها'));
      var word = el('div', null, W.w);
      word.style.fontSize = '40px'; word.style.fontWeight = '900'; word.style.color = 'var(--coral-d)';
      p.appendChild(word);
      var spk = (window.GameListenBtn ? window.GameListenBtn() : el('button', 'btn sun sm game-listen', 'اسمع تاني'));
      spk.type = 'button';
      if (window.Voice) Voice.bind(spk, Voice.wordKey(W.w));
      else spk.style.display = 'none';
      p.appendChild(spk);
      host.appendChild(p);
      var grid = el('div', 'opts three');
      opts.forEach(function (o) {
        var b = el('button', 'opt', o.e);
        b.type = 'button';
        b.onclick = function () {
          if (b.disabled) return;
          var ok = o.w === W.w;
          Game.mark(b, ok);
          if (ok) { st.ok++; Sound.say([{ t: praise('ar'), lang: 'ar' }, { t: W.w, lang: 'ar' }]); }
          else { Sound.say([{ t: W.w, lang: 'ar' }]); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, ok ? 900 : 1500);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);

    }
    round();
  }

  /* لعبة الألوان (تمهيدي): اسمع اللون واضغط على الدايرة الصح */
  function gameColors(host, onDone) {
    var LG = window.__lessonGame;
    var data = (LG && LG.kind === 'colors' && LG.data) ? LG.data : null;
    var COLORS = data && data.pool && data.pool.length ? data.pool : [
      { name: 'أَحْمَر', hex: '#E8453C' }, { name: 'أَزْرَق', hex: '#2D7FF9' },
      { name: 'أَصْفَر', hex: '#F5C518' }, { name: 'أَخْضَر', hex: '#35A85B' },
      { name: 'أَبْيَض', hex: '#FFFFFF' }, { name: 'أَسْوَد', hex: '#1B1B1B' }
    ];
    var TOTAL = 5, st = { i: 0, ok: 0 };
    var cur = null;
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'colors', st.ok, onDone);
      Game.head(host, 'colors', st.i + 1, st.ok);
      cur = COLORS[randInt(0, COLORS.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'دوس على اللون ' + cur.name));
      var spk = (window.GameListenBtn ? window.GameListenBtn() : el('button', 'btn sun sm game-listen', 'اسمع تاني'));
      spk.type = 'button';
      spk.onclick = function () { sayColor(cur); };
      p.appendChild(spk);
      host.appendChild(p);
      var grid = el('div', 'opts four');
      var opts = shuffle(COLORS.slice()).slice(0, 4);
      if (!opts.some(function (c) { return c.name === cur.name; })) opts[0] = cur;
      shuffle(opts).forEach(function (c) {
        var b = el('button', 'color-swatch');
        b.type = 'button';
        b.style.cssText = 'width:74px;height:74px;border-radius:50%;border:4px solid #E9D3AE;background:' + c.hex + ';margin:6px;box-shadow:0 4px 10px rgba(0,0,0,.12)';
        b.setAttribute('aria-label', c.name);
        b.onclick = function () {
          if (c.name === cur.name) { st.ok++; if (window.Sound) Sound.sfx.good(); }
          else if (window.Sound) Sound.sfx.bad && Sound.sfx.bad();
          st.i++; setTimeout(round, 320);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
      setTimeout(function () { sayColor(cur); }, 220);
    }
    function sayColor(c) {
      if (window.Voice && window.PRE_COLOR_KEY) { try { Voice.play(PRE_COLOR_KEY(c.name)); return; } catch (e) {} }
      if (window.Voice && Voice.play && c.key) { try { Voice.play(c.key); } catch (e) {} }
    }
    round();
  }

  /* لعبة الأشكال (تمهيدي): اسمع الشكل واضغط عليه */
  function gameShapes(host, onDone) {
    var LG = window.__lessonGame;
    var data = (LG && LG.kind === 'shapes' && LG.data) ? LG.data : null;
    var SH = data && data.pool && data.pool.length ? data.pool : [
      { name: 'دَايْرَة', e: '⭕' }, { name: 'مُرَبَّع', e: '🟥' },
      { name: 'مُثَلَّث', e: '🔺' }, { name: 'نَجْمَة', e: '⭐' }
    ];
    var TOTAL = 5, st = { i: 0, ok: 0 }, cur = null;
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'shapes', st.ok, onDone);
      Game.head(host, 'shapes', st.i + 1, st.ok);
      cur = SH[randInt(0, SH.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'دوس على الشكل ' + cur.name));
      host.appendChild(p);
      var grid = el('div', 'opts four');
      var opts = shuffle(SH.slice()).slice(0, 4);
      if (!opts.some(function (x) { return x.name === cur.name; })) opts[0] = cur;
      shuffle(opts).forEach(function (x) {
        var b = el('button', 'shape-btn', x.e);
        b.type = 'button';
        b.style.cssText = 'width:74px;height:74px;border-radius:18px;border:4px solid #E9D3AE;background:#FFFDF8;font-size:38px;line-height:1;margin:6px;box-shadow:0 4px 10px rgba(0,0,0,.10)';
        b.setAttribute('aria-label', x.name);
        b.onclick = function () {
          if (x.name === cur.name) { st.ok++; if (window.Sound) Sound.sfx.good(); }
          else if (window.Sound && Sound.sfx.bad) Sound.sfx.bad();
          st.i++; setTimeout(round, 320);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    round();
  }

  /* مهارات اليد (تمهيدي): اسمع المهارة واضغط على أداتها */
  function gameTools(host, onDone) {
    var LG = window.__lessonGame;
    var data = (LG && LG.kind === 'tools' && LG.data) ? LG.data : null;
    var T = data && data.pool && data.pool.length ? data.pool : [
      { name: 'إمساك القلم', e: '✏️' }, { name: 'الخط المستقيم', e: '📏' },
      { name: 'الخط المايل', e: '↗️' }, { name: 'الدواير', e: '⭕' },
      { name: 'القص بالمقص', e: '✂️' }, { name: 'اللزق والتلوين', e: '🖍️' }
    ];
    var TOTAL = 5, st = { i: 0, ok: 0 }, cur = null;
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL) return Game.result(host, 'tools', st.ok, onDone);
      Game.head(host, 'tools', st.i + 1, st.ok);
      cur = T[randInt(0, T.length - 1)];
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'إيه أداة «' + cur.name + '»؟'));
      host.appendChild(p);
      var grid = el('div', 'opts four');
      var opts = shuffle(T.slice()).slice(0, 4);
      if (!opts.some(function (x) { return x.name === cur.name; })) opts[0] = cur;
      shuffle(opts).forEach(function (x) {
        var b = el('button', 'tool-btn', x.e);
        b.type = 'button';
        b.style.cssText = 'width:74px;height:74px;border-radius:18px;border:4px solid #E9D3AE;background:#FFFDF8;font-size:36px;line-height:1;margin:6px;box-shadow:0 4px 10px rgba(0,0,0,.10)';
        b.setAttribute('aria-label', x.name);
        b.onclick = function () {
          if (x.name === cur.name) { st.ok++; if (window.Sound) Sound.sfx.good(); }
          else if (window.Sound && Sound.sfx.bad) Sound.sfx.bad();
          st.i++; setTimeout(round, 320);
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    round();
  }

  /* سورة (تمهيدي/قرآن): رتّب كلمات الآية — من غير أي صوت قرآن */
  function gameVerse(host, onDone) {
    var LG = window.__lessonGame;
    var data = (LG && LG.kind === 'verse' && LG.data) ? LG.data : null;
    var AY = (data && data.ayahs) ? data.ayahs.slice() : [];
    var pool = AY.filter(function (a) { var w = String(a).split(/\s+/).filter(Boolean); return w.length >= 3 && w.length <= 6; });
    if (!pool.length && AY.length) pool = [String(AY[0]).split(/\s+/).slice(0, 4).join(' ')];
    if (!pool.length) pool = ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'];
    var TOTAL5 = 5, st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTAL5) return Game.result(host, 'verse', st.ok, onDone);
      Game.head(host, 'verse', st.i + 1, st.ok);
      var cur = pool[randInt(0, pool.length - 1)];
      var words = String(cur).split(/\s+/).filter(Boolean);
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'رتّب كلمات الآية'));
      host.appendChild(p);
      var line = el('div', 'verse-line');
      line.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;min-height:64px;padding:10px 8px;border-bottom:3px dashed #E9D3AE;margin:0 6px 14px;direction:rtl';
      host.appendChild(line);
      var grid = el('div', 'verse-opts');
      grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:0 6px';
      host.appendChild(grid);
      var next = 0;
      shuffle(words.map(function (w, k) { return { w: w, k: k }; })).forEach(function (it) {
        /* التشكيل بيتحط في <span> معزول — النص المكشوف كان بيتكسر في RTL
           (الحركات بتتقري في مكان غلط أو تختفي) */
        var b = el('button', 'opt verse-w', '<span class="verse-t" style="unicode-bidi:isolate;direction:rtl;display:inline-block">' + it.w + '</span>');
        b.type = 'button';
        b.style.cssText = 'min-height:52px;padding:8px 14px;font-size:26px;line-height:1.5;font-family:inherit;border-radius:14px;border:3px solid #E9D3AE;background:#FFFDF8;box-shadow:0 3px 8px rgba(0,0,0,.08);direction:rtl';
        b.onclick = function () {
          if (b.disabled) return;
          if (it.k === next) {
            b.disabled = true; b.style.visibility = 'hidden';
            var chip = el('span', 'verse-chip', '<span class="verse-t" style="unicode-bidi:isolate;direction:rtl;display:inline-block">' + it.w + '</span>');
            chip.style.cssText = 'font-size:26px;line-height:1.5;background:#EAF6EF;border:3px solid #BFE3CE;border-radius:14px;padding:8px 14px;direction:rtl';
            line.appendChild(chip);
            if (window.Sound && Sound.sfx && Sound.sfx.pop) Sound.sfx.pop();
            next++;
            if (next === words.length) {
              st.ok++;
              if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good();
              if (window.confetti) confetti(8);
              st.i++;
              setTimeout(round, 900);
            }
          } else {
            b.style.borderColor = '#E8A0A0';
            if (window.Sound && Sound.sfx && Sound.sfx.bad) Sound.sfx.bad();
            setTimeout(function () { b.style.borderColor = '#E9D3AE'; }, 600);
          }
        };
        grid.appendChild(b);
      });
    }
    round();
  }

  /* آداب/دين: اختار الصح — سؤال واحد من نص الدرس */
  function gameQuiz(host, onDone) {
    var LG = window.__lessonGame;
    var d = (LG && LG.kind === 'quiz' && LG.data) ? LG.data : null;
    if (!d || !d.q || !d.right) return onDone && onDone('back');
    var done = false;
    host.innerHTML = '';
    var top = el('div', 'play-top');
    top.appendChild(el('div', 'round', '✅ اختار الصح'));
    host.appendChild(top);
    var p = el('div', 'prompt');
    p.appendChild(el('div', 'q', d.q));
    host.appendChild(p);
    var grid = el('div', 'opts quiz-opts');
    grid.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:0 12px;max-width:560px;margin:0 auto';
    var opts = shuffle([{ t: d.right, ok: true }].concat((d.wrong || []).map(function (w) { return { t: w, ok: false }; })));
    opts.forEach(function (o) {
      var b = el('button', 'opt quiz-opt', o.t);
      b.type = 'button';
      b.style.cssText = 'min-height:62px;padding:12px 16px;font-size:23px;line-height:1.6;font-family:inherit;border-radius:16px;border:3px solid #E9D3AE;background:#FFFDF8;text-align:center;direction:rtl;box-shadow:0 3px 8px rgba(0,0,0,.07)';
      b.onclick = function () {
        if (done) return;
        if (o.ok) {
          done = true;
          b.style.borderColor = '#8FCFA6'; b.style.background = '#EAF6EF';
          if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good();
          if (window.confetti) confetti(8);
          var res = el('div', 'result');
          res.appendChild(el('div', 'big', '🏆'));
          res.appendChild(el('h2', null, 'صح!'));
          var row = el('div');
          row.style.cssText = 'display:flex;gap:10px;justify-content:center';
          var back = el('button', 'btn teal', '✅ تمام');
          back.type = 'button';
          back.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); if (onDone) onDone('back'); };
          row.appendChild(back); res.appendChild(row);
          setTimeout(function () { host.appendChild(res); }, 500);
        } else {
          b.style.borderColor = '#E8A0A0';
          if (window.Sound && Sound.sfx && Sound.sfx.bad) Sound.sfx.bad();
          setTimeout(function () { b.style.borderColor = '#E9D3AE'; }, 600);
        }
      };
      grid.appendChild(b);
    });
    host.appendChild(grid);
  }


  /* تمهيدي: دوس على الحاجة — اختار الحاجة الصح من الإيموجي */
  function gameItems(host, onDone) {
    var LG = window.__lessonGame;
    var d = (LG && LG.kind === 'items' && LG.data) ? LG.data : null;
    var pool = (d && d.pool) ? d.pool.slice() : [];
    if (!d || !d.answer || pool.length < 2) return onDone && onDone('back');
    var TOTALI = 5, st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTALI) return Game.result(host, 'items', st.ok, onDone);
      Game.head(host, 'items', st.i + 1, st.ok);
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', d.q));
      host.appendChild(p);
      var grid = el('div', 'opts four');
      grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 10px;max-width:520px;margin:0 auto';
      host.appendChild(grid);
      var rights = pool.filter(function (x) { return x.name === d.answer; });
      var others = pool.filter(function (x) { return x.name !== d.answer; });
      var opts = [rights[randInt(0, rights.length - 1)]];
      var seen = {}; seen[d.answer] = 1;
      var guard = 0;
      while (opts.length < 4 && others.length && guard++ < 60) {
        var o = others[randInt(0, others.length - 1)];
        if (!o || seen[o.name]) continue;
        seen[o.name] = 1; opts.push(o);
      }
      shuffle(opts).forEach(function (x) {
        var b = el('button', 'tool-btn', x.emoji);
        b.type = 'button';
        b.style.cssText = "width:88px;height:88px;border-radius:20px;border:4px solid #E9D3AE;background:#FFFDF8;font-size:44px;line-height:1;box-shadow:0 4px 10px rgba(0,0,0,.10);font-family:'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji','Twemoji Mozilla',sans-serif";
        b.setAttribute('aria-label', x.label || '');
        b.onclick = function () {
          if (x.name === d.answer) {
            st.ok++;
            if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good();
            if (window.confetti) confetti(6);
          } else if (window.Sound && Sound.sfx && Sound.sfx.bad) Sound.sfx.bad();
          st.i++; setTimeout(round, 340);
        };
        grid.appendChild(b);
      });
    }
    round();
  }

  /* سورة: كمّل الآية — اختار الكلمة اللي بعد كده (حفظ، من غير صوت قرآن) */
  function gameNext(host, onDone) {
    var LG = window.__lessonGame;
    var d = (LG && LG.kind === 'next' && LG.data) ? LG.data : null;
    var AY = (d && d.ayahs) ? d.ayahs.map(String) : [];
    var lines = AY.map(function (a) { return a.split(/\s+/).filter(Boolean); }).filter(function (w) { return w.length >= 4; });
    if (!lines.length) return onDone && onDone('back');
    var allWords = [];
    lines.forEach(function (w) { allWords = allWords.concat(w); });
    var TOTALN = 5, st = { i: 0, ok: 0 };
    function round() {
      host.innerHTML = '';
      if (st.i >= TOTALN) return Game.result(host, 'next', st.ok, onDone);
      Game.head(host, 'next', st.i + 1, st.ok);
      var words = lines[randInt(0, lines.length - 1)];
      var cut = randInt(2, words.length - 1);
      var p = el('div', 'prompt');
      p.appendChild(el('div', 'q', 'كمّل الآية — إيه الكلمة اللي بعد كده؟'));
      host.appendChild(p);
      var line = el('div', 'verse-line');
      line.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;min-height:64px;padding:10px 8px;border-bottom:3px dashed #E9D3AE;margin:0 6px 14px;direction:rtl';
      words.slice(0, cut).forEach(function (w) {
        var chip = el('span', 'verse-chip', w);
        chip.style.cssText = 'font-size:26px;line-height:1.5;background:#F6F1E7;border:3px solid #E9D3AE;border-radius:14px;padding:8px 14px;direction:rtl';
        line.appendChild(chip);
      });
      var blank = el('span', 'verse-blank', '؟');
      blank.style.cssText = 'font-size:26px;line-height:1.5;background:#FFF8E6;border:3px dashed #E8C66A;border-radius:14px;padding:8px 18px;direction:rtl;color:#9A7B2E';
      line.appendChild(blank);
      host.appendChild(line);
      var grid = el('div', 'verse-opts');
      grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:0 6px';
      host.appendChild(grid);
      var right = words[cut];
      var opts = [right];
      var guard = 0;
      while (opts.length < 3 && guard++ < 80) {
        var w2 = allWords[randInt(0, allWords.length - 1)];
        if (!w2 || opts.indexOf(w2) >= 0) continue;
        opts.push(w2);
      }
      shuffle(opts).forEach(function (w) {
        var b = el('button', 'opt verse-w', w);
        b.type = 'button';
        b.style.cssText = 'min-height:52px;padding:8px 16px;font-size:26px;line-height:1.5;font-family:inherit;border-radius:14px;border:3px solid #E9D3AE;background:#FFFDF8;box-shadow:0 3px 8px rgba(0,0,0,.08);direction:rtl';
        b.onclick = function () {
          if (b.disabled) return;
          if (w === right) {
            st.ok++;
            b.style.borderColor = '#8FCFA6'; b.style.background = '#EAF6EF';
            if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good();
            if (window.confetti) confetti(6);
            st.i++; setTimeout(round, 800);
          } else {
            b.style.borderColor = '#E8A0A0';
            if (window.Sound && Sound.sfx && Sound.sfx.bad) Sound.sfx.bad();
            setTimeout(function () { b.style.borderColor = '#E9D3AE'; }, 600);
          }
        };
        grid.appendChild(b);
      });
    }
    round();
  }

  /* ---------- 6ب) الذاكرة بكلمات الآية (دروس القرآن) ----------
     كان في درس القرآن بيطلع بكروت حروف — لعبة مش بتاعة الدرس. دلوقتي الكروت
     كلمات من آيات السورة نفسها: كل كلمة كرتين، والطفل يلاقي الزوج.
     التشكيل بيتحفظ زي المصحف، وكل كلمة معزولة بـ<span> + unicode-bidi:isolate
     عشان التشكيل مايتكسرش في الـDOM. مفيش صوت خالص — ممنوع TTS لآيات. */
  function gameMemWords(host, onDone) {
    var LG = window.__lessonGame;
    var data = (LG && LG.kind === 'verse' && LG.data) ? LG.data : null;
    var AY = (data && data.ayahs) ? data.ayahs.slice() : [];
    var words = [];
    AY.forEach(function (a) {
      String(a).split(/\s+/).forEach(function (w) {
        var t = String(w || '').replace(/[۞۩]/g, '').trim();
        if (t.replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').length >= 3 && words.indexOf(t) < 0) words.push(t);
      });
    });
    if (words.length < 3) return gameMemory(host, onDone);
    var lvl = (window.App && App.settings().level) || 2;
    var pairs = lvl === 1 ? 3 : (lvl === 2 ? 4 : 6);
    pairs = Math.min(pairs, words.length);
    var st = { found: 0, moves: 0, first: null, lock: false, pairs: pairs };
    host.innerHTML = '';
    var top = el('div', 'play-top');
    top.appendChild(el('div', 'round', 'الذاكرة · كلمات السورة'));
    var movesEl = el('div', 'round', 'محاولات: ' + App.arNum(0));
    top.appendChild(movesEl);
    host.appendChild(top);

    var chosen = shuffle(words.slice()).slice(0, pairs);
    var cards = [];
    chosen.forEach(function (w) { cards.push({ id: w, face: w }); cards.push({ id: w, face: w }); });
    cards = shuffle(cards);
    var grid = el('div', 'mem-grid mem-words');
    grid.style.gridTemplateColumns = 'repeat(4,1fr)';
    host.appendChild(grid);
    cards.forEach(function (c) {
      var b = el('button', 'mem-card mem-word');
      b.type = 'button';
      b.innerHTML = '<span class="face" style="unicode-bidi:isolate;direction:rtl">' + c.face + '</span>';
      b.dataset.id = c.id;
      b.onclick = function () {
        if (st.lock || b.classList.contains('flipped') || b.classList.contains('done')) return;
        b.classList.add('flipped');
        Sound.sfx.tap();
        if (!st.first) { st.first = b; return; }
        st.moves++;
        movesEl.textContent = 'محاولات: ' + App.arNum(st.moves);
        if (st.first.dataset.id === b.dataset.id) {
          st.first.classList.add('done'); b.classList.add('done');
          st.first = null; st.found++;
          Sound.sfx.good();
          if (st.found === st.pairs) {
            var ok = st.moves <= st.pairs + 2 ? TOTAL : Math.max(1, TOTAL - Math.floor((st.moves - st.pairs) / 2));
            setTimeout(function () { Game.result(host, 'memWords', Math.min(TOTAL, ok), onDone); }, 700);
          }
        } else {
          st.lock = true;
          var a = st.first, bb = b;
          st.first = null;
          setTimeout(function () {
            a.classList.remove('flipped'); bb.classList.remove('flipped');
            st.lock = false;
          }, 750);
        }
      };
      grid.appendChild(b);
    });
  }

  window.startGame = function (key, host, onDone) {
    switch (key) {
      case 'find': return Game.find(host, onDone);
      case 'first': return Game.first(host, onDone);
      case 'count': return Game.count(host, onDone);
      case 'add': return Game.add(host, onDone);
      case 'build': return gameBuild(host, onDone);
      case 'memory': return gameMemory(host, onDone);
      case 'memWords': return gameMemWords(host, onDone);
      case 'order': return gameOrder(host, onDone);
      case 'read': return gameRead(host, onDone);
      case 'verse': return gameVerse(host, onDone);
      case 'quiz': return gameQuiz(host, onDone);
      case 'colors': return gameColors(host, onDone);
      case 'shapes': return gameShapes(host, onDone);
      case 'tools': return gameTools(host, onDone);
      case 'listen': return (window.GameEngine ? GameEngine.listenTarget(host, onDone) : onDone && onDone('back'));
      case 'items': return gameItems(host, onDone);
      case 'next': return gameNext(host, onDone);
      case 'platform': return window.startPlatform(host, onDone);
    }
  };
})();
