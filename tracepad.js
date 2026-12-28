/* عالم حمزة — لوحة كتابة الحرف المحفور
   الحرف قناة غاطسة في السطح الكريمي، والطفل بيشدّ خرزة واحدة جوّه القناة.
   الخرزة مقيّدة على المسار: لو الإيد خرجت، الخرزة تتحرك لأقرب نقطة على المسار وما تخرجش.
   المسار بيتولّد من بكسلات الحرف نفسه — مفيش مسار مكتوب بالإيد.
   مفيش TTS: التشجيع صوت مسجّل (Sound.sfx / Praise). */
(function () {
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  var SURFACE = '#F7EEDD';     /* السطح الكريمي */
  var RIM = '#FFFCF4';         /* الحافة البارزة */
  var CH = '#26534B';          /* الحرف بلون هوية التطبيق (تيل غامق) */
  var CH_IN = '#6B4522';       /* جوّه القناة */
  var BEAD = '#C08A4A';        /* الخرزة الخشب */
  var LIT = '#16A34A';

  function TracePad(opts) {
    opts = opts || {};
    var wrap = el('div', 'tp-card tp-engraved');
    var head = el('div', 'tp-head', opts.title || '✍️ اكتب بإيدك');
    wrap.appendChild(head);
    if (opts.note) wrap.appendChild(el('div', 'tp-note', opts.note));

    var gimg = null, gbox = null;
    if (opts.guideSrc) {
      gimg = new Image();
      gimg.onload = function () {
        try {
          var c2 = document.createElement('canvas');
          c2.width = gimg.naturalWidth; c2.height = gimg.naturalHeight;
          var x2 = c2.getContext('2d'); x2.drawImage(gimg, 0, 0);
          var dd = x2.getImageData(0, 0, c2.width, c2.height).data;
          var mnX = 1e9, mnY = 1e9, mxX = -1, mxY = -1;
          for (var yy = 0; yy < c2.height; yy += 2) for (var xx = 0; xx < c2.width; xx += 2) {
            var i4 = (yy * c2.width + xx) * 4, rr = dd[i4], gg = dd[i4 + 1], bb = dd[i4 + 2];
            /* تيل الحرف بالظبط #26534B (٣٨،٨٣،٧٥) — مش أي أخضر في المشهد */
            if (rr > 20 && rr < 65 && gg > 65 && gg < 105 && bb > 55 && bb < 100 && Math.abs(gg - bb) < 22) {
              if (xx < mnX) mnX = xx; if (xx > mxX) mxX = xx; if (yy < mnY) mnY = yy; if (yy > mxY) mxY = yy;
            }
          }
          if (mxX > 0) gbox = { x: mnX - 8, y: mnY - 8, w: (mxX - mnX) + 16, h: (mxY - mnY) + 16 };
        } catch (e0) {}
        try { setup(); } catch (e1) {}
      };
      gimg.src = opts.guideSrc;
    }
    var box = el('div', 'tp-box');
    /* الحرف نص حقيقي في الـDOM (مش مرسوم على الكانفس) — والكانفس شفاف فوقه */
    /* كتابة حرة: مفيش شبح نصي ولا ماسك حرف — الطفل بيرسم بإيده والنجاح بطول الرسم */
    var freeDraw = !!opts.free || !opts.guide;
    var ghost = el('div', 'tp-ghost', freeDraw ? '' : String(opts.guide || ''));
    ghost.setAttribute('aria-hidden', 'true');
    box.appendChild(ghost);
    var cv = document.createElement('canvas');
    cv.className = 'tp-canvas';
    cv.id = 'writeCanvas';
    cv.setAttribute('data-testid', 'writeCanvas');
    cv.setAttribute('aria-label', 'لوحة كتابة الحرف');
    box.appendChild(cv);
    var ov = document.createElement('canvas');
    ov.className = 'tp-beads';
    ov.setAttribute('aria-hidden', 'true');
    box.appendChild(ov);
    wrap.appendChild(box);

    /* شخصية واحدة بس: شخصية الطفل المختارة */
    var kidBox = el('div', 'tp-kid');
    try {
      var kp = (window.KidProfile && KidProfile.get) ? KidProfile.get() : null;
      if (kp && kp.img) {
        var im = document.createElement('img');
        im.src = kp.img; im.alt = ''; im.width = 72; im.height = 72;
        kidBox.appendChild(im);
        kidBox.appendChild(el('span', 'tp-kid-t', 'برافو!'));
      }
    } catch (e0) {}
    wrap.appendChild(kidBox);

    var ctx = cv.getContext('2d', { willReadFrequently: true });
    var ovx = ov.getContext('2d');
    var dpr = 1, W = 0, H = 0;
    var path = [];          /* نقاط المسار (بكسل الـCSS) */
    var beads = [];         /* نقاط الخرز على المسار */
    var nextIdx = 0, won = false, fired = false;
    var handle = { x: null, y: null };
    var ink = null;

    function glyphFont(size) {
      return '700 ' + size + 'px AppArabic,"Noto Naskh Arabic","Tajawal",serif';
    }
    function glyphMetrics(g, size) {
      ctx.font = glyphFont(size);
      var m = ctx.measureText(g);
      return { w: Math.max(1, m.width), asc: m.actualBoundingBoxAscent || size * 0.7, desc: m.actualBoundingBoxDescent || size * 0.22 };
    }
    function glyphFit(g) {
      var base = 100, mm = glyphMetrics(g, base);
      var k = Math.min((W * 0.88) / mm.w, (H * 0.65) / (mm.asc + mm.desc));
      return Math.max(24, base * k);
    }

    /* «أ/إ/آ»: عمود + همزة منفصلة بفجوة واضحة (مش لازقة) */
    function isAlefFamily(g) { return g === '\u0623' || g === '\u0625' || g === '\u0622'; }
    function paintGlyph(c2, size, color, thick) {
      var cx = W / 2;
      if (isAlefFamily(opts.guide)) {
        var base = (opts.guide === '\u0623') ? '\u0627' : (opts.guide === '\u0625' ? '\u0627' : '\u0627');
        var mmA = glyphMetrics(base, size);
        var colH = (H * 0.62);
        var cyCol = H / 2 + colH / 2 - 6;
        c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
        c2.font = glyphFont(size); c2.fillStyle = color;
        c2.fillText(base, cx, cyCol);
        if (thick) { c2.strokeStyle = color; c2.lineWidth = thick; c2.lineJoin = 'round'; c2.strokeText(base, cx, cyCol); }
        /* الهمزة قاعدة على قمة العمود (كانت بفجوة ٧px فبتتقري حرف تاني طاير فوقه) */
        var hs = Math.round(size * 0.46);
        c2.font = glyphFont(hs); c2.fillStyle = color;
        var hy = cyCol - mmA.asc + Math.round(size * 0.04);
        c2.fillText('\u0621', cx, hy);
        if (thick) { c2.lineWidth = Math.max(2, thick * 0.6); c2.strokeText('\u0621', cx, hy); }
        return;
      }
      var mm = glyphMetrics(opts.guide, size);
      c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
      c2.font = glyphFont(size); c2.fillStyle = color;
      var cy = H / 2 + (mm.asc - mm.desc) / 2;
      c2.fillText(opts.guide, cx, cy);
      if (thick) { c2.strokeStyle = color; c2.lineWidth = thick; c2.lineJoin = 'round'; c2.strokeText(opts.guide, cx, cy); }
    }

    /* الحرف: نص حقيقي بلون التطبيق وشفافية ٢٠٪ — مفيش صورة ولا إطار ولا ظل */
    function drawGuide() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      /* الكانفس شفاف: الحرف نفسه عنصر نص في الـDOM (.tp-ghost) */
      try { if (ghost && opts.guide) ghost.textContent = String(opts.guide); } catch (eG) {}
    }

    /* المسار من بكسلات القناة نفسها: لكل صف (أو عمود) بناخد نص عرض القناة،
       فالمسار بيطلع خط وسط نضيف — مش حواف القناة. الترتيب من أول الحرف لآخره. */
    function buildPath() {
      path = []; beads = []; nextIdx = 0; handle.x = null; handle.y = null;
      /* المسار من رندر كامل (١٠٠٪) على كانفس مؤقت — الحرف الظاهر شفافيته ٢٠٪ */
      try {
        var tc = document.createElement('canvas');
        tc.width = cv.width; tc.height = cv.height;
        var tx = tc.getContext('2d');
        tx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var gs = opts.guide;
        if (!gs) { ink = null; return; }
        var ssize = glyphFit(gs);
        paintGlyph(tx, ssize, '#000', 0);
        ink = tx.getImageData(0, 0, tc.width, tc.height);
      } catch (e) { ink = null; return; }
      if (!ink) return;
      var w = ink.width, h = ink.height, d = ink.data;
      var isCh = function (i) {
        var r = d[i], g2 = d[i + 1], b2 = d[i + 2], al = d[i + 3];
        return (al > 60 && r < 60 && g2 < 60 && b2 < 60);
      };
      /* حدود القناة */
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) {
        if (!isCh((y * w + x) * 4)) continue;
        var cx0 = x / dpr, cy0 = y / dpr;
        if (cx0 < minX) minX = cx0; if (cx0 > maxX) maxX = cx0;
        if (cy0 < minY) minY = cy0; if (cy0 > maxY) maxY = cy0;
      }
      if (minX > maxX) return;
      /* «أ»: المسار بيغطي الهمزة والعمود مع بعض — قبل كده كان بيتخطى الهمزة
         فالمسار كان بيبدأ من العمود، والطفل بيتعلم يكتب «ا» مش «أ». */
      var vertical = (maxY - minY) >= (maxX - minX);
      var pts = [];
      var stepPx = Math.max(2, Math.round(dpr * 2));
      /* في كل صف/عمود ممكن يكون فيه أكتر من مقطع (زي نقطة الحرف).
         بنختار المقطع الأقرب للنقطة اللي قبله — فالخط يفضل ماشي على نفس القناة. */
      function runCenters(get, from, to, fixed) {
        var out = [], s0 = -1;
        for (var t = from; t <= to; t++) {
          var on = isCh(get(t, fixed));
          if (on && s0 < 0) s0 = t;
          if ((!on || t === to) && s0 >= 0) {
            var e0 = on ? t : t - 1;
            out.push((s0 + e0) / 2);
            s0 = -1;
          }
        }
        return out;
      }
      var prev = null;
      if (vertical) {
        for (var yy = Math.round(minY * dpr); yy <= Math.round(maxY * dpr); yy += stepPx) {
          var runs = runCenters(function (t, f) { return (f * w + t) * 4; }, Math.round(minX * dpr), Math.round(maxX * dpr), yy);
          if (!runs.length) continue;
          var pick = runs[0];
          if (prev != null) { var bd0 = 1e9; for (var ri = 0; ri < runs.length; ri++) { var dd0 = Math.abs(runs[ri] - prev); if (dd0 < bd0) { bd0 = dd0; pick = runs[ri]; } } }
          prev = pick;
          pts.push({ x: pick / dpr, y: yy / dpr });
        }
      } else {
        for (var xx2 = Math.round(maxX * dpr); xx2 >= Math.round(minX * dpr); xx2 -= stepPx) {
          var runs2 = runCenters(function (t, f) { return (t * w + f) * 4; }, Math.round(minY * dpr), Math.round(maxY * dpr), xx2);
          if (!runs2.length) continue;
          var pick2 = runs2[0];
          if (prev != null) { var bd2 = 1e9; for (var rj = 0; rj < runs2.length; rj++) { var dd2 = Math.abs(runs2[rj] - prev); if (dd2 < bd2) { bd2 = dd2; pick2 = runs2[rj]; } } }
          prev = pick2;
          pts.push({ x: xx2 / dpr, y: pick2 / dpr });
        }
      }
      if (!pts.length) return;
      /* المسار لازم يطابق الحرف النصي في الـDOM بالظبط: نقيس مستطيل نص الـghost ونحوّل المسار عليه */
      try {
        var gb = null;
        if (ghost && ghost.firstChild) {
          var rng = document.createRange(); rng.selectNodeContents(ghost);
          var rr = rng.getBoundingClientRect(), cr = cv.getBoundingClientRect();
          if (rr.width > 0 && rr.height > 0) gb = { x: rr.left - cr.left, y: rr.top - cr.top, w: rr.width, h: rr.height };
        }
        if (gb) {
          var iw = maxX - minX, ih = maxY - minY;
          var sx = (gb.w > 1 && iw > 1) ? gb.w / iw : 1;
          var sy = (gb.h > 1 && ih > 1) ? gb.h / ih : 1;
          for (var q0 = 0; q0 < pts.length; q0++) {
            pts[q0].x = gb.x + (pts[q0].x - minX) * sx;
            pts[q0].y = gb.y + (pts[q0].y - minY) * sy;
          }
          try { cv.setAttribute('data-align', JSON.stringify({ gx: Math.round(gb.x), gy: Math.round(gb.y), gw: Math.round(gb.w), gh: Math.round(gb.h), sx: +sx.toFixed(3), sy: +sy.toFixed(3) })); } catch (eZ) {}
        }
      } catch (eA2) {}
      /* لو محاذاة نص الـghost فشلت: نحاذي المسار على مستطيل حبر الحرف المقيس (data-maskbox) */
      try {
        if (true) {   /* مستطيل حبر الحرف المقيس أدق من مستطيل نص الـghost — بنحاذي عليه دايمًا */
          var mb = (cv.getAttribute('data-maskbox') || '').split(',').map(Number);
          if (mb.length === 4 && mb[2] > mb[0] && mb[3] > mb[1]) {
            var px0 = 1e9, py0 = 1e9, px1 = -1e9, py1 = -1e9;
            for (var qi = 0; qi < pts.length; qi++) {
              if (pts[qi].x < px0) px0 = pts[qi].x;
              if (pts[qi].y < py0) py0 = pts[qi].y;
              if (pts[qi].x > px1) px1 = pts[qi].x;
              if (pts[qi].y > py1) py1 = pts[qi].y;
            }
            /* إزاحة بس — من غير تحجيم: المسار اترسم من نفس الحرف بنفس المقاس،
               فالتحجيم كان بيسحب البيليه على حدود الحبر بدل نصّه */
            var dxq = ((mb[0] + mb[2]) / 2) - ((px0 + px1) / 2);
            var dyq = ((mb[1] + mb[3]) / 2) - ((py0 + py1) / 2);
            for (var qj = 0; qj < pts.length; qj++) {
              pts[qj].x = pts[qj].x + dxq;
              pts[qj].y = pts[qj].y + dyq;
            }
            try { cv.setAttribute('data-align2', mb.join(',')); } catch (eZ2) {}
          }
        }
      } catch (eA3) {}
      /* نقسّم المسار لمقاطع: القوس الأساسي + نقطة الحرف (زي «ب») كل واحد مسار لوحده */
      var segs = [], curSeg = [pts[0]];
      for (var pi = 1; pi < pts.length; pi++) {
        var dxs = pts[pi].x - pts[pi - 1].x, dys = pts[pi].y - pts[pi - 1].y;
        if (Math.sqrt(dxs * dxs + dys * dys) > 45) { segs.push(curSeg); curSeg = []; }
        curSeg.push(pts[pi]);
      }
      if (curSeg.length) segs.push(curSeg);
      segs.sort(function (a, b) { return b.length - a.length; });
      path = [];
      var segInfo = [];
      for (var si = 0; si < segs.length; si++) {
        if (segs[si].length < 2) continue;
        segInfo.push({ from: path.length, to: path.length + segs[si].length - 1, len: segs[si].length });
        path = path.concat(segs[si]);
      }
      if (!path.length) return;
      /* اتجاه الكتابة: نبدأ من أعلى نقطة في المسار (بداية الحرف) — عربي بيتكتب من فوق لتحت */
      try {
        var _top = 0;
        for (var _ti = 1; _ti < path.length; _ti++) if (path[_ti].y < path[_top].y) _top = _ti;
        if (_top > path.length / 2) { path = path.slice().reverse(); }
      } catch (eRv) {}
      /* خرز موزّع على المقاطع بالترتيب (الأساسي الأول وبعده النقطة) */
      var NB = Math.min(14, Math.max(6, Math.round(path.length / 8)));
      var perSeg = [];
      var totalLen = 0;
      for (var q0 = 0; q0 < segInfo.length; q0++) totalLen += segInfo[q0].len;
      for (var q1 = 0; q1 < segInfo.length; q1++) {
        var share = Math.max(2, Math.round(NB * segInfo[q1].len / totalLen));
        perSeg.push(share);
      }
      for (var q2 = 0; q2 < segInfo.length; q2++) {
        var sg = segInfo[q2], cnt = perSeg[q2];
        for (var bq = 0; bq < cnt; bq++) {
          var idx = sg.from + Math.round(bq * (sg.to - sg.from) / Math.max(1, cnt - 1));
          if (idx > sg.to) idx = sg.to;
          beads.push({ x: path[idx].x, y: path[idx].y, pidx: idx, on: false });
        }
      }
      /* أي نقطة بره مستطيل حبر الحرف تتقصّ على الحدود — البيليه ما تطلعش بره الحبر */
      try {
        var _mb = (cv.getAttribute('data-maskbox') || '').split(',').map(Number);
        if (_mb.length === 4 && _mb[2] > _mb[0]) {
          var _cl = function (b) {
            if (b.x < _mb[0]) b.x = _mb[0]; if (b.x > _mb[2]) b.x = _mb[2];
            if (b.y < _mb[1]) b.y = _mb[1]; if (b.y > _mb[3]) b.y = _mb[3];
          };
          for (var _bi = 0; _bi < beads.length; _bi++) _cl(beads[_bi]);
          for (var _pj = 0; _pj < path.length; _pj++) _cl(path[_pj]);
        }
      } catch (eCl) {}
      handle.x = beads[0].x; handle.y = beads[0].y;
      /* بيليه مرشدة بتتحرك على مسار الحرف: بتورّي الطفل يبدأ منين ويروح فين.
         بتختفي أول ما الطفل يحطّ صبعه على اللوحة. */
      try {
        if (beads.length > 2) {
          var gEl = window.__tpBeadEl;
          if (!gEl || !gEl.isConnected || gEl.parentNode !== box) {
            gEl = el('div', 'tp-guide-bead');
            box.appendChild(gEl);
            window.__tpBeadEl = gEl;
          }
          gEl.style.display = '';
          var kf = beads.map(function (b) { return { transform: 'translate(' + Math.round(b.x) + 'px,' + Math.round(b.y) + 'px)' }; });
          kf.push({ transform: 'translate(' + Math.round(beads[0].x) + 'px,' + Math.round(beads[0].y) + 'px)' });
          try { if (window.__tpBeadAnim) window.__tpBeadAnim.cancel(); } catch (eC) {}
          window.__tpBeadAnim = gEl.animate(kf, { duration: Math.max(2200, beads.length * 110), iterations: Infinity, easing: 'linear' });
        }
      } catch (eBead) {}
      try { cv.setAttribute('data-beads', String(beads.length)); cv.setAttribute('data-beadpos', JSON.stringify(beads.map(function(b){return [Math.round(b.x),Math.round(b.y)];}))); cv.setAttribute('data-path', String(path.length)); } catch (eB) {}
    }

    /* أقرب نقطة على المسار */
    function project(x, y) {
      if (path.length < 2) return { x: x, y: y, idx: 0 };
      var best = { x: path[0].x, y: path[0].y, idx: 0 }, bd = 1e18;
      for (var i = 0; i < path.length - 1; i++) {
        var ax = path[i].x, ay = path[i].y, bx = path[i + 1].x, by = path[i + 1].y;
        var vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy;
        var t = len2 ? ((x - ax) * vx + (y - ay) * vy) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        var px = ax + vx * t, py = ay + vy * t;
        var dx = x - px, dy = y - py, dd = dx * dx + dy * dy;
        if (dd < bd) { bd = dd; best = { x: px, y: py, idx: i + 1 }; }
      }
      return best;
    }

    function litCount() { var n = 0; for (var i = 0; i < beads.length; i++) if (beads[i].on) n++; return n; }

    function paint() {
      try {
        ovx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ovx.clearRect(0, 0, W, H);
        /* المسار اللي الطفل بيمشي عليه: خط متقطع فوق الحرف نفسه بنفس شكله */
        if (path.length > 1) {
          ovx.save();
          ovx.beginPath();
          ovx.moveTo(path[0].x, path[0].y);
          for (var pi = 1; pi < path.length; pi++) ovx.lineTo(path[pi].x, path[pi].y);
          ovx.setLineDash([2, 10]);
          ovx.lineWidth = 3;
          ovx.strokeStyle = 'rgba(38,83,75,.45)';
          ovx.stroke();
          ovx.restore();
          /* سهم الاتجاه عند ربع المسار */
          try {
            var ai = Math.min(path.length - 2, Math.max(1, Math.round(path.length * 0.22)));
            var a0 = path[Math.max(0, ai - 3)], a1 = path[Math.min(path.length - 1, ai + 3)];
            var ang = Math.atan2(a1.y - a0.y, a1.x - a0.x);
            ovx.save();
            ovx.translate(a1.x, a1.y); ovx.rotate(ang);
            ovx.beginPath(); ovx.moveTo(0, 0); ovx.lineTo(-11, -6); ovx.lineTo(-11, 6); ovx.closePath();
            ovx.fillStyle = '#E9A62B'; ovx.fill();
            ovx.restore();
          } catch (eA) {}
        }
        /* الخرز اللي عدّى */
        for (var i = 0; i < beads.length; i++) {
          var b = beads[i];
          if (!b.on) continue;
          ovx.beginPath(); ovx.arc(b.x, b.y, 6, 0, Math.PI * 2);
          ovx.fillStyle = LIT; ovx.fill();
        }
        /* الخرزة اللي الطفل بيشدّها: صغيرة وحلقة بس في الأول عشان الهمزة تفضل باينة */
        if (handle.x != null) {
          if (nextIdx === 0) {
            ovx.beginPath(); ovx.arc(handle.x, handle.y, 7, 0, Math.PI * 2);
            ovx.fillStyle = '#E9A62B'; ovx.fill();
          } else {
            ovx.beginPath(); ovx.arc(handle.x, handle.y + 1.5, 12, 0, Math.PI * 2);
            ovx.fillStyle = 'rgba(90,60,30,.16)'; ovx.fill();
            var gr = ovx.createRadialGradient(handle.x - 4, handle.y - 5, 1, handle.x, handle.y, 11);
            gr.addColorStop(0, '#E0B077'); gr.addColorStop(1, BEAD);
            ovx.beginPath(); ovx.arc(handle.x, handle.y, 10, 0, Math.PI * 2);
            ovx.fillStyle = gr; ovx.fill();
            ovx.lineWidth = 2; ovx.strokeStyle = '#8A6236'; ovx.stroke();
          }
        }
      } catch (e) {}
    }

    function advance(x, y) {
      var p = project(x, y);
      handle.x = p.x; handle.y = p.y;
      if (freeDraw) {
        /* النجاح بطول الخط المرسوم: ٢٤٠ بكسل كفاية لطفل ٤ سنين */
        if (_fdX != null) _fdLen += Math.sqrt((p.x - _fdX) * (p.x - _fdX) + (p.y - _fdY) * (p.y - _fdY));
        _fdX = p.x; _fdY = p.y;
        try { cv.setAttribute('data-fdlen', String(Math.round(_fdLen))); } catch (eFL) {}
        paint();
        if (_fdLen >= 240) success();
        return;
      }
      var touched = false;
      /* الخرزة بتتلوّن لما الإيد تعدّي نقطتها على المسار — بغض النظر عن مدى قربها */
      while (nextIdx < beads.length && beads[nextIdx].pidx <= p.idx) { beads[nextIdx].on = true; nextIdx++; touched = true; }
      /* أول خرزة: لو الإيد قربت من بداية المسار */
      if (!touched && nextIdx === 0 && beads.length) {
        var b0 = beads[0], dx0 = b0.x - p.x, dy0 = b0.y - p.y;
        if (dx0 * dx0 + dy0 * dy0 <= 40 * 40) { b0.on = true; nextIdx = 1; touched = true; }
      }
      paint();
      try { cv.setAttribute('data-lit', String(litCount())); } catch (eL) {}
      if (touched) {
        try { if (navigator.vibrate) navigator.vibrate(25); } catch (e1) {}
        try { if (window.Sound && Sound.sfx && Sound.sfx.pop) Sound.sfx.pop(); } catch (e2) {}
      }
      if (beads.length && nextIdx >= beads.length) success();
    }

    function success() {
      if (won) return;
      won = true;
      head.textContent = 'برافو! كتبتها بإيدك';
      /* مفيش كليب مدح هنا: خطوة الكتابة بتنده Praise.after (مدح واحد + الانتقال
         بيستنى نهايته). كان بيطلع كليبين ورا بعض = تداخل. */
      try { wrap.classList.add('tp-won'); } catch (e) {}
      try { if (navigator.vibrate) navigator.vibrate([25, 40, 25]); } catch (e0) {}
      try { if (window.Sound && Sound.sfx && Sound.sfx.win) Sound.sfx.win(); } catch (e3) {}
      /* مفيش نجمة هنا: الكتابة خطوة، والنجمة عند نهاية الدرس. */
      try { if (typeof opts.onWin === 'function') opts.onWin(); } catch (e8) {}
      /* الانتقال تلقائي بعد ثانيتين — مفيش زرار تحت */
      /* ٣٠٠ms بدل ٢٠٠٠: التأخير ده كان بيأخّر صوت المدح ١.٩ث بعد ما الطفل
         يخلص الرسم (المدح نفسه بيستنى نهايته Praise.after). */
      if (opts.onDone) setTimeout(function () { opts.onDone(); }, 300);
    }

    function setup() {
      var r = cv.getBoundingClientRect();
      dpr = Math.max(2, window.devicePixelRatio || 1);
      W = Math.round(r.width); H = Math.round(r.height);
      if (!W || !H) return;      /* الخطوة مخفية لسه — بنستنى تبان */
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ov.width = cv.width; ov.height = cv.height;
      try { setupCover(); } catch (eSC) { drawGuide(); buildPath(); paint(); }
    }
    /* في دروس الأرقام الخطوة بتتركّب وهي مخفية، فكانت بتقيس 0×0 وتفضل كده.
       مراقب حجم + محاولات قصيرة أول ٦ ثواني بيعيدوا التهيئة أول ما تبان. */
    try {
      var _trySetup = function () { try { if (cv.getBoundingClientRect().width > 0 && cv.width < 10) setup(); } catch (eTS) {} };
      /* اللوحة بتتركّب وهي مخفية (كل الخطوات موجودة في الـDOM). أول ما تبان لازم
         setup تشتغل تاني — من غير كده W=0 والمسار ما بيتبنيش والحبر ما بيتسجلش. */
      try { cv.__tpSetup = setup; } catch (eExp) {}
      /* مسار إكمال للتتبع — للمراجعة الآلية بس، ومحمي بعلامة ?qa=1 في الـURL.
         من غير العلامة مفيش window.__gt أصلًا، فالطفل العادي مستحيل يوصله. */
      try {
        if (new URLSearchParams(location.search).has('qa')) {
          window.__gt = {
            complete: function () { try { success(); } catch (e) { return false; } return true; },
            ready: true
          };
        }
      } catch (eQA) {}
      /* الخط لازم يكون محمّل قبل ما نبني المسار من بكسلاته — من غير كده fillText
         بيرسم فاضي والمسار يطلع نقطة واحدة والحبر ما بيتسجلش. */
      try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { try { setup(); } catch (eF) {} }); } catch (eFr) {}
      if (window.ResizeObserver) { var _ro = new ResizeObserver(_trySetup); _ro.observe(cv); }
      var _n = 0, _iv = setInterval(function () { _trySetup(); if (++_n > 240) clearInterval(_iv); }, 250);
      window.addEventListener('resize', _trySetup);
      window.addEventListener('orientationchange', _trySetup);
    } catch (eRsz) {}

    /* ===== وضع التغطية: حبر الطفل بس، والنجاح بنسبة تغطية الحرف ===== */
    var THRESH = 0.50;          /* ٥٠٪ تغطية = نجاح (مقيسة) */
    var TOL = 12;               /* تسامح ١٢px حوالين الحرف */
    var maskA = null, maskCount = 0, samples = [], inkCtx2 = null, cov = 0, lastCovT = 0;
    var ring = null;
    var _fdLen = 0, _fdX = null, _fdY = null;   /* طول الرسم في الوضع الحر */

    function makeRing() {
      try { var old = box.querySelectorAll('.tp-ring'); for (var oi = 0; oi < old.length; oi++) old[oi].parentNode.removeChild(old[oi]); } catch (eR) {}
      ring = el('div', 'tp-ring');
      ring.setAttribute('aria-hidden', 'true');
      box.appendChild(ring);
      setRing(0);
    }
    /* دايرة البداية: كانت مثبتة على top:8px/left:8px (أول الكانفس شمال) بينما
       الرقم الشبح في النص — الطفل يدوّر مكان البداية. بقت على أول نقطة في
       حبر الحرف نفسه (أعلى يمين الحبر، والكتابة العربية من يمين). */
    function placeRing() {
      try {
        if (!ring || !cv) return;
        var mb = (cv.getAttribute('data-maskbox') || '').split(',').map(Number);
        if (mb.length !== 4 || !isFinite(mb[0]) || mb[2] <= mb[0]) return;
        var cr = cv.getBoundingClientRect();
        var pr = ring.offsetParent ? ring.offsetParent.getBoundingClientRect() : cr;
        if (!cr.width || !pr.width) return;
        var size = ring.offsetWidth || 34;
        var left = (cr.left - pr.left) + mb[2] - size;
        var top = (cr.top - pr.top) + mb[1] - 2;
        ring.style.left = Math.round(Math.max(0, left)) + 'px';
        ring.style.top = Math.round(Math.max(0, top)) + 'px';
      } catch (ePR) {}
    }
    function setRing(v) {
      if (!ring) return;
      var pct = Math.max(0, Math.min(100, Math.round(v * 100)));
      ring.style.background = 'conic-gradient(#2F7D6B ' + (pct * 3.6) + 'deg, #EADFC6 0deg)';
      ring.setAttribute('data-cov', String(pct));
    }

    function setupCover() {
      var size = Math.round(Math.min(W * 0.86, H * 0.78));
      /* الحرف النصي: كبير ومتوسّط وباهت */
      if (ghost && opts.guide) {
        ghost.style.font = '700 ' + size + 'px AppArabic,"Noto Naskh Arabic","Tajawal",serif';
        ghost.style.opacity = '0.85';
        ghost.textContent = String(opts.guide);
      }
      /* ماسك الحرف: نفس النص على كانفس مخفي، ثم توسيع ١٢px */
      try {
        var mk = document.createElement('canvas');
        mk.width = cv.width; mk.height = cv.height;
        var mx = mk.getContext('2d');
        mx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mx.font = '700 ' + size + 'px AppArabic,"Noto Naskh Arabic","Tajawal",serif';
        mx.textAlign = 'center'; mx.textBaseline = 'middle';
        mx.fillStyle = '#000';
        mx.fillText(String(opts.guide), W / 2, H / 2);
        /* توسيع بالتسامح */
        var bl = document.createElement('canvas');
        bl.width = cv.width; bl.height = cv.height;
        var bx = bl.getContext('2d');
        try { bx.filter = 'blur(' + Math.round(TOL / 2) + 'px)'; } catch (eF) {}
        bx.drawImage(mk, 0, 0);
        var d = bx.getImageData(0, 0, bl.width, bl.height).data;
        maskA = new Uint8Array(bl.width * bl.height);
        var n = 0, mnx = 1e9, mny = 1e9, mxx = -1, mxy = -1;
        for (var i = 0, j = 0; i < d.length; i += 4, j++) {
          if (d[i + 3] > 24) {
            maskA[j] = 1; n++;
            var px = j % bl.width, py = (j - px) / bl.width;
            if (px < mnx) mnx = px; if (px > mxx) mxx = px;
            if (py < mny) mny = py; if (py > mxy) mxy = py;
          }
        }
        maskCount = n;
        samples = [];
        var step = Math.max(2, Math.round(dpr * 8));
        for (var sy = 0; sy < bl.height; sy += step) {
          for (var sx = 0; sx < bl.width; sx += step) {
            if (maskA[sy * bl.width + sx]) samples.push({ x: sx / dpr, y: sy / dpr });
          }
        }
        try { cv.setAttribute('data-samples', String(samples.length)); } catch (eS2) {}
        try {
          cv.setAttribute('data-mask', String(n));
          if (mxx > 0) cv.setAttribute('data-maskbox', [Math.round(mnx / dpr), Math.round(mny / dpr), Math.round(mxx / dpr), Math.round(mxy / dpr)].join(','));
          if (mxx > 0) placeRing();
        } catch (eM) {}
      } catch (eK) { maskA = null; maskCount = 0; }
      /* كانفس الحبر غير المرئي (للقياس) */
      var ic = document.createElement('canvas');
      ic.width = cv.width; ic.height = cv.height;
      inkCtx2 = ic.getContext('2d', { willReadFrequently: true });
      inkCtx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      inkCtx2.lineWidth = 14; inkCtx2.lineCap = 'round'; inkCtx2.lineJoin = 'round';
      inkCtx2.strokeStyle = 'rgba(233,166,43,1)';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(233,166,43,.9)';
      makeRing();
      /* الماسك بيتحسب قبل ما الدايرة تتولد — فمكانها بيتظبط هنا بعد التوليد */
      placeRing();
      /* مسار الحرف (والبيليه المرشدة) في وضع التغطية كمان — كان بيتبني بس في الوضع القديم */
      try { buildPath(); } catch (eBP) {}
    }

    function hideGuideBead() {
      try {
        if (window.__tpBeadAnim) { window.__tpBeadAnim.cancel(); window.__tpBeadAnim = null; }
        if (window.__tpBeadEl) window.__tpBeadEl.style.display = 'none';
      } catch (eH) {}
    }

    function strokeTo(x, y, first) {
      hideGuideBead();
      if (first) { lastX = x; lastY = y; }
      ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.lineTo(x, y); ctx.stroke();
      inkCtx2.beginPath(); inkCtx2.moveTo(lastX, lastY); inkCtx2.lineTo(x, y); inkCtx2.stroke();
      lastX = x; lastY = y;
    }
    var lastX = 0, lastY = 0;

    function measure() {
      if (!samples.length) return 0;
      try {
        var w = cv.width, h = cv.height;
        var d = inkCtx2.getImageData(0, 0, w, h).data;
        var R = Math.round(dpr * 12);
        var hit = 0;
        for (var si = 0; si < samples.length; si++) {
          var cx = Math.round(samples[si].x * dpr), cy = Math.round(samples[si].y * dpr);
          var found = false;
          for (var yy = cy - R; yy <= cy + R && !found; yy += 2) {
            if (yy < 0 || yy >= h) continue;
            var row = yy * w;
            for (var xx = cx - R; xx <= cx + R; xx += 2) {
              if (xx < 0 || xx >= w) continue;
              if (d[(row + xx) * 4 + 3] > 20) { found = true; break; }
            }
          }
          if (found) hit++;
        }
        cov = hit / samples.length;
        try { window.__tp = { samples: samples.length, maskCount: maskCount, hit: hit, cov: cov, THRESH: THRESH }; } catch (eD) {}
        try { cv.setAttribute('data-cov', String(Math.round(cov * 100))); } catch (eC) {}
        setRing(cov);
        return cov;
      } catch (e) { return 0; }
    }

    function pos(e) {
      var r = cv.getBoundingClientRect();
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }
    var dragging = false;
    function begin(e) {
      /* بعد النجاح الطفل لسه يقدر يرسم — كان won بيقفل اللوحة للأبد */
      e.preventDefault();
      dragging = true;
      var p = pos(e);
      strokeTo(p.x, p.y, true);
      measure();
    }
    function move(e) {
      if (!dragging) return;
      e.preventDefault();
      var p = pos(e);
      if (freeDraw) {
        /* كتابة حرة: النجاح بطول الخط المرسوم (٢٤٠ بكسل) — مفيش حبر يتقاس */
        _fdLen += Math.sqrt((p.x - lastX) * (p.x - lastX) + (p.y - lastY) * (p.y - lastY));
        try { cv.setAttribute('data-fdlen', String(Math.round(_fdLen))); } catch (eFD2) {}
      }
      strokeTo(p.x, p.y, false);
      if (freeDraw && !fired && _fdLen >= 240) { fired = true; try { success(); } catch (eFS) {} }
      var now = Date.now();
      if (now - lastCovT > 120) {
        lastCovT = now;
        var c2 = measure();
        /* الإكمال مايتعلّقش بـtouchend: لو التغطية وصلت، الخطوة تخلص على طول */
        if (c2 >= THRESH && !fired) { fired = true; try { success(); } catch (eS2) {} }
      }
    }
    function end(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (!dragging) return;
      dragging = false;
      var c = measure();
      /* success() نفسها بتقفل بـ won — فماينفعش نحط won هنا قبلها وإلا ترجع فورًا */
      if (c >= THRESH && !fired) { fired = true; try { success(); } catch (eS) {} }
      /* محاولة ناقصة = الطفل رفع إيده قبل ما يكمّل المسار (مفيش نجاح) */
      try { if (!won && !fired) tpIncomplete(); } catch (eInc) {}
    }

    cv.addEventListener('touchstart', begin, { passive: false });
    cv.addEventListener('touchmove', move, { passive: false });
    cv.addEventListener('touchend', end, { passive: false });
    cv.addEventListener('touchcancel', end, { passive: false });
    cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') begin(e); });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') move(e); });
    cv.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') end(e); });

    /* الكانفس بيتقاس وهو مخفي = 0×0 — بنعيد القياس أول ما يبقى له مساحة حقيقية */
    wrap.__fit = function () { try { setup(); } catch (e) {} };
    try {
      if (window.ResizeObserver) {
        var _ro = new ResizeObserver(function () {
          var r = cv.getBoundingClientRect();
          if (r.width > 4 && r.height > 4 && (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 2)) setup();
        });
        _ro.observe(box);
      }
    } catch (eRo) {}
    setTimeout(function () { setup(); }, 30);
    setTimeout(function () { if (!path.length) setup(); }, 220);
    setTimeout(function () { if (!path.length) setup(); }, 700);
    window.addEventListener('resize', function () { setTimeout(setup, 60); });

    /* مخرج للطفل اللي مش قادر يرسم: بعد ٣ محاولات ناقصة يظهر «كمّل من غير رسم».
       نفس منطق «قلتها ✓» في خطوة النطق: المخرج موجود، بس مش بديل عن النجاح —
       من غيره مفيش نجمة، والرسم الكامل هو اللي بيديها. */
    var tpTries = 0;
    var tpSkip = el('button', 'btn ghost sm tp-skip', 'كمّل من غير رسم ←');
    tpSkip.type = 'button';
    tpSkip.id = 'tpSkipBtn';
    tpSkip.setAttribute('data-testid', 'tpSkipBtn');
    tpSkip.style.display = 'none';
    tpSkip.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      tpSkip.style.display = 'none';
      try { cv.setAttribute('data-skipped', '1'); } catch (eSk1) {}
      try { cv.setAttribute('data-progress', '100'); } catch (eSk1b) {}
      try { var _sw2 = document.querySelector('.steps'); if (_sw2 && _sw2.__refresh) _sw2.__refresh(); } catch (eRf2) {}
      try { cv.setAttribute('data-traced', '0'); } catch (eSk2) {}
      try { window.__writeSkipped = { lesson: opts.guide || 'free', tries: tpTries }; } catch (eSk3) {}
      if (typeof opts.onSkip === 'function') { try { opts.onSkip(); } catch (eSk4) {} }
      /* التقدّم من غير success(): مفيش نجمة ومفيش «برافو كتبتها» */
      if (opts.onDone) setTimeout(function () { try { opts.onDone(); } catch (eSk5) {} }, 0);
    };
    wrap.appendChild(tpSkip);
    function tpIncomplete() {
      if (won) return;
      tpTries++;
      try { wrap.setAttribute('data-tries', String(tpTries)); } catch (eTr) {}
      if (tpTries >= 3) tpSkip.style.display = '';
    }
    wrap.__tpSkip = tpSkip;
    return wrap;
  }

  window.TracePad = TracePad;
})();
