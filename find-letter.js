/* عالم حمزة — لعبة «دوّر على الحرف» (خطوة «شوف الحرف في الكلمات»)
   أمين ٢٢/١٢: الخطوة تبقى لعبة مش كارت. تلات كروت كلمات، والطفل يدوس على
   الحرف جوّه الكلمة نفسها. صح = الحرف يتلوّن + مدح + نجمة، غلط = الشاشة تهز
   + «ده مش الحرف، ده حرف …» باسم الحرف اللي داس عليه.
   مفيش كارت من غير صورة، ومفيش كارت مصنوع عشان نوصل ٣. */
(function () {
  var DIA = /[\u064B-\u0652\u0670\u0653-\u0655]/g;
  function bare(s) {
    return String(s || '')
      .replace(DIA, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')   /* أ إ آ → ا */
      .replace(/\u0649/g, '\u064A');
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  /* تقطيع الكلمة لمجموعات: حرف + حركته */
  function clusters(word) {
    var out = [], s = String(word || '');
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (DIA.test(ch)) { if (out.length) out[out.length - 1].t += ch; DIA.lastIndex = 0; continue; }
      out.push({ t: ch });
    }
    return out;
  }
  function pic(word) {
    var M = window.WORD_PIC || {};
    if (M[word]) return M[word];
    var b = bare(word);
    for (var k in M) { if (Object.prototype.hasOwnProperty.call(M, k) && bare(k) === b) return M[k]; }
    return '';
  }
  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA'; u.rate = 0.92;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  }
  function praise() {
    try { if (window.LevelKid) LevelKid.show({ n: 1, text: 'برافو! لقيت الحرف' }); } catch (e) {}
    try { if (window.Voice && Voice.play) Voice.play('praise-generic-1', {}); } catch (e2) {}
  }

  function mount(host, opts) {
    if (!host) return null;
    opts = opts || {};
    var letter = String(opts.letter || '');
    var want = bare(letter);
    var words = (opts.words || []).filter(function (w) {
      return w && String(w).indexOf(letter) >= 0 || (w && bare(w).indexOf(want) >= 0);
    });
    /* قاعدة المالك: مفيش كارت من غير صورة موجودة فعلًا — واللي موجود بس هو اللي يظهر */
    words = (opts.words || []).filter(function (w) {
      return w && bare(w).indexOf(want) >= 0 && !!pic(w);
    }).slice(0, 3);
    if (!words.length) return null;

    var wrap = el('div', 'fl-game');
    var bar = el('div', 'fl-bar');
    var stars = el('div', 'fl-stars');
    bar.appendChild(el('div', 'fl-title', 'دوّر على حرف ' + letter));
    bar.appendChild(stars);
    wrap.appendChild(bar);

    var say = el('div', 'fl-say', 'دوس على حرف ' + letter + ' جوّه الكلمة');
    wrap.appendChild(say);

    var left = words.length, total = words.length;
    words.forEach(function (word, ci) {
      var card = el('div', 'fl-card');
      card.setAttribute('data-i', String(ci));
      var p = pic(word);
      var picEl = el('div', 'fl-pic');
      if (p && /^\s*</.test(p)) { try { picEl.innerHTML = p; } catch (e) {} }
      else picEl.textContent = p || '🔤';
      card.appendChild(picEl);

      var wEl = el('div', 'fl-word');
      var solved = false;
      clusters(word).forEach(function (cl) {
        var isTarget = bare(cl.t) === want;
        var b = el(isTarget ? 'button' : 'span', 'fl-l' + (isTarget ? ' is-t' : ''), cl.t);
        if (isTarget) {
          b.type = 'button';
          b.setAttribute('aria-label', 'حرف ' + cl.t);
          b.onclick = function (ev) {
            try { ev.preventDefault(); } catch (e0) {}
            if (solved) return;
            solved = true;
            b.classList.add('is-ok');
            var st = el('span', 'fl-star', '⭐');
            stars.appendChild(st);
            left--;
            say.textContent = 'برافو! ده حرف ' + letter;
            praise();
            if (left <= 0) {
              try { if (opts.onDone) opts.onDone(); } catch (e3) {}
              var fin = document.querySelector('.steps-next');
              if (fin) { fin.disabled = false; fin.classList.add('is-ready'); }
            }
          };
        } else if (/[\u0621-\u064A]/.test(bare(cl.t))) {
          b.onclick = function (ev) {
            try { ev.preventDefault(); } catch (e0) {}
            if (solved) return;
            card.classList.remove('is-shake');
            void card.offsetWidth;
            card.classList.add('is-shake');
            var nm = cl.t;
            say.textContent = 'ده مش الحرف، ده حرف ' + nm;
            speak('ده مش الحرف، ده حرف ' + nm);
            setTimeout(function () { card.classList.remove('is-shake'); }, 600);
          };
        }
        wEl.appendChild(b);
      });
      card.appendChild(wEl);
      wrap.appendChild(card);
    });

    host.appendChild(wrap);
    try { window.__fl = { words: words.length, letter: letter }; } catch (eF) {}
    return wrap;
  }

  window.FindLetter = { mount: mount, clusters: clusters };
})();
