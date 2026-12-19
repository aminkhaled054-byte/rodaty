/* عالم حمزة — لوحة كتابة ورسم بإصبع الطفل
   دليل باهت (حرف أو شكل) + رسم حر فوقه، بلمس سلس على الموبايل (touch-action:none).
   من غير أي TTS: التشجيع صوت مسجّل عن طريق Praise. */
(function () {
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  var COLORS = ['#F2704F', '#2AA198', '#7C5CD6', '#F2B233'];
  var GUIDE = '#8A6B3F';   /* دليل التتبع: أغمق عشان يبان على الأبيض */
  var ONPATH = '#16A34A';  /* اللمسة اللي على المسار بتتلوّن أخضر فورًا */

  function TracePad(opts) {
    opts = opts || {};
    var wrap = el('div', 'tp-card');
    var head = el('div', 'tp-head', opts.title || '✍️ اكتب بإيدك');
    wrap.appendChild(head);
    if (opts.note) wrap.appendChild(el('div', 'tp-note', opts.note));

    var box = el('div', 'tp-box');
    var cv = document.createElement('canvas');
    cv.className = 'tp-canvas';
    cv.id = 'writeCanvas';
    cv.setAttribute('data-testid', 'writeCanvas');
    cv.setAttribute('aria-label', 'لوحة الكتابة');
    box.appendChild(cv);
    /* طبقة الخرز فوق الرسم: الخرزة نفسها هي مؤشر التقدم */
    var ov = document.createElement('canvas');
    ov.className = 'tp-beads';
    ov.setAttribute('aria-hidden', 'true');
    box.appendChild(ov);
    wrap.appendChild(box);
    /* شريط الخرز: تحت مساحة الكتابة، على شكل الحرف */
    var strip = el('div', 'tp-strip');
    var scv = document.createElement('canvas');
    scv.className = 'tp-beadstrip';
    scv.id = 'beadStrip';
    scv.setAttribute('aria-label', 'خرز الحرف');
    strip.appendChild(scv);
    wrap.appendChild(strip);

    /* خرزاية النقط: نقطة لكل حركة في الحرف — تنوّر مع كل حركة صح */
    var DOTS_BY_LETTER = {
      'ب': 1, 'ت': 2, 'ث': 3, 'ج': 1, 'خ': 1, 'ذ': 1, 'ز': 1, 'ش': 3, 'ض': 1, 'غ': 1,
      'ف': 1, 'ق': 2, 'ن': 1, 'ي': 2, 'أ': 1, 'إ': 1, 'آ': 1, 'ا': 1, 'ء': 1
    };
    var need = 10;   /* نقطة لكل ١٠٪ تغطية على الدليل */
    var dotsRow = el('div', 'tp-dots');
    var dotEls = [];
    for (var di = 0; di < need; di++) { var dEl = el('span', 'tp-dot'); dEl.setAttribute('data-i', String(di)); dotsRow.appendChild(dEl); dotEls.push(dEl); }
    wrap.appendChild(dotsRow);
    var strokesDone = 0, won = false;

    var bar = el('div', 'tp-bar');
    var clear = el('button', 'btn ghost tp-sm', '🧽 امسح');
    clear.type = 'button';
    var colorBtn = el('button', 'btn ghost tp-sm', '🎨 لون');
    colorBtn.type = 'button';
    var done = el('button', 'btn teal tp-sm', '✅ خلصت');
    done.type = 'button';
    /* «بعدين»: مخرج للطفل اللي مش عارف يكتب — بيكمّل من غير نجمة، مش بيتحبس */
    var later = el('button', 'tp-later', 'بعدين ←');
    later.type = 'button';
    later.onclick = function (e) {
      e.preventDefault();
      head.textContent = 'ماشي، نكمّل';
      if (opts.onDone) setTimeout(function () { opts.onDone(); }, 300);
    };
    bar.appendChild(clear); bar.appendChild(colorBtn); bar.appendChild(done); bar.appendChild(later);
    wrap.appendChild(bar);

    var ctx = cv.getContext('2d', { willReadFrequently: true });
    var drawing = false, lastX = 0, lastY = 0, dpr = 1, W = 0, H = 0;
    var colorIdx = 0, marks = 0, pts = [];

    function guide(g) {
      var size;
      ctx.save();
      ctx.strokeStyle = GUIDE;
      ctx.fillStyle = GUIDE;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (g === 'line-v' || g === 'line-h' || g === 'line-d' || g === 'circle' || g === 'free') {
        /* خطوط مساعدة خفيفة */
        ctx.strokeStyle = '#F1E4D0';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 10]);
        if (g === 'line-v' || g === 'free') { ctx.beginPath(); ctx.moveTo(W / 2, 12); ctx.lineTo(W / 2, H - 12); ctx.stroke(); }
        if (g === 'line-h') { ctx.beginPath(); ctx.moveTo(12, H / 2); ctx.lineTo(W - 12, H / 2); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.strokeStyle = GUIDE;
        ctx.lineWidth = Math.max(14, Math.min(W, H) * 0.1);
        ctx.globalAlpha = 0.55;
        if (g === 'line-v') { ctx.beginPath(); ctx.moveTo(W / 2, H * 0.16); ctx.lineTo(W / 2, H * 0.84); ctx.stroke(); }
        if (g === 'line-h') { ctx.beginPath(); ctx.moveTo(W * 0.14, H / 2); ctx.lineTo(W * 0.86, H / 2); ctx.stroke(); }
        if (g === 'line-d') { ctx.beginPath(); ctx.moveTo(W * 0.2, H * 0.84); ctx.lineTo(W * 0.8, H * 0.16); ctx.stroke(); }
        if (g === 'circle') { ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.min(W, H) * 0.32, 0, Math.PI * 2); ctx.stroke(); }
      } else if (g) {
        /* مسار متقطّع: الطفل بيمشي عليه — مش حرف باهت في النص */
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        var fit = glyphFit(g, W, H);
        size = fit.size;
        ctx.font = '900 ' + size + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
        ctx.globalAlpha = 0.26;
        ctx.fillStyle = '#C9AE84';
        ctx.fillText(g, W / 2, fit.y);
        ctx.globalAlpha = 1;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.setLineDash([0.1, 12]);      /* نقط مدوّرة كبيرة على مسار الحرف */
        ctx.strokeStyle = GUIDE;
        ctx.strokeText(g, W / 2, fit.y);
        ctx.setLineDash([]);
        startArrow(g, size);
      }
      ctx.restore();
    }

    /* قياس الحرف: بنقيس الصندوق الحقيقي للحرف (مش تقدير) عشان ما يتقصّش من فوق،
       وبنوسّطه رأسيًا على نص المربع — نفس مكان الخط المتقطّع. */
    function glyphFit(g, W, H) {
      var base = Math.min(W, H) * 0.74;
      ctx.save();
      ctx.font = '900 ' + base + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
      var m = ctx.measureText(g);
      var asc = (m.actualBoundingBoxAscent != null) ? m.actualBoundingBoxAscent : base * 0.72;
      var desc = (m.actualBoundingBoxDescent != null) ? m.actualBoundingBoxDescent : base * 0.2;
      ctx.restore();
      var total = asc + desc;
      var boxH = H * 0.78;                       /* هامش ١١٪ فوق وتحت */
      var scale = total > 0 ? Math.min(1, boxH / total) : 1;
      var size = base * scale;
      var a2 = asc * scale, d2 = desc * scale;
      /* خط الأساس = alphabetic، فبنحط الحرف بحيث منتصف حبره هو منتصف المربع بالظبط:
         الحبر من (y - a2) لـ (y + d2)، فمنتصفه y + (d2 - a2)/2 = H/2 */
      var y = H / 2 + (a2 - d2) / 2;
      return { size: size, y: y, asc: a2, desc: d2, top: y - a2, bottom: y + d2 };
    }

    /* نقطة/سهم البداية: أعلى نقطة في الحرف، وناحية اليمين للعربي */
    function startArrow(g, size) {
      var px = null, py = null;
      try {
        var w = cv.width, h = cv.height;
        var d = ctx.getImageData(0, 0, w, h).data;
        outer:
        for (var y = 0; y < h; y += 2) {
          for (var x = w - 1; x >= 0; x -= 2) {
            if (d[(y * w + x) * 4 + 3] > 40) { px = x / dpr; py = y / dpr; break outer; }
          }
        }
      } catch (e) {}
      if (px == null) { px = W / 2; py = H * 0.22; }
      ctx.save();
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 7, py + 16); ctx.lineTo(px + 7, py + 16); ctx.lineTo(px, py + 6);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    /* قناع الحرف: بنحكم على مسار الطفل إنه مشي على الحرف فعلاً */
    var gcv = document.createElement('canvas'), gctx = gcv.getContext('2d', { willReadFrequently: true }), ink = null;
    function buildInk() {
      ink = null;
      var g = opts.guide;
      if (!g || String(g).length > 2) return;
      gcv.width = cv.width; gcv.height = cv.height;
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx.clearRect(0, 0, W, H);
      var fit2 = glyphFit(g, W, H);
      gctx.font = '900 ' + fit2.size + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
      gctx.textAlign = 'center'; gctx.textBaseline = 'alphabetic';
      gctx.fillStyle = '#000';
      gctx.fillText(g, W / 2, fit2.y);
      try { ink = gctx.getImageData(0, 0, gcv.width, gcv.height); } catch (e) { ink = null; }
    }
    function nearInk(x, y, r) {
      if (!ink) return true;
      var w = ink.width, d = ink.data;
      var cx = Math.round(x * dpr), cy = Math.round(y * dpr);
      for (var dy = -r; dy <= r; dy += 3) {
        var yy = cy + dy; if (yy < 0 || yy >= ink.height) continue;
        for (var dx = -r; dx <= r; dx += 3) {
          var xx = cx + dx; if (xx < 0 || xx >= w) continue;
          if (d[(yy * w + xx) * 4 + 3] > 40) return true;
        }
      }
      return false;
    }
    /* تغطية الدليل: نسبة بكسلات الحرف اللي جنبها رسم من الطفل (نطاق ٢٠px) */
    function guideCoverage() {
      if (!ink) return pts.length ? 1 : 0;
      if (!pts.length) return 0;
      var w = ink.width, h = ink.height, d = ink.data, cell = 20, grid = {};
      for (var i = 0; i < pts.length; i++) {
        grid[Math.round(pts[i].x / cell) + ',' + Math.round(pts[i].y / cell)] = 1;
      }
      var total = 0, hit = 0;
      for (var y = 0; y < h; y += 6) {
        for (var x = 0; x < w; x += 6) {
          if (d[(y * w + x) * 4 + 3] > 40) {
            total++;
            var cx = Math.round((x / dpr) / cell), cy = Math.round((y / dpr) / cell), ok = false;
            for (var ax = -1; ax <= 1 && !ok; ax++) for (var ay = -1; ay <= 1 && !ok; ay++) { if (grid[(cx + ax) + ',' + (cy + ay)]) ok = true; }
            if (ok) hit++;
          }
        }
      }
      return total ? hit / total : 0;
    }

    var ovx = ov.getContext('2d');
    var scx = scv.getContext('2d');
    var beads = [], beadR = 6, sscale = 1, soff = { x: 0, y: 0 }, SW2 = 0, SH2 = 0, nextIdx = 0;
    var handle = { x: null, y: null };

    function buildBeads() {
      beads = [];
      if (!ink) return;
      var w = ink.width, h = ink.height, d = ink.data, step = Math.max(15, Math.round(Math.min(W, H) * 0.05));
      var pts = [];
      for (var y = 0; y < h; y += step) {
        for (var x = 0; x < w; x += step) {
          if (d[(y * w + x) * 4 + 3] > 40) pts.push({ x: x / dpr, y: y / dpr });
        }
      }
      /* ترتيب النقط في مسار واحد: نبدأ من أعلى نقطة ونمشي على أقرب نقطة لسه مااتزارتش.
         المسار نفسه بيتولّد من شكل الحرف (بكسلات الدليل) — مفيش مسار مكتوب بالإيد لحرف واحد. */
      var ordered = [];
      if (pts.length) {
        var cur = 0;
        for (var i = 1; i < pts.length; i++) if (pts[i].y < pts[cur].y || (Math.abs(pts[i].y - pts[cur].y) < 2 && pts[i].x > pts[cur].x)) cur = i;
        var used = new Array(pts.length);
        for (var k = 0; k < pts.length; k++) {
          used[cur] = true;
          ordered.push({ x: pts[cur].x, y: pts[cur].y, on: false });
          var best = -1, bd = 1e9;
          for (var j = 0; j < pts.length; j++) {
            if (used[j]) continue;
            var dx = pts[j].x - pts[cur].x, dy = pts[j].y - pts[cur].y, dd = dx * dx + dy * dy;
            if (dd < bd) { bd = dd; best = j; }
          }
          if (best < 0) break;
          cur = best;
        }
      }
      /* تقليل العدد لو المسار طويل أوي */
      var MAXB = 16;
      if (ordered.length > MAXB) {
        var pick = [], ratio = ordered.length / MAXB;
        for (var q = 0; q < MAXB; q++) pick.push(ordered[Math.min(ordered.length - 1, Math.round(q * ratio))]);
        ordered = pick;
      }
      beads = ordered;
      nextIdx = 0;
      layoutStrip();
    }

    function layoutStrip() {
      var r = strip.getBoundingClientRect();
      SW2 = Math.round(r.width); SH2 = Math.round(r.height) || 52;
      scv.width = Math.round(SW2 * dpr); scv.height = Math.round(SH2 * dpr);
      scv.style.width = SW2 + 'px'; scv.style.height = SH2 + 'px';
      if (!beads.length || SW2 < 20) { sscale = 0; soff = { x: 0, y: 0 }; return; }
      var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (var i = 0; i < beads.length; i++) {
        var b = beads[i];
        if (b.x < minx) minx = b.x; if (b.x > maxx) maxx = b.x;
        if (b.y < miny) miny = b.y; if (b.y > maxy) maxy = b.y;
      }
      var pad = 4, bw = Math.max(1, maxx - minx), bh = Math.max(1, maxy - miny);
      sscale = Math.min((SW2 - pad * 2) / bw, (SH2 - pad * 2) / bh);
      soff.x = pad + ((SW2 - pad * 2) - bw * sscale) / 2 - minx * sscale;
      soff.y = pad + ((SH2 - pad * 2) - bh * sscale) / 2 - miny * sscale;
      beadR = Math.max(5, Math.min(8, sscale * 8));
    }

    function litCount() { var n = 0; for (var i = 0; i < beads.length; i++) if (beads[i].on) n++; return n; }

    function drawBeads() {
      /* الخرز على الحرف نفسه */
      try {
        ovx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ovx.clearRect(0, 0, W, H);
        for (var i = 0; i < beads.length; i++) {
          var b = beads[i];
          ovx.beginPath(); ovx.arc(b.x, b.y, b.on ? 6 : 4.5, 0, Math.PI * 2);
          ovx.fillStyle = b.on ? '#16A34A' : 'rgba(185,138,75,.45)'; ovx.fill();
        }
        /* خرزة البداية الكبيرة (المقبض) */
        if (beads.length) {
          var hb = beads[Math.min(nextIdx, beads.length - 1)];
          var hx = handle.x, hy = handle.y;
          if (hx == null) { hx = beads[0].x; hy = beads[0].y; }
          ovx.beginPath(); ovx.arc(hx, hy, 13, 0, Math.PI * 2);
          ovx.fillStyle = 'rgba(42,161,152,.22)'; ovx.fill();
          ovx.beginPath(); ovx.arc(hx, hy, 9, 0, Math.PI * 2);
          ovx.fillStyle = '#2AA198'; ovx.fill();
          ovx.lineWidth = 2; ovx.strokeStyle = '#FFFDF8'; ovx.stroke();
        }
      } catch (e) {}
      /* شريط الخرز تحت المساحة — على شكل الحرف */
      try {
        if (!sscale) return;
        scx.setTransform(dpr, 0, 0, dpr, 0, 0);
        scx.clearRect(0, 0, SW2, SH2);
        /* خط خفيف بين الخرز يوضّح المسار */
        scx.beginPath();
        for (var m = 0; m < beads.length; m++) {
          var p2 = beads[m];
          if (m === 0) scx.moveTo(p2.x * sscale + soff.x, p2.y * sscale + soff.y);
          else scx.lineTo(p2.x * sscale + soff.x, p2.y * sscale + soff.y);
        }
        scx.strokeStyle = '#EFE0C6'; scx.lineWidth = 2; scx.stroke();
        for (var j = 0; j < beads.length; j++) {
          var c = beads[j];
          scx.beginPath();
          scx.arc(c.x * sscale + soff.x, c.y * sscale + soff.y, c.on ? beadR + 1 : beadR, 0, Math.PI * 2);
          scx.fillStyle = c.on ? '#16A34A' : '#E3C89C';
          scx.fill();
          if (c.on) { scx.lineWidth = 1.4; scx.strokeStyle = '#0F7A38'; scx.stroke(); }
        }
      } catch (e) {}
    }

    /* الخرز بيتنوّر بالترتيب: الطفل بيمشي على المسار، وكل خرزة يعدّيها تنوّر + تهزّ + تصوّت */
    function lightBeads(x, y) {
      if (!beads.length) return;
      var touched = false;
      var R = 26;
      while (nextIdx < beads.length) {
        var b = beads[nextIdx];
        var dx = b.x - x, dy = b.y - y;
        if (dx * dx + dy * dy <= R * R) { b.on = true; nextIdx++; touched = true; }
        else break;
      }
      if (!touched) return;
      drawBeads();
      try { if (navigator.vibrate) navigator.vibrate(25); } catch (e1) {}
      try { if (window.Sound && Sound.sfx && Sound.sfx.pop) Sound.sfx.pop(); } catch (e2) {}
      paintDots(beads.length ? litCount() / beads.length : 0);
      if (nextIdx >= beads.length) success();
    }

    function paintDots(cov) {
      var lit = Math.min(need, Math.floor(cov * need + 0.0001));
      for (var k = 0; k < need; k++) {
        if (k < lit) dotEls[k].classList.add('is-on'); else dotEls[k].classList.remove('is-on');
      }
    }

    function coverage() {
      if (!ink || !pts.length) return 1;
      var r = Math.max(16, Math.round(Math.min(W, H) * 0.10)), hit = 0;
      for (var i = 0; i < pts.length; i++) if (nearInk(pts[i].x, pts[i].y, r)) hit++;
      return hit / pts.length;
    }

    function redraw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      guide(opts.guide);
      /* القناع = بكسلات الدليل اللي الطفل شايفه بالظبط (مش إعادة رسم بخط تاني) */
      try { ink = ctx.getImageData(0, 0, cv.width, cv.height); } catch (e) { ink = null; }
    }

    function setup() {
      var rect = cv.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      W = Math.round(rect.width); H = Math.round(rect.height);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ov.width = cv.width; ov.height = cv.height;
      redraw();
      buildBeads();
      layoutStrip();
      drawBeads();
      /* الستايل ممكن يكون لسه مستقرش وقت الرسم — نعيد الرسم بعد ما يثبت */
      setTimeout(function () { if (!beads.length) { setup(); } else { layoutStrip(); drawBeads(); } }, 180);
      setTimeout(function () { if (!beads.length) { setup(); } else { layoutStrip(); drawBeads(); } }, 700);
    }

    function pos(e) {
      var r = cv.getBoundingClientRect();
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }

    function begin(e) {
      e.preventDefault();
      drawing = true;
      var p = pos(e);
      lastX = p.x; lastY = p.y;
      handle.x = p.x; handle.y = p.y;
      lightBeads(p.x, p.y);
      pts.push({ x: p.x, y: p.y });
      ctx.strokeStyle = COLORS[colorIdx % COLORS.length];
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 0.1, p.y + 0.1);
      ctx.stroke();
      marks++;
    }

    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      var p = pos(e);
      /* تغذية راجعة لحظية: اللمسة اللي على المسار بتتلوّن أخضر في نفس اللحظة */
      var onPath = nearInk(p.x, p.y, Math.max(16, Math.round(Math.min(W, H) * 0.10)));
      ctx.strokeStyle = onPath ? ONPATH : COLORS[colorIdx % COLORS.length];
      ctx.lineWidth = onPath ? 16 : 12;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x; lastY = p.y;
      handle.x = p.x; handle.y = p.y;
      pts.push({ x: p.x, y: p.y });
      marks++;
      lightBeads(p.x, p.y);
    }

    function end(e) {
      if (!drawing) return;
      drawing = false;
      if (e && e.preventDefault) e.preventDefault();
      if (won) return;
      paintDots(beads.length ? litCount() / beads.length : 0);
    }

    function success() {
      if (won) return;
      won = true;
      head.textContent = 'برافو! كتبتها بإيدك';
      try { wrap.classList.add('tp-won'); } catch (eW) {}
      try { if (navigator.vibrate) navigator.vibrate([25, 40, 25]); } catch (e0) {}
      try { if (window.Sound && Sound.sfx && Sound.sfx.win) Sound.sfx.win(); } catch (e3) {}
      /* كونفيتي + أفاتار الطفل في الركن (بيفضل ظاهر طول الدرس) */
      try {
        var win = el('div', 'tp-win');
        win.appendChild(el('div', 'tp-win-t', 'برافو! كتبتها بإيدك'));
        for (var ci = 0; ci < 14; ci++) {
          var c = el('span', 'tp-conf');
          c.style.left = (6 + Math.random() * 88) + '%';
          c.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
          c.style.background = ['#F2B233', '#2AA198', '#F2704F', '#7C5CD6'][ci % 4];
          win.appendChild(c);
        }
        var av = null;
        try { av = (window.KidProfile && KidProfile.get) ? KidProfile.get() : null; } catch (e4) {}
        var cheer = el('div', 'tp-cheer');
        if (av && av.img) {
          var ai = document.createElement('img');
          ai.src = av.img; ai.alt = ''; ai.width = 64; ai.height = 64;
          cheer.appendChild(ai);
        }
        cheer.appendChild(el('span', 'tp-cheer-t', 'برافو!'));
        win.appendChild(cheer);
        wrap.appendChild(win);
        try { document.body.classList.add('tp-cheered'); } catch (e5) {}
      } catch (e6) {}
      try { if (window.App && App.awardDone && window.__lessonId) App.awardDone(window.__lessonId); } catch (e7) {}
      try { if (typeof opts.onWin === 'function') opts.onWin(); } catch (eW2) {}
      if (opts.onDone) setTimeout(function () { opts.onDone(); }, 1100);
    }

    cv.addEventListener('touchstart', begin, { passive: false });
    cv.addEventListener('touchmove', move, { passive: false });
    cv.addEventListener('touchend', end, { passive: false });
    cv.addEventListener('touchcancel', end, { passive: false });
    cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') begin(e); });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') move(e); });
    cv.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') end(e); });

    clear.onclick = function (e) {
      e.preventDefault(); redraw(); marks = 0; pts = [];
      for (var i = 0; i < beads.length; i++) beads[i].on = false;
      nextIdx = 0; handle.x = null; handle.y = null;
      drawBeads(); paintDots(0);
    };
    colorBtn.onclick = function (e) { e.preventDefault(); colorIdx++; colorBtn.textContent = '🎨 لون'; };
    done.onclick = function (e) {
      e.preventDefault();
      var pct = beads.length ? litCount() / beads.length : 0;
      if (pct < 0.7) {
        head.textContent = 'كمّل على الخرز — فاضل ' + Math.max(1, beads.length - litCount()) + ' خرزة';
        return;
      }
      success();
    };

    setTimeout(function () {
      setup();
      /* في خطوة الكتابة الكارت بياخد الشاشة كلها — مفيش scrollIntoView (كان بيسكرول الحاوية المخفية) */
    }, 30);
    window.addEventListener('resize', function () { setTimeout(setup, 60); });
    return wrap;
  }

  window.TracePad = TracePad;
})();
