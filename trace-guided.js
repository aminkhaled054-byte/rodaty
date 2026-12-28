/* عالم حمزة — الوضع المُوجَّه لتتبّع الحرف (زي شاطر، بهويتنا).
   الطفل بيمسك سهم أخضر من أول الخطوة ويمشي وراه. تقدّم للأمام بس، تسامح واسع،
   مفيش فشل ولا أحمر ولا تصفير. النجمة والاحتفال في الآخر.
   البيانات: نفس جدول STROKES بتاع letter-trace.js في مربع ١٠٠×١٠٠ (بيتصدّر كـwindow.LT_STROKES).
   مفيش صوت مولّد: أصوات التطبيق المسجّلة بس. */
(function () {
  'use strict';

  var U = 100;                 /* مربع الوحدات */
  var LANE = 12.5, LANE_EDGE = 14.6;   /* زي شاطر: لين ٣٠px وحافة ٣٥px في مربع ٢٤٠ */
  var GRAB = 19, ADV = 20, RELEASE = 33, LOOKAHEAD = 12, DONE_REM = 4;
  var DOT_R = 19, DOT_TRAVEL = 4, DOT_MS = 600;
  var HINT_MS = 4000;
  var COLORS = ['#D97B5A', '#5A9BD9', '#7FA65A', '#C98A3F', '#8A6FB0', '#3FA34D'];   /* حبر شاطر #D97B5A أول واحد */

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function d2(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1]; return Math.sqrt(dx * dx + dy * dy); }

  /* يدمج المقاطع المتصلة في نفس الخط في ضربة واحدة فيزيائية (زي «د»: قوس + خط + خط) */
  function mergeStrokes(list, gapMax) {
    var GAP = (gapMax == null) ? 3 : gapMax;
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s || !s.length) continue;
      var isDot = s.length <= 2 && d2(s[0], s[s.length - 1]) < 0.6;
      if (isDot) { out.push({ dot: s[0] }); continue; }
      var pts = s.slice();
      /* لو المقطع اللي قبله مش نقطة وبيوصل بيه — نلزقهم */
      if (out.length && !out[out.length - 1].dot && d2(out[out.length - 1].pts[out[out.length - 1].pts.length - 1], pts[0]) <= GAP) {
        out[out.length - 1].pts = out[out.length - 1].pts.concat(pts.slice(1));
      } else {
        out.push({ pts: pts });
      }
    }
    return out;
  }

  /* يحوّل نقاط المسار لجدول مسافات تراكمية */
  function prep(strokes) {
    strokes.forEach(function (s) {
      if (s.dot) { s.len = 14; s.cum = [0, 14]; return; }
      var cum = [0];
      for (var i = 1; i < s.pts.length; i++) cum.push(cum[i - 1] + d2(s.pts[i], s.pts[i - 1]));
      s.cum = cum; s.len = cum[cum.length - 1] || 1;
    });
    return strokes;
  }


  /* ===== الأرقام ٠–٩ (مربع ١٠٠×١٠٠، مرتبة من فوق لتحت) =====
     مسار الرقم مش شكله الحقيقي، فبنحط الرقم بخط نسخ فاتح تحت المسار كمرجع للعين. */
  function arcD(cx, cy, r, a0, a1, n) {
    n = n || 24; var out = [];
    for (var i = 0; i <= n; i++) {
      var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  function lnD(x1, y1, x2, y2, n) {
    n = n || 12; var out = [];
    for (var i = 0; i <= n; i++) out.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]);
    return out;
  }
  var DIGIT_STROKES = {
    '\u0660': [arcD(50, 50, 16, 20, 340, 26)],                                  /* ٠ */
    '\u0661': [lnD(50, 22, 50, 78, 16)],                                        /* ١ */
    '\u0662': [lnD(32, 42, 50, 76, 10).concat(lnD(50, 76, 68, 42, 10).slice(1))], /* ٢ */
    '\u0663': [lnD(28, 72, 38, 40, 8).concat(lnD(38, 40, 50, 72, 8).slice(1)),
                lnD(50, 72, 62, 40, 8).concat(lnD(62, 40, 74, 72, 8).slice(1))],  /* ٣ */
    '\u0664': [arcD(54, 46, 15, 300, 60, 16), lnD(44, 62, 64, 62, 8)],          /* ٤ */
    '\u0665': [arcD(50, 50, 14, 0, 360, 26)],                                   /* ٥ */
    '\u0666': [lnD(34, 34, 62, 34, 10).concat(lnD(62, 34, 48, 76, 10).slice(1))], /* ٦ */
    '\u0667': [lnD(30, 40, 50, 74, 10).concat(lnD(50, 74, 70, 40, 10).slice(1))], /* ٧ */
    '\u0668': [lnD(30, 70, 50, 36, 10).concat(lnD(50, 36, 70, 70, 10).slice(1))], /* ٨ */
    '\u0669': [arcD(46, 42, 14, 0, 360, 24), lnD(60, 42, 60, 76, 10)]           /* ٩ */
  };
  var AR_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function toLatin(ch) { var i = AR_DIGITS.indexOf(ch); return i >= 0 ? String(i) : null; }

  function GuidedTrace(opts) {
    opts = opts || {};
    var table = window.LT_STROKES || (window.LetterTrace && window.LetterTrace.strokes) || {};
    var gch = String(opts.guide || '');
    var latin = toLatin(gch);
    var isDigit = latin !== null;
    /* الأرقام من جدول الأرقام الأول — جدول الحروف فيه مدخلات بتشوّه شكل الرقم (١ كان بيطلع منحني) */
    /* مسارات شاطر (STROKES) مرجع كمان — الحروف اللي مش في جدول letter-trace */
    var raw = (isDigit ? DIGIT_STROKES[gch] : null) || table[gch] || (window.STROKES && window.STROKES[gch]) || null;
    var wrap = el('div', 'gt-card');
    if (!raw) {
      wrap.appendChild(el('div', 'gt-missing', 'مفيش بيانات للرسم ده'));
      return wrap;
    }
    /* مسارات شاطر جاهزة ومفصولة: مفيش دمج (كان بيحوّل «س» من ٤ ضربات لـ٣) */
    var strokes = prep(mergeStrokes(raw, -1));
    var totalW = strokes.reduce(function (a, s) { return a + s.len; }, 0);

    var bar = el('div', 'gt-bar');
    var barFill = el('i', 'gt-bar-fill');
    bar.appendChild(barFill);
    var stage = el('div', 'gt-stage');
    var cv = document.createElement('canvas');
    cv.className = 'gt-canvas';
    cv.setAttribute('data-testid', 'guidedCanvas');
    stage.appendChild(cv);
    var head = el('div', 'gt-head', opts.title || 'علّم الحرف بإيدك');
    wrap.appendChild(head);
    wrap.appendChild(stage);
    wrap.appendChild(bar);

    var ctx = cv.getContext('2d');
    var dpr = 1, S = 0, box = 0, ox = 0, oy = 0;
    var si = 0, idx = 0, grab = false, hinted = false, won = false;
    var lastPt = null, downAt = 0, downPt = null, travelled = 0, hintTimer = null, dotPending = false;
    var ALEF_FAMILY = 'اأإآٱ';
    var gch0 = (opts.guide || '');
    var color = ALEF_FAMILY.indexOf(gch0) >= 0 ? '#D97B5A' : COLORS[gch0.charCodeAt(0) % COLORS.length];
    /* الهمزة/المدّة = آخر ضربة في الحروف دي، وبتتاخد بدوسة زي النقطة (مش سحب) */
    /* الهمزة/المدّة ضربة سحب كاملة زي العمود — مفيش «دوسة = خلصت» */

    /* حدود الحرف كلها — بنكبّر ونوسّط عشان الحرف يملأ الصندوق بدل ما يبقى صغير على جنب */
    var B = (function () {
      var mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
      strokes.forEach(function (s2) {
        var arr = s2.dot ? [s2.dot] : s2.pts;
        arr.forEach(function (p2) {
          if (p2[0] < mnx) mnx = p2[0]; if (p2[0] > mxx) mxx = p2[0];
          if (p2[1] < mny) mny = p2[1]; if (p2[1] > mxy) mxy = p2[1];
        });
      });
      if (mnx > mxx) return { x: 0, y: 0, w: U, h: U };
      var w = Math.max(1, mxx - mnx), h = Math.max(1, mxy - mny);
      return { x: mnx, y: mny, w: w, h: h };
    })();
    var kFit = 1, fx = 0, fy = 0;
    function computeFit() {
      /* هامش ١٢٪ حوالين الحرف، ونسبة واحدة عشان الشكل ما يتلوّاش */
      var fill = 0.98;   /* الحرف يملأ مربعه ٩٨٪ زي شاطر */
      var inkPad = box * 0.10;   /* نص عرض الحبر من كل ناحية — القياس على الحبر الظاهر مش على المسار */
      kFit = Math.min((box * fill - inkPad) / B.w, (box * fill - inkPad) / B.h);
      fx = ox + (box - B.w * kFit) / 2 - B.x * kFit;
      fy = oy + (box - B.h * kFit) / 2 - B.y * kFit;
    }
    function u2p(p) { return [fx + p[0] * kFit, fy + p[1] * kFit]; }
    /* تفتيح/تغميق لون — للعمق بتاع الحبر */
    function shade(hex, amt) {
      var h = hex.replace('#', '');
      var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
      else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
      function hx(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
      return '#' + hx(r) + hx(g) + hx(b);
    }
    function inkPaint() {
      var y0 = u2p([0, B.y])[1], y1 = u2p([0, B.y + B.h])[1];
      var g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, shade(color, 0.22)); g.addColorStop(0.5, color); g.addColorStop(1, shade(color, -0.16));
      return g;
    }
    function lanePaint() {
      var y0 = u2p([0, B.y])[1], y1 = u2p([0, B.y + B.h])[1];
      var g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#EFE2C9'); g.addColorStop(0.35, '#FFFCF4'); g.addColorStop(1, '#F7EEDD');
      return g;
    }
    function unit(px) { return px / kFit; }
    /* التسامحات نسبية من طول الضربة — مش ثابتة، عشان الحروف العريضة (س/ش/ص) تشتغل زي الضيقة */
    function gapOf(st) { return (st.len || 1) / Math.max(1, (st.pts ? st.pts.length : 1) - 1); }
    function tolGrab(st) { return Math.max(GRAB, (st.len || 0) * 0.15, gapOf(st) * 1.5); }
    function tolAdv(st) { return Math.max(ADV, (st.len || 0) * 0.12, gapOf(st) * 1.5); }
    function tolRel(st) { return Math.max(RELEASE, (st.len || 0) * 0.25, gapOf(st) * 2.5); }
    function tolDone(st) { return Math.max(DONE_REM, (st.len || 0) * 0.04); }
    function tolLook(st) { return Math.max(LOOKAHEAD, (st.len || 0) / Math.max(1, (st.pts ? st.pts.length : 1) - 1) * 3); }

    function fit() {
      /* المربع بيتظبط على المساحة المتاحة فعلاً — عشان ما يتقطعش في الشاشات القصيرة */
      var r0 = stage.getBoundingClientRect();
      var wrapTop = wrap.getBoundingClientRect().top;
      var headH = head.offsetHeight || 0, barH = bar.offsetHeight || 0;
      var foot = document.querySelector('.steps-foot');
      var tabs = document.getElementById('tabs');
      var limit = foot ? foot.getBoundingClientRect().top
        : (tabs ? tabs.getBoundingClientRect().top : window.innerHeight);
      var modeBtn = wrap.querySelector('.write-mode');
      var modeH = modeBtn ? modeBtn.offsetHeight + 10 : 0;   /* زر «ارسم لوحدي» بيلزم مساحته */
      /* الأزرار والتلميح تحت الكارت بيلزموا مساحتهم — من غيرهم الكارت بيدفعهم تحت التاب بار */
      var scr = wrap.closest('.screen');
      var actEl = scr ? scr.querySelector('.actions') : null;
      var hintEl2 = scr ? scr.querySelector('.trace-hint') : null;
      var actH = actEl ? actEl.getBoundingClientRect().height + 14 : 46;
      var hintH = hintEl2 ? hintEl2.getBoundingClientRect().height + 10 : 0;
      /* ٢٦px زيادة: نجمة المساعد ثابتة تحت شمال وبتغطي آخر زرار لو الأزرار نزلت عليها */
      var avail = Math.floor(limit - wrapTop - headH - barH - Math.max(46, actH) - hintH - modeH - 26);
      /* العرض من الكارت نفسه (مش من الستيدج) — الستيدج بيلتقط قياس قبل ما اللّيأوت يستقر */
      var wr0 = wrap.getBoundingClientRect();
      var availW = Math.max(110, Math.min(wr0.width || r0.width || 300, avail || 300));
      var side = availW;
      if (Math.abs((parseFloat(stage.style.height) || 0) - side) > 1 || !stage.style.height) {
        stage.style.height = side + 'px';
        stage.style.maxWidth = side + 'px';
      }
      var r = stage.getBoundingClientRect();
      dpr = Math.max(2, window.devicePixelRatio || 1);
      S = Math.round(Math.min(r.width || side, r.height || side) || 300);
      box = S * 0.96;   /* مربع الحرف ٩٦٪ من الكانفس ومتوسّط رأسيًا */
      ox = (S - box) / 2; oy = (S - box) / 2;
      computeFit();
      /* كانفس مربّع بالظبط — الحرف ما يبقاش مزحوط لفوق أو لتحت */
      cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
      cv.style.width = S + 'px'; cv.style.height = S + 'px';
      stage.style.height = S + 'px'; stage.style.maxWidth = S + 'px';
      draw();
    }

    var inkDotsCache = null;
    var GD = null;
    function loadDots() {
      if (window.__GLYPHDOTS) { GD = window.__GLYPHDOTS; return Promise.resolve(GD); }
      if (dotsTried) return Promise.resolve(null);
      dotsTried = true;
      return fetch('assets/glyph-dots.json').then(function (r) { return r.json(); })
        .then(function (j) { window.__GLYPHDOTS = j; GD = j; return j; }).catch(function () { return null; });
    }
    /* نقاط التتبع من الملف — مفيش حساب في الرانتايم ولا قناع */
    function dotsFor(ch) {
      if (!GD) return null;
      var L = GD[ch] || GD['أ'];
      return (L && L.length) ? L : null;
    }
    /* نقاط التتبع على محور الحبر: لكل جزء، منتصف الحبر في كل صف */
    function inkDots() {
      if (inkDotsCache) return inkDotsCache;
      if (!glyphMask || !glyphMask.ink) return null;
      var m = glyphMask, SZ = m.size, k = glyphK || 1;
      var ps = TraceInk.parts(m) || [];
      ps.sort(function (a, b) { return a.cy - b.cy; });
      var step = Math.max(6, Math.round(SZ * 0.035)), out = [];
      ps.forEach(function (p) {
        var pts = [];
        for (var y = p.y0; y <= p.y1; y += step) {
          var sum = 0, n = 0;
          for (var x = p.x0; x <= p.x1; x++) { if (m.m[y * SZ + x]) { sum += x; n++; } }
          if (n > 2) pts.push([sum / n / k, y / k]);
        }
        if (!pts.length) pts.push([p.cx / k, p.cy / k]);
        out.push(pts);
      });
      inkDotsCache = out;
      return out;
    }

    var inkPts = [], moveT = 0;
    /* السحب الموجّه: الطفل بيسحب النقطة على مسارها بالترتيب */
    var gPath = null, gIdx = 0, gPassed = [];
    function buildGuide() {
      try { window.__gch = gch; } catch (eG0) {}
      /* ===== مسارات شاطر (strokes-shater.js) — المرجع، مربع ٠..١٠٠ ===== */
      try {
        var SH = window.STROKES && window.STROKES[gch];
        if (SH && SH.length && typeof strokePoints === 'function') {
          var bx = S * 0.86, off = (S - bx) / 2, kk = bx / 100, flat2 = [];
          window.__guideSrc = 'shater';
          SH.forEach(function (s, ci) {
            var r = strokePoints(s);
            if (r.dot) {
              /* النقطة = نقطة واحدة في المركز (مش دايرة نقط) */
              var dcx = off + r.pts[0][0] * kk, dcy = off + r.pts[0][1] * kk;
              flat2.push({ p: [dcx, dcy], c: ci, dot: true });
            } else {
              r.pts.forEach(function (q) { flat2.push({ p: [off + q[0] * kk, off + q[1] * kk], c: ci }); });
            }
          });
          if (flat2.length > 1) { gPath = flat2; gIdx = 0; gPassed = []; buildStrokeRanges(); publishIdx(); window.__guide = flat2; return flat2; }
        }
      } catch (eSh) {}
      window.__guideSrc = 'font';
      var gm = glyphGeom(gch, box * 0.92), comps = dotsFor(gch);
      if (!gm || !comps) return null;
      var flat = [], comp = [];
      comps.forEach(function (c, ci) {
        comp.push(ci);
        /* جزء النقطة: مستقيم رفيع قصير ⇒ يتحوّل دايرة مجرى (مفيش وصلة ولا خط) */
        try {
          var px = c.pts.map(function (q) { return q[0]; }), py = c.pts.map(function (q) { return q[1]; });
          var w = Math.max.apply(null, px) - Math.min.apply(null, px);
          var h = Math.max.apply(null, py) - Math.min.apply(null, py);
          var mx = Math.max(w, h), mn = Math.min(w, h);
          if (mx > 0 && mn < mx * 0.15 && mx < 140) {
            /* وصلة/نقطة لسه مش متحفّرة: نقطة واحدة بس — مفيش شريط ومفيش fill برّه الحرف */
            c = { pts: [c.pts[c.pts.length - 1]] };
          }
        } catch (eDot) {}
        c.pts.forEach(function (q) {
          flat.push({ p: [S / 2 + gm.k * (q[0] - gm.cx), S / 2 - gm.k * (q[1] - gm.cy)], c: ci });
        });
      });
      gPath = flat; gIdx = 0; gPassed = []; buildStrokeRanges(); publishIdx(); window.__guide = flat;
      return flat;
    }
    var _lastGuideP = null, _prevGuideP = null;
    /* ===== v1044: كاتب واحد للـgIdx + v1048: إلزام الكتابة داخل المجرى فقط ===== */
    var gStrokes = [], curStroke = 0;
    var _inGroove = false, _outFlashUntil = 0;
    function isHamzaComp(ci) {
      return ('\u0623\u0625\u0622'.indexOf(gch) >= 0 && String(ci) === '0');
    }
    function grooveHalfW(ci) {
      var gw0 = Math.max(10, S * 0.085);
      return (isHamzaComp(ci) ? gw0 * 0.62 : gw0) * 0.5;
    }
    function distToStroke(p, st) {
      if (!p || !st || !gPath || !gPath.length) return 1e9;
      if (st.from >= st.to) {
        var q0 = gPath[st.from].p;
        return Math.hypot(p[0] - q0[0], p[1] - q0[1]);
      }
      var bestD = 1e9;
      for (var k = st.from; k < st.to; k++) {
        var d = segDistPt(p, gPath[k].p, gPath[k + 1].p);
        if (d < bestD) bestD = d;
      }
      return bestD;
    }
    function grooveTol(ci, mult) {
      return Math.max(9, grooveHalfW(ci) * (mult || 1.15));
    }
    function isInsideCurrentGroove(p, mult) {
      var st = gStrokes[curStroke];
      if (!st) return false;
      return distToStroke(p, st) <= grooveTol(st.c, mult || 1.2);
    }
    function buildStrokeRanges() {
      gStrokes = []; curStroke = 0;
      if (!gPath || !gPath.length) return;
      var from = 0, cur = gPath[0].c;
      for (var i = 1; i < gPath.length; i++) {
        if (gPath[i].c !== cur) { gStrokes.push({ c: cur, from: from, to: i - 1 }); from = i; cur = gPath[i].c; }
      }
      gStrokes.push({ c: cur, from: from, to: gPath.length - 1 });
    }
    function strokeEnd() { var st = gStrokes[curStroke]; return st ? st.to : (gPath ? gPath.length - 1 : 0); }
    function publishIdx() {
      try { window.__gIdx = gIdx; window.__gStroke = curStroke; window.__gLimit = strokeEnd(); window.__gStrokes = gStrokes.length; } catch (eP) {}
    }
    function segDistPt(q, a, b) {
      var vx = b[0] - a[0], vy = b[1] - a[1];
      var wx = q[0] - a[0], wy = q[1] - a[1];
      var L2 = vx * vx + vy * vy;
      var tt = L2 > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / L2)) : 0;
      return Math.hypot(q[0] - (a[0] + vx * tt), q[1] - (a[1] + vy * tt));
    }
    /* v1044: كاتب واحد للفهرس. بيتقدم بالنقط اللي الإصبع عدّاها فعلًا
       (على القطعة بين آخر نقطتين) — مش بالنقط اللي بعيدة عنه بمسامحة،
       وده اللي كان بيخلي الفهرس يسبق الإصبع ويقف مكانه. */
    function advanceIndex(p, tol, confirmOnly, prevP) {
      if (!gPath || !gStrokes.length) return false;
      if (confirmOnly) { publishIdx(); return false; }
      var moved = false;
      for (var guard = 0; guard < 400; guard++) {
        var st = gStrokes[curStroke];
        if (!st) break;
        if (gIdx > st.to) {
          if (curStroke < gStrokes.length - 1) { curStroke++; continue; }
          break;
        }
        var q = gPath[gIdx].p;
        var hit = Math.hypot(p[0] - q[0], p[1] - q[1]) <= tol;
        if (!hit && prevP) hit = segDistPt(q, prevP, p) <= tol;
        if (hit) { gPassed.push(q); gIdx++; moved = true; }
        else break;
      }
      if (gStrokes[curStroke] && gIdx > gStrokes[curStroke].to && curStroke < gStrokes.length - 1) curStroke++;
      publishIdx();
      return moved;
    }
    /* ===== v993: تشابه الشكل — الحبر بيتقارن بالمسار، مش انحراف كل واحد لوحده.
       resample ٣٢ نقطة + تطبيع (مركز/مقياس) + متوسط المسافة. ===== */
    var _trail = [], _trailDev = 0, _trailChord = 0, _pathDev = 0, _guideFor = null, _guideStroke = -1;
    var _raw = [], _lastAdvPt = null, _rawSi = -1;
    function resample(pts, n) {
      if (!pts || pts.length < 2) return null;
      var segs = [], L = 0, i;
      for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
      if (L < 1) return null;
      var out = [[pts[0][0], pts[0][1]]], step = L / (n - 1), acc = 0, j = 0, need = step;
      while (out.length < n && j < segs.length) {
        var s = segs[j];
        if (acc + s >= need) {
          var tt = (need - acc) / s, a = pts[j], b = pts[j + 1];
          out.push([a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt]);
          need += step;
        } else { acc += s; j++; }
      }
      while (out.length < n) out.push([pts[pts.length - 1][0], pts[pts.length - 1][1]]);
      return out;
    }
    function normalize(pts) {
      var n = pts.length, mx = 0, my = 0, i;
      for (i = 0; i < n; i++) { mx += pts[i][0]; my += pts[i][1]; }
      mx /= n; my /= n;
      var q = [], R = 0;
      for (i = 0; i < n; i++) { var x = pts[i][0] - mx, y = pts[i][1] - my; q.push([x, y]); R = Math.max(R, Math.hypot(x, y)); }
      if (R < 1) return null;
      for (i = 0; i < n; i++) { q[i][0] /= R; q[i][1] /= R; }
      return q;
    }
    /* متوسط المسافة بين شكلين مطبّعين. -1 لو مش ممكن القياس. */
    function shapeDist(a, b) {
      var A = resample(a, 32), B = resample(b, 32);
      if (!A || !B) return -1;
      var NA = normalize(A), NB = normalize(B);
      if (!NA || !NB) return -1;
      var s = 0;
      for (var i = 0; i < 32; i++) s += Math.hypot(NA[i][0] - NB[i][0], NA[i][1] - NB[i][1]);
      return s / 32;
    }
    function chordDev(pts) {
      if (!pts || pts.length < 3) return 0;
      var a = pts[0], b = pts[pts.length - 1];
      var cx = b[0] - a[0], cy = b[1] - a[1], cl = Math.sqrt(cx * cx + cy * cy);
      if (cl < 1) return 0;
      var mx = 0;
      for (var i = 1; i < pts.length - 1; i++) {
        var d = Math.abs((pts[i][0] - a[0]) * cy - (pts[i][1] - a[1]) * cx) / cl;
        if (d > mx) mx = d;
      }
      return mx / cl;
    }
    function strokePath() {
      var cur = [];
      (gPath || []).forEach(function (g) { if (g.c === si) cur.push(g.p); });
      return cur.length >= 3 ? cur : null;
    }
    /* المرجع: انحراف الشوط الحالي — للتقرير بس، مش بوابة */
    function refDev() {
      try { var cur = strokePath(); _pathDev = cur ? chordDev(cur) : 0; } catch (eRD) { _pathDev = 0; }
      return _pathDev;
    }
    /* مسار الحرف بيتصفّر لما الحرف يتغيّر (كان بيفضل من الدرس اللي قبله) */
    function ensureGuideFor(ch) {
      if (_guideFor === ch && gPath) return;
      _guideFor = ch; gPath = null; gIdx = 0; gPassed = [];
      _raw = []; _lastAdvPt = null; _rawSi = -1; _trail = []; _trailChord = 0; _trailDev = 0; _pathDev = 0;
      try { buildGuide(); } catch (eEG) {}
    }
    function resetTrail() { _trail = []; _trailDev = 0; _trailChord = 0; }
    /* البوابة: الشكل. بترجع true لو الحبر مش شبه المسار ⇒ مفيش تقدّم. */
    var _sdLast = -1;
    function inkBlocks() {
      try {
        ensureGuideFor(gch);
        var cur = strokePath();
        if (!cur) return false;
        var pd = chordDev(cur); _pathDev = pd;
        if (!_raw || _raw.length < 5) return false;
        var a = _raw[0], b = _raw[_raw.length - 1];
        var ch = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (ch < Math.max(45, S * 0.28)) return false;   /* شوط قصير/دوسة: مفيش حكم */
        var sd = shapeDist(_raw, cur);
        if (sd < 0) return false;
        _sdLast = sd;
        try { window.__inkShape = { sd: +sd.toFixed(3), pd: +pd.toFixed(3), ch: Math.round(ch), g: gch, n: _raw.length }; } catch (eIS) {}
        return sd > 0.20;                                 /* عتبة التشابه */
      } catch (eIB) { return false; }
    }
    function guideStep(p) {
      if (!gPath) buildGuide();
      if (!gPath) return false;
      /* v1048: إلزام الكتابة داخل عرض المجرى فقط — السماحية بقت على قد المجرى مش ضعفه */
      ensureGuideFor(gch);
      var _stCur = gStrokes[curStroke];
      var tol = _stCur ? grooveTol(_stCur.c, 1.15) : Math.max(10, S * 0.048);
      var moved = false;
      var lastGp = _lastGuideP; _lastGuideP = p;
      var _strokeBefore = curStroke;
      try {
        /* v1044: مسار الانحراف بيتصفّر مع كل ضربة — كان بيتحسب من أول الحرف كله
           فحبر الضربة التانية كان بيتقارن بمسارها لوحدها ويفشل، والفهرس يتجمّد */
        if (_guideStroke !== curStroke) { _guideStroke = curStroke; resetTrail(); _prevGuideP = null; }
        _trail.push(p);
        var a0 = _trail[0];
        _trailChord = Math.hypot(p[0] - a0[0], p[1] - a0[1]);
        if (_trail.length > 3) _trailDev = chordDev(_trail);
        /* v1050: في وضع المجرى (shater)، البوابة الهندسية الصارمة (isInsideCurrentGroove +
           advanceIndex المتسلسل نقطة بنقطة) تمنع أي خروج عن المجرى أو شخبطة.
           مقارنة جزء من الشوط (_trail) بالشوط الكامل (_c0) كانت تجمّد الحروف المنحنية
           (ب، ت، د، س، ن...) في منتصف الكتابة حتى لو الطفل يمشي بالملّي وسط المجرى. */
        if (window.__guideSrc !== 'shater' && _trail.length >= 5 && _trailChord >= Math.max(45, S * 0.28)) {
          var _c0 = strokePath();
          if (_c0) { var _s0 = shapeDist(_trail, _c0); if (_s0 > 0.20) return false; }
        }
      } catch (eDev) {}
      var _prevP = _prevGuideP; _prevGuideP = p;
      moved = advanceIndex(p, tol, false, _prevP);
      /* لو الضربة خلصت وانتقلنا للضربة التالية: نفك الالتصاق عشان الطفل يبدأ الضربة الجديدة من جوه مجراها */
      if (curStroke !== _strokeBefore) { _inGroove = false; _prevGuideP = null; }
      return moved;
    }            /* نقاط إصبع الطفل بنفس إحداثيات الكانفس */
    var glyphCv = null, glyphMask = null;
    /* الحرف نفسه على طبقة منفصلة → القناع منها. هندسة واحدة، مفيش تحويلات. */

    /* ===== الحرف من مسار SVG مستخرج من الخط — مفيش نص في الرانتايم ===== */
    var GL = null;
    var glyphTried = false, dotsTried = false;
    function loadGlyphs() {
      if (window.__GLYPHS) { GL = window.__GLYPHS; return Promise.resolve(GL); }
      if (glyphTried) return Promise.resolve(null);   /* محاولة واحدة بس — منع لوب رسم */
      glyphTried = true;
      return fetch('assets/glyph-paths.json').then(function (r) { return r.json(); })
        .then(function (j) { window.__GLYPHS = j; GL = j; return j; }).catch(function () { return null; });
    }
    function glyphGeom(ch, targetH) {
      if (!GL) return null;
      var g = GL[ch] || GL['أ'];
      if (!g) return null;
      var b = g.box, w = b[2] - b[0], h = b[3] - b[1];
      var k = Math.min(targetH / Math.max(1, h), targetH / Math.max(1, w));
      return { d: g.d, k: k, w: w * k, h: h * k, cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 };
    }
    function glyphPath(gm, cx, cy) {
      var p = new Path2D();
      var cxm = gm.cx, cym = gm.cy;
      p.addPath(new Path2D(gm.d), new DOMMatrix([gm.k, 0, 0, -gm.k, cx - gm.k * cxm, cy + gm.k * cym]));
      return p;
    }

    function buildGlyphLayer() {
      try {
        if (!window.TraceInk || !S) return;
        var gm = glyphGeom(gch, box * 0.92);
        if (!gm) { loadGlyphs().then(function (g) { if (g) { glyphMask = null; draw(); } }); return; }
        glyphK = cv.width / S;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.scale(glyphK, glyphK);
        ctx.fillStyle = '#000';
        ctx.fill(glyphPath(gm, S / 2, S / 2));
        ctx.restore();
        glyphMask = TraceInk.maskFromCanvas(cv); inkDotsCache = null;
        glyphCv = true;
        window.__inkDbg = { mask: !!glyphMask, ink: glyphMask && glyphMask.ink, S: S, gch: gch,
          box: glyphMask && [glyphMask.x0, glyphMask.y0, glyphMask.x1, glyphMask.y1],
          parts: (TraceInk.parts(glyphMask) || []).map(function (pp) { return { a: pp.area, x: Math.round(pp.cx), y: Math.round(pp.cy) }; }) };
      } catch (eBG) { glyphMask = null; glyphCv = null; window.__inkErr = String(eBG); }
    }

    /* تقدّم المقبض: النقطة الجاية بتتعلّم لو الإصبع قرب منها */
    function advance() {
      ensureGuideFor(gch);
      if (!gPath) buildGuide();
      if (!gPath) return;
      /* الحبر بيتقاس على الشوط اللي بيتكتب دلوقتي — مش على كل حبر الحرف */
      if (_rawSi !== si) { _raw = []; _rawSi = si; _lastAdvPt = null; }
      try { if (inkBlocks()) return; } catch (eSh) {}
      /* v1044: الحبر ما يكتبش gIdx خالص — الكاتب الوحيد هو advanceIndex في مسار المؤشر */
      var _cur = _raw.length ? _raw[_raw.length - 1] : null;
      if (_cur) _lastAdvPt = _cur;
      advanceIndex(_cur || [0, 0], 0, true);
    }

    function draw() {
      var pct = 0;
      try { advance(); } catch (eAdv) {}
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      /* الحرف الحقيقي من مسار SVG — هو المرجع، مفيش كتل */
      try {
        var gmD = glyphGeom(gch, box * 0.92);
        if (!gmD) { loadGlyphs().then(function (g) { if (g) draw(); }); }
        else { if (!gPath) buildGuide(); if (!glyphMask) buildGlyphLayer(); ctx.save();
          var gw = Math.max(10, S * 0.085);              /* عرض المجرى */
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          if (window.__guideSrc === 'shater' && gPath && gPath.length > 1) {
            /* كل خطوة من مسارات شاطر = مجرى محفور لوحده */
            var byC = {};
            gPath.forEach(function (o) { (byC[o.c] = byC[o.c] || []).push(o.p); });
            Object.keys(byC).forEach(function (ci) {
              var pp = byC[ci];
              var mk = function () {
                ctx.beginPath(); ctx.moveTo(pp[0][0], pp[0][1]);
                for (var i3 = 1; i3 < pp.length; i3++) ctx.lineTo(pp[i3][0], pp[i3][1]);
                if (pp.length < 2) ctx.lineTo(pp[0][0] + 0.01, pp[0][1]);
              };
              /* همزة «أ/إ/آ» = أول ضربة: مجراها أرفع (٦٢٪) عشان تبان خطاف مفتوح مش بلوبة مقفولة */
              var _isHamzaComp = ('\u0623\u0625\u0622'.indexOf(gch) >= 0 && String(ci) === '0');
              var _gw = _isHamzaComp ? gw * 0.62 : gw;
              mk(); ctx.strokeStyle = '#d3c09b'; ctx.lineWidth = _gw; ctx.stroke();
              mk(); ctx.strokeStyle = '#efe2c6'; ctx.lineWidth = _gw * 0.72; ctx.stroke();
            });
            window.__grooves = Object.keys(byC).length;
          } else {
            ctx.strokeStyle = '#d3c09b'; ctx.lineWidth = gw;          /* الحافة */
            ctx.stroke(glyphPath(gmD, S / 2, S / 2));
            ctx.strokeStyle = '#efe2c6'; ctx.lineWidth = gw * 0.72;   /* السطح الغاطس */
            ctx.stroke(glyphPath(gmD, S / 2, S / 2));
          }
          ctx.restore(); }
      } catch (eGD) {}
      var SKIP_BLOCKS = true;
      /* مفيش نص مرجعي تحت المسار — محرّك واحد: كل حاجة من مسارات (fillText اتشال) */
      var lw = Math.max(5, box * 0.09);         /* لين ٩٪ — العمود يبان قلم مش كبسولة */
      var lwInk = Math.max(4, box * 0.075);     /* حبر ٧.٥٪ */
      var lwEdge = Math.max(6, box * 0.11);     /* حافة ١١٪ */
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      /* المسار كله: قناة فاتحة + حافة */
      strokes.forEach(function (s, k) {
        if (SKIP_BLOCKS) return;
        if (s.dot) return;
        /* علامة قصيرة (همزة/نقطة/شدة): دايرة واضحة بدل خط رفيع */
        if (s.len < 22) {
          var mc = u2p(s.pts[Math.floor(s.pts.length / 2)]);
          var mr = Math.max(8, kFit * 9);
          var mdone = k < si;
          ctx.beginPath(); ctx.arc(mc[0], mc[1], mr, 0, Math.PI * 2);
          ctx.fillStyle = mdone ? color : '#F6EEDD'; ctx.fill();
          ctx.lineWidth = Math.max(2.5, kFit * 2); ctx.strokeStyle = mdone ? '#fff' : '#E0D2B8'; ctx.stroke();
          if (!mdone && k === si) {
            ctx.beginPath(); ctx.arc(mc[0], mc[1], mr * 1.45, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(63,163,77,.45)'; ctx.lineWidth = Math.max(2, kFit * 1.6); ctx.stroke();
          }
          return;
        }
        var p0 = u2p(s.pts[0]);
        /* العلامة (همزة/مدّة) بتترسم أرفع من الحرف — عشان تبان خطاف مش بلوك */
        /* الهمزة أرفع من العمود (٧٪) عشان تبان خطاف مش بلوبة */
        var isHamzaStroke = (k === strokes.length - 1) && '\u0623\u0625\u0622\u0624\u0626'.indexOf(gch) >= 0 && k > 0;
        var lwS = isHamzaStroke ? Math.max(4, box * 0.07) : lw;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
        for (var i = 1; i < s.pts.length; i++) { var p = u2p(s.pts[i]); ctx.lineTo(p[0], p[1]); }
        ctx.lineWidth = lwEdge; ctx.strokeStyle = '#E0D2B8'; ctx.stroke();
        ctx.lineWidth = lwS; ctx.strokeStyle = lanePaint(); ctx.stroke();
        /* اللي عدّى بيتلوّن */
        var upTo = (k < si) ? s.pts.length - 1 : (k === si ? idx : -1);
        if (upTo > 0) {
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
          for (var j = 1; j <= upTo; j++) { var q = u2p(s.pts[j]); ctx.lineTo(q[0], q[1]); }
          ctx.lineWidth = lwInk; ctx.strokeStyle = inkPaint(); ctx.stroke();
          /* حافة غامقة رفيعة تحت الحبر — عمق من غير خط لمعة في النص */
          ctx.save(); ctx.lineWidth = Math.max(1.2, lwInk * 0.10);
          ctx.strokeStyle = 'rgba(90,50,30,.10)';
          ctx.translate(0, lwInk * 0.40); ctx.stroke(); ctx.restore();
        }
        /* نقط صغيرة للباقي */
        if (k === si && !s.mark) {
          /* تلميح المسار الباقي زي شاطر: ٤px #9C8B70 منقّط — بنعيد تقسيم المسار عشان الخط المستقيم (نقطتين) يبان منقّط */
          var restPx = [];
          for (var m = idx; m < s.pts.length - 1; m++) {
            var q1 = u2p(s.pts[m]), q2 = u2p(s.pts[m + 1]);
            var segL = Math.sqrt(Math.pow(q2[0] - q1[0], 2) + Math.pow(q2[1] - q1[1], 2));
            var nSeg = Math.max(1, Math.ceil(segL / 4));
            for (var t2 = 0; t2 < nSeg; t2++) restPx.push([q1[0] + (q2[0] - q1[0]) * t2 / nSeg, q1[1] + (q2[1] - q1[1]) * t2 / nSeg]);
          }
          var qEnd = u2p(s.pts[s.pts.length - 1]); restPx.push(qEnd);
          if (restPx.length > 1) {
            ctx.save();
            ctx.beginPath(); ctx.moveTo(restPx[0][0], restPx[0][1]);
            for (var m3 = 1; m3 < restPx.length; m3++) ctx.lineTo(restPx[m3][0], restPx[m3][1]);
            ctx.setLineDash([2, 11]); ctx.lineWidth = 4; ctx.strokeStyle = '#9C8B70';
            ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
          }
        }
      });
      /* النقط (نقطة الحرف) — لما مسارات شاطر شغالة، النقط بقت في gPath نفسها */
      if (window.__guideSrc !== 'shater') strokes.forEach(function (s, k) {
        if (!s.dot) return;
        if (k > si) return;   /* النقطة بتظهر لما يبقى دورها */
        var c = u2p(s.dot);
        var done = k < si;
        var rr = Math.max(7, kFit * 9);
        ctx.beginPath(); ctx.arc(c[0], c[1], rr, 0, Math.PI * 2);
        ctx.fillStyle = done ? color : 'rgba(31,184,76,.18)'; ctx.fill();
        ctx.lineWidth = Math.max(2, kFit * 1.4); ctx.strokeStyle = done ? '#fff' : '#1FB84C'; ctx.stroke();
      });
      /* حبر الطفل: خط إصبعه — لازم يشوفه وهو بيسحب */
      try {
        if (inkPts && inkPts.length > 1) {
          var gmC = glyphGeom(gch, box * 0.92);
          ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
          /* الـpolygon نفسه جوّه المجرى — مفيش كليب */
          /* زي شاطر: مفيش قصّ — خط تخين ملوّن، والنقط اللي الإصبع عدّى جنبها بتتعلّم */
          /* v1048: عرض الحبر مطابق لعرض مجرى كل جزء (الهمزة أرفع من العمود فالحبر ما يطلعش برّاها) */
          var seg = [];
          var gwBase = Math.max(10, S * 0.085);
          var hwFor = function (ci) {
            var cGw = isHamzaComp(ci) ? gwBase * 0.62 : gwBase;
            return Math.max(3, (cGw * 0.72) / 2 - 0.8);
          };
          var hw = hwFor(-1);
          /* الحبر شكل ممتلئ (polygon) بعرض المجرى بالظبط — من غير كاب ولا join */
          var flush = function (compId) {
            var hwc = (compId !== undefined) ? hwFor(compId) : hw;
            if (seg.length > 1) {
              var Lp = [], Rp = [], i, a, b, dx, dy, dl, nx, ny;
              for (i = 0; i < seg.length; i++) {
                a = seg[Math.max(0, i - 1)]; b = seg[Math.min(seg.length - 1, i + 1)];
                dx = b[0] - a[0]; dy = b[1] - a[1]; dl = Math.sqrt(dx * dx + dy * dy) || 1;
                /* الأطراف بتضمر: الكورنر مايبرزش برّه المجرى عند الوصلة والنقطة */
                var sc = 1;
                /* أي كورنر حاد (لفّة > ٦٠°) بيضمر كمان عشان مايبرزش برّه المجرى */
                if (i > 0 && i < seg.length - 1) {
                  var a1 = seg[i][0] - seg[i - 1][0], b1 = seg[i][1] - seg[i - 1][1];
                  var a2 = seg[i + 1][0] - seg[i][0], b2 = seg[i + 1][1] - seg[i][1];
                  var l1 = Math.sqrt(a1 * a1 + b1 * b1) || 1, l2 = Math.sqrt(a2 * a2 + b2 * b2) || 1;
                  var cs = (a1 * a2 + b1 * b2) / (l1 * l2);
                  if (cs < 0.5) sc = Math.min(sc, 0.55);
                }
                nx = -dy / dl * hwc * sc; ny = dx / dl * hwc * sc;
                Lp.push([seg[i][0] + nx, seg[i][1] + ny]);
                Rp.push([seg[i][0] - nx, seg[i][1] - ny]);
              }
              ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]);
              for (i = 1; i < Lp.length; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
              for (i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
              ctx.closePath(); ctx.fillStyle = '#3f9d55'; ctx.fill();
              /* أطراف مدوّرة جوّه المجرى (نصف القطر = نصف العرض) */
              var e0 = seg[0], e1 = seg[seg.length - 1];
              ctx.beginPath(); ctx.arc(e0[0], e0[1], hwc, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(e1[0], e1[1], hwc, 0, Math.PI * 2); ctx.fill();
              window.__inkPx = (window.__inkPx || 0) + 1;
              window.__trail = (window.__trail || 0) + seg.length;
            }
            seg = [];
          };
          /* الحبر على المسار ورا المقبض — مش من الإصبع */
          if (gPath && gIdx > 0) {
            var curC = gPath[0].c, seg2 = [];
            for (var gi = 0; gi < gIdx && gi < gPath.length; gi++) {
              if (gPath[gi].c !== curC) { seg = seg2.slice(); flush(curC); seg2 = []; curC = gPath[gi].c; }
              seg2.push(gPath[gi].p);
            }
            /* الحبر يوصل لمركز المقبض — بس لو نفس الجزء (ممنوع شريط بين جزئين) */
            if (gIdx < gPath.length && seg2.length && gPath[gIdx].c === gPath[gIdx - 1].c) seg2.push(gPath[gIdx].p);
            seg = seg2.slice(); flush(curC);
          }
          /* النقط اللي المسار عدّاها: دايرة حبر في المركز */
          try {
            var dotIdx = {};
            gPath.forEach(function (o, oi) { if (o.dot && oi < gIdx) dotIdx[oi] = o; });
            Object.keys(dotIdx).forEach(function (oi) {
              var dp = dotIdx[oi].p;
              ctx.beginPath(); ctx.arc(dp[0], dp[1], hwFor(dotIdx[oi].c), 0, Math.PI * 2);
              ctx.fillStyle = '#3f9d55'; ctx.fill();
            });
          } catch (eDk) {}
          ctx.restore();
        }
      } catch (eIPd) {}
      /* نقاط التتبع جوه الحبر — من assets/glyph-dots.json */
      try {
        var gmP = glyphGeom(gch, box * 0.92);
        var comps = dotsFor(gch);
        if (!comps) { loadDots().then(function (d) { if (d) draw(); }); }
        else {
          if (!gPath) buildGuide();
          if (gPath) {
            var rDot = Math.max(2.5, S * 0.011), coveredN = 0, lastDot = null;
            gPath.forEach(function (o, oi) {
              var p = o.p, passedDot = oi < gIdx;
              if (passedDot) { coveredN++; dotTick(); return; }   /* تكة + هزة مع كل نقطة بتعدّي */
              /* النقط ماتتراكبش: لو أقرب من قطرها، اتخطّى */
              if (lastDot && Math.hypot(p[0] - lastDot[0], p[1] - lastDot[1]) < rDot * 2.6) return;
              lastDot = p;
              ctx.beginPath(); ctx.arc(p[0], p[1], rDot, 0, Math.PI * 2);
              ctx.fillStyle = '#b39a6e'; ctx.fill();   /* بني غامق — يبان على البيج */
            });
            /* المقبض: سهم أخضر في اتجاه المسار (زي شاطر) */
            if (gIdx < gPath.length) {
              var hp = gPath[gIdx].p;
              if (window.__guideSrc === 'shater') {
                /* حلقة إرشاد ناعمة حوالين السهم لو الطفل لمس برّه المجرى */
                if (_outFlashUntil > Date.now()) {
                  ctx.save();
                  ctx.beginPath(); ctx.arc(hp[0], hp[1], Math.max(14, S * 0.055), 0, Math.PI * 2);
                  ctx.strokeStyle = 'rgba(31,184,76,0.55)'; ctx.lineWidth = 3; ctx.stroke();
                  ctx.restore();
                }
                var pa = gPath[gIdx > 0 ? gIdx - 1 : 0].p, pb = gPath[gIdx > 0 ? gIdx : Math.min(1, gPath.length - 1)].p;
                var ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
                if (!isFinite(ang)) ang = 0;
                var asz = Math.max(7, S * 0.030);
                ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(ang);
                ctx.beginPath(); ctx.moveTo(asz, 0); ctx.lineTo(-asz * 0.75, asz * 0.8); ctx.lineTo(-asz * 0.75, -asz * 0.8); ctx.closePath();
                ctx.fillStyle = '#1FB84C'; ctx.fill();
                ctx.lineWidth = Math.max(1.5, S * 0.006); ctx.strokeStyle = '#fff'; ctx.stroke();
                ctx.restore();
              } else {
                var hR = Math.max(6, S * 0.085 * 0.72 * 0.35);
                ctx.beginPath(); ctx.arc(hp[0], hp[1], hR, 0, Math.PI * 2);
                ctx.strokeStyle = '#1FB84C'; ctx.lineWidth = Math.max(2.5, S * 0.010); ctx.stroke();
                ctx.beginPath(); ctx.arc(hp[0], hp[1], Math.max(4, S * 0.017), 0, Math.PI * 2);
                ctx.fillStyle = '#1FB84C'; ctx.fill();
              }
            }
            window.__dotCount = gPath.length; window.__coveredCount = coveredN;
          }
        }
      } catch (eDT) {}
      /* التقدّم والعدّاد من نفس مصدر الحالة: gIdx على مسار شاطر */
      try {
        if (window.__guideSrc === 'shater' && gPath && gPath.length) {
          pct = Math.round(100 * gIdx / gPath.length);
          if (won) pct = 100;
          try { barFill.style.width = pct + '%'; } catch (eBf) {}
          var lastOf = {}; gPath.forEach(function (o, oi) { lastOf[o.c] = oi; });
          var doneC = 0; Object.keys(lastOf).forEach(function (cc) { if (gIdx > lastOf[cc]) doneC++; });
          if (doneC !== si) { si = doneC; try { if (typeof opts.onStroke === 'function') opts.onStroke(si); } catch (eOs) {} }
          var totalC = Object.keys(lastOf).length;
          /* سحبة واحدة تخلّص: آخر ٨٪ من المسار كفاية */
          var _nearEnd = gIdx >= (gPath.length - Math.max(2, Math.round(gPath.length * 0.08)));
          /* v1041: الحرف ما يخلصش غير لما كل الضربات تخلص (doneC == totalC). */
          if (doneC >= totalC && _nearEnd && !won) { try { finishLetter(); } catch (eFl) {} }
        }
      } catch (ePc) {}
      try { cv.setAttribute('data-progress', String(pct)); cv.setAttribute('data-stroke', String(si)); } catch (e) {}
    }

    /* ===== حس حركي + صوت من مواضعهم الحقيقية (مفيش هاندلر عام) ===== */
    var _lastHap = 0;
    function haptic(pat) { try { if (navigator && navigator.vibrate) navigator.vibrate(pat); } catch (eH) {} }
    function soundOn() { try { return !(window.App && App.state && App.state.sound === false); } catch (eS) { return true; } }
    function dotTick() {
      var now = Date.now();
      if (now - _lastHap < 80) return;      /* مفيش رجّة مستمرة */
      _lastHap = now;
      haptic(6);
      try { if (soundOn() && window.Sound && Sound.sfx) { (Sound.sfx.popDot || Sound.sfx.pop).call(Sound.sfx); } } catch (eT) {}
    }
    function tick() { haptic([12, 20, 12]); try { if (soundOn() && window.Sound && Sound.sfx) { (Sound.sfx.popEnd || Sound.sfx.pop).call(Sound.sfx); } } catch (e) {} }

    var _firedFor = -1;
    function completeStroke() {
      if (_firedFor === si) return;   /* ضربة واحدة = نداء واحد، مهما تكرر الحدث */
      _firedFor = si;
      tick();
      if (window.__guideSrc === 'shater') return;   /* si وnهاية الحرف ملك draw في وضع شاطر */
      si++; idx = 0;
      try { if (typeof opts.onStroke === 'function') opts.onStroke(si, strokes.length); } catch (eOS) {}
      if (si >= strokes.length) return finishLetter();
      draw();
      armHint();
    }

    function finishLetter() {
      if (won) return;
      won = true; grab = false;
      /* الشريط بيتقفل ١٠٠٪ لما الحرف يخلص — كان بيقف عند ٩٠–٩٣٪
         لأن الإكمال محسوب من آخر ٨٪ من المسار */
      try { cv.setAttribute('data-progress', '100'); if (barFill) barFill.style.width = '100%'; } catch (eP100) {}
      haptic([25, 40, 25]);
      draw();
      try { wrap.classList.add('gt-won'); } catch (e) {}
      /* v1046: البوّابة بتتحسب من حالة الكارت فورًا — مش مستنية كليب المدح */
      try { if (typeof opts.onWon === 'function') opts.onWon(); } catch (eWn) {}
      try { if (window.App && App.confetti) App.confetti(24); } catch (e1) {}
      /* مفيش نجمة هنا: النجمة مصدرها الوحيد awardDone عند نهاية الدرس.
         السطر ده كان بيدي +١ مع الكتابة، فدرس الحرف الكامل كان بيدي +٢. */
      try { if (window.Sound && Sound.sfx && Sound.sfx.win) Sound.sfx.win(); } catch (e3) {}
      /* v1014: كان المدح بيتعمل وبعديه فورًا onDone → الكارت بيتخفي والسطر
         بيتولد جوّه كارت display:none (٠×٠). الطفل مبيشوفش المدح خالص.
         دلوقتي: المدح الأول، والانتقال بعد ما الكليب يخلص (بسقف ٢.٦ث). */
      var _advanced = false;
      var _adv = function () {
        if (_advanced) return; _advanced = true;
        try { if (typeof opts.onDone === 'function') opts.onDone(); } catch (e5) {}
      };
      try {
        if (window.Praise && Praise.after) Praise.after(_adv, 2600);
        else { try { if (window.Praise && Praise.show) Praise.show(); } catch (e4) {} _adv(); }
      } catch (e4b) { _adv(); }
      head.textContent = isDigit ? 'برافو! كتبت الرقم' : 'برافو! كتبت الحرف';
    }

    var hintCalls = 0, lastDown = null;
    function sayHint() {
      hintCalls++;
      if (hinted) return;
      hinted = true;
      try { if (window.Voice && Voice.play) Voice.play('praise-generic-2', {}); } catch (e) {}
    }

    function armHint() {
      if (hintTimer) clearTimeout(hintTimer);
      hintTimer = null;   /* شاطر مفيش عندها تلميح تلقائي — سكوت */
    }

    /* أقرب نقطة على المسار في نافذة [idx .. cum+lookahead] */
    function best(qx, qy) {
      var st = strokes[si];
      if (!st || st.dot) return null;
      var cum = st.cum, lim = cum[idx] + tolLook(st);
      /* v985: idx ممكن يعدي آخر نقطة (بعد completeStroke أو بعد إعادة بناء الشوط)،
         فـ st.pts[bi] يبقى undefined وu2p تقرأ p[0] من undefined → TypeError
         في كل حركة إصبع (١٠ أخطاء في الكونسول). بنحصر bi جوّه النقط. */
      if (!st.pts || !st.pts.length) return null;
      var bi = Math.max(0, Math.min(st.pts.length - 1, idx)), bd = 1e9;
      for (var i = Math.max(0, Math.min(st.pts.length - 1, idx)); i < st.pts.length; i++) {
        /* بنسمح دايمًا بالنقط الـ٨ اللي بعدنا حتى لو المسافة كبيرة (حروف شاطر متباعدة النقط) */
        if (cum[i] > lim && i > idx + 8) break;
        var p = u2p(st.pts[i]);
        var dd = Math.abs(p[0] - qx) + Math.abs(p[1] - qy);
        if (dd < bd) { bd = dd; bi = i; }
      }
      var bp = st.pts[bi];
      if (!bp) return null;
      var bpp = u2p(bp);
      return { i: bi, dist: unit(Math.sqrt(Math.pow(bpp[0] - qx, 2) + Math.pow(bpp[1] - qy, 2))) };
    }

    window.__tgVer = 'shape-sim-1';
    window.__traceDev = function () { return { path: +refDev().toFixed(3), trail: +_trailDev.toFixed(3), chord: Math.round(_trailChord || 0), sd: +_sdLast.toFixed(3), g: gch }; };
    function pos(e) {
      var r = cv.getBoundingClientRect();
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      /* إحداثيات الكانفس الداخلية (S) مش CSS — الكانفس بيتعرض بمقاس مختلف */
      var kx = S / (r.width || S), ky = S / (r.height || S);
      return [(t.clientX - r.left) * kx, (t.clientY - r.top) * ky];
    }

    function down(e) {
      if (won) return;
      e.preventDefault();
      var p = pos(e);
      downAt = Date.now(); downPt = p; travelled = 0; dotPending = false;
      _lastGuideP = p;
      _prevGuideP = null;
      ensureGuideFor(gch);
      try { resetTrail(); } catch (eRT) {}
      _raw = [[p[0], p[1]]]; _lastAdvPt = null; _rawSi = si;
      lastDown = [Math.round(p[0]), Math.round(p[1])];

      /* v1048: مسار شاطر — ممنوع البدء برّه المجرى.
         الإصبع لازم يلمس جوّه المجرى عند السهم الأخضر عشان يبدأ يكتب. */
      if (window.__guideSrc === 'shater' && gPath && gPath.length) {
        var _st0 = gStrokes[curStroke];
        var _hp0 = gPath[Math.min(gIdx, gPath.length - 1)].p;
        var _dHandle = Math.hypot(p[0] - _hp0[0], p[1] - _hp0[1]);
        var _startTol = _st0 ? grooveTol(_st0.c, 1.35) : Math.max(12, S * 0.055);
        var _insideStart = (_dHandle <= _startTol) || (isInsideCurrentGroove(p, 1.15) && _dHandle <= _startTol * 1.45);
        if (_insideStart) {
          _inGroove = true;
          _prevGuideP = p;
          try { inkPts.push(null); inkPts.push([p[0], p[1]]); window.__touch = window.__touch || {down:0,move:0,up:0,pts:0}; window.__touch.down++; window.__touch.pts = inkPts.length; } catch (eIP0) {}
          guideStep(p);
          try { draw(); } catch (eDr0) {}
        } else {
          _inGroove = false;
          _outFlashUntil = Date.now() + 450;
          try { window.__outOfGrooveCount = (window.__outOfGrooveCount || 0) + 1; } catch (eOG0) {}
          try { draw(); } catch (eDrOut) {}
          setTimeout(function () { try { draw(); } catch (eDrOut2) {} }, 470);
          return;
        }
      } else {
        try { inkPts.push(null); inkPts.push([p[0], p[1]]); window.__touch = window.__touch || {down:0,move:0,up:0,pts:0}; window.__touch.down++; window.__touch.pts = inkPts.length; try { draw(); } catch (eDr0) {} } catch (eIP) {}
      }

      var st = strokes[si];
      /* v993: لو si عدّى آخر شوط، st.pts[idx] بيبقى undefined وده كان بيرمي
         TypeError في الكونسول مع أول دوسة بعد اكتمال الحرف */
      if (!st) return;
      var _sp = st.dot || st.pts[idx];
      if (!_sp) return;
      var cur = u2p(_sp);
      var d0 = unit(Math.sqrt(Math.pow(cur[0] - p[0], 2) + Math.pow(cur[1] - p[1], 2)));
      if (d0 <= tolGrab(st)) {
        /* النقطة والعلامة القصيرة (همزة/شدة): دوسة واحدة بس — السحب عبرها ما بيكمّلهم */
        if (st.dot || st.len < 14) { dotPending = true; return; }
        grab = true; lastPt = p;
        if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
      } else {
        var _snapped = false;
        if (window.__guideSrc === 'shater' && _inGroove && gPath && gPath.length) {
          _snapped = true; grab = true; lastPt = p;
        }
        if (!_snapped && window.__guideSrc !== 'shater') sayHint();
      }
    }

    function move(e) {
      if (won) return;
      try { var _r0 = pos(e); if (_r0 && _raw.length < 600) _raw.push([_r0[0], _r0[1]]); } catch (eR0) {}
      /* v1048: في وضع المجرى — ممنوع الكتابة أو التقدّم برّه المجرى نهائيًا */
      if (window.__guideSrc === 'shater' && gPath && gPath.length) {
        e.preventDefault();
        if (!_inGroove) return;
        var _mp = pos(e);
        if (!isInsideCurrentGroove(_mp, 1.25)) {
          _inGroove = false;
          _prevGuideP = null;
          grab = false;
          _outFlashUntil = Date.now() + 450;
          try { window.__outOfGrooveCount = (window.__outOfGrooveCount || 0) + 1; } catch (eOG1) {}
          try { draw(); } catch (eDr1) {}
          setTimeout(function () { try { draw(); } catch (eDr2) {} }, 470);
          return;
        }
        try {
          inkPts.push([_mp[0], _mp[1]]);
          window.__touch = window.__touch || {down:0,move:0,up:0,pts:0};
          window.__touch.move++; window.__touch.pts = inkPts.length;
          guideStep(_mp);
          if (Date.now() - moveT > 16) { moveT = Date.now(); try { draw(); } catch (eDr) {} }
        } catch (eIP2) {}
        return;
      }
      try { var _mp0 = pos(e); inkPts.push([_mp0[0], _mp0[1]]); window.__touch = window.__touch || {down:0,move:0,up:0,pts:0}; window.__touch.move++; window.__touch.pts = inkPts.length;
        /* السحب الموجّه: النقطة بتتقدم على مسارها بالترتيب */
        var _moved = guideStep(_mp0);
        if (Date.now() - moveT > 16) { moveT = Date.now(); try { draw(); } catch (eDr) {} }
      } catch (eIP2) {}
      if (dotPending) {
        var pd = pos(e);
        if (Math.sqrt(Math.pow(pd[0] - downPt[0], 2) + Math.pow(pd[1] - downPt[1], 2)) > DOT_TRAVEL * kFit) dotPending = false;
        return;
      }
      if (!grab) return;
      e.preventDefault();
      var p = pos(e);
      /* استيفاء كل ٣ وحدات — عشان السحب السريع ما يقطعش المنحنى */
      var stepPx = Math.max(2, 3 * kFit);
      var dx = p[0] - lastPt[0], dy = p[1] - lastPt[1];
      var len = Math.sqrt(dx * dx + dy * dy);
      var n = Math.max(1, Math.ceil(len / stepPx));
      for (var k = 1; k <= n; k++) {
        var q = [lastPt[0] + dx * k / n, lastPt[1] + dy * k / n];
        var b = best(q[0], q[1]);
        if (!b) break;
        if (b.dist > tolRel(strokes[si])) { grab = false; draw(); return; }
        if (b.dist > tolAdv(strokes[si])) continue;
        var st = strokes[si];
        if (b.i > idx) idx = b.i;
        /* خلاص لو الطفل غطّى ٩٠٪ من الشوط — مش لازم آخر ٣ نقط بالحرف.
           الباء كانت بتقف عند ٩٢٪ و«التالي» مقفول. */
        if ((st.len - st.cum[idx]) <= tolDone(st) || (st.len > 0 && (st.cum[idx] / st.len) >= 0.90)) { lastPt = p; completeStroke(); return; }
      }
      lastPt = p;
      draw();
    }

    function up(e) {
      if (e && e.preventDefault) e.preventDefault();
      _inGroove = false;
      _prevGuideP = null;
      try { window.__touch = window.__touch || {down:0,move:0,up:0,pts:0}; window.__touch.up++; } catch (eTU) {}
      /* في وضع مسار شاطر: المجرى هو المصدر الوحيد — ممنوع تجاوز المجرى بـscoreMask */
      try {
        if (window.__guideSrc !== 'shater' && window.TraceInk && glyphMask && inkPts.length > 6) {
          var _v = TraceInk.scoreMask(glyphMask, inkPts);
          window.__inkDbg = Object.assign(window.__inkDbg || {}, { pts: inkPts.length, sample: inkPts.slice(0, 4), v: _v });
          window.__inkVerdict = _v;
          if (_v && _v.ok) { inkPts = []; finishLetter(); return; }
        }
      } catch (eIV) {}
      if (dotPending) {
        dotPending = false;
        var dur = Date.now() - downAt;
        if (dur <= DOT_MS) { completeStroke(); return; }
      }
      grab = false; draw();
      armHint();
      /* محاولة ناقصة = الطفل رفع إيده قبل ما يكمّل الحرف (مفيش نجاح) */
      try { if (!won) gtIncomplete(); } catch (eInc) {}
    }

    /* تشخيص للـQA: حالة المسار الحالية */
    try {
      GuidedTrace.state = function () {
          var st = strokes[si] || { len: 0, cum: [0], pts: [] };
          return { si: si, idx: idx, grab: grab, won: won, strokes: strokes.length,
                   cov: Math.round((st.cum[Math.min(idx, st.cum.length - 1)] / (st.len || 1)) * 100),
                   tol: Math.round(tolGrab(st)), lastDown: lastDown, hintCalls: hintCalls };
      };
      GuidedTrace.point = function (u) { var p = u2p(u); var r = cv.getBoundingClientRect(); return [r.left + p[0], r.top + p[1]]; };
      GuidedTrace.box = function () { var r = cv.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
    } catch (eGT) {}
    try { window.__gtDebug = function () { return { si: si, idx: idx, grab: grab, won: won, strokes: strokes.length, pts: strokes[si] ? strokes[si].pts.length : 0, len: strokes[si] ? Math.round(strokes[si].len) : 0, cum: strokes[si] ? Math.round(strokes[si].cum[idx]) : 0 }; }; } catch (eGD) {}
    /* تحويل إحداثيات مسار الحرف (مربع ١٠٠×١٠٠) لإحداثيات الصفحة — للـQA
       وأي أداة بترسم المسار الصح بدل ما تخمّن المقياس. */
    try {
      window.__gtPoint = function (u) { var p = u2p(u); var r = cv.getBoundingClientRect(); return [r.left + p[0], r.top + p[1]]; };
      window.__gtBox = function () { var r = cv.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
      window.__gtPath = function () { if (!gPath) buildGuide(); return gPath ? gPath.map(function (o) { var r = cv.getBoundingClientRect(); var kx = (r.width || S) / S, ky = (r.height || S) / S; return [r.left + o.p[0] * kx, r.top + o.p[1] * ky]; }) : null; };
      window.__guidePath = function () {
        try { if (!gPath) buildGuide(); } catch (eGP) {}
        var out = {};
        (gPath || []).forEach(function (g) { (out[g.c] = out[g.c] || []).push([g.p[0], g.p[1]]); });
        return out;
      };
      window.__gtState = function () { return { src: window.__guideSrc || null, dots: gPath ? gPath.length : 0, S: S, dpr: dpr, kFit: +kFit.toFixed(3), B: B, cv: [cv.width, cv.height], css: [cv.style.width, cv.style.height], prog: cv.getAttribute('data-progress'), touch: window.__touch || null, inkV: window.__inkVerdict || null }; };
    } catch (eGP) {}
    cv.addEventListener('pointerdown', down, { passive: false });
    cv.addEventListener('pointermove', move, { passive: false });
    cv.addEventListener('pointerup', up, { passive: false });
    cv.addEventListener('pointercancel', up, { passive: false });

    try {
      if (window.ResizeObserver) {
        var _roRaf = 0;
        var _ro = new ResizeObserver(function () {
          if (_roRaf) return;
          _roRaf = requestAnimationFrame(function () { _roRaf = 0; fit(); });
        });
        _ro.observe(stage); _ro.observe(wrap);
      }
    } catch (eR) {}
    /* قياس تاني بعد ما اللّيأوت يستقر — أول قياس بييجي والكارت لسه مش متقاس */
    try { requestAnimationFrame(function () { fit(); requestAnimationFrame(fit); }); } catch (eF) {}
    setTimeout(fit, 30); setTimeout(fit, 200);
    setTimeout(buildGlyphLayer, 60);
    window.__inkBuild = buildGlyphLayer;
    window.addEventListener('resize', function () { setTimeout(fit, 60); });

    /* «امسح»: بينضّف اللوحة ويرجّع التقدّم لصفر ويقفل «التالي» تاني */
    wrap.__reset = function () {
      try { won = false; grab = false; si = 0; idx = 0; hinted = false; dotPending = false; lastPt = null; } catch (e0) {}
      /* v1045: حالة مسار شاطر لازم تتصفّر كمان — قبل كده كانت gIdx بتفضل في الآخر،
         فالكارت بيرجع مرسوم والخطوة بتفتح محلولة بعد «ابدأ من جديد» */
      try { gIdx = 0; curStroke = 0; gPassed = []; _inGroove = false; _outFlashUntil = 0; _prevGuideP = null; _guideStroke = -1; _lastGuideP = null; inkPts = []; resetTrail(); publishIdx(); } catch (e0b) {}
      try { ctx.clearRect(0, 0, cv.width, cv.height); } catch (e1) {}
      try { wrap.classList.remove('gt-won'); } catch (e2) {}
      try { head.textContent = opts.title || 'علّم الحرف بإيدك'; } catch (e3) {}
      try { barFill.style.width = '0%'; cv.setAttribute('data-progress', '0'); cv.setAttribute('data-stroke', '0'); } catch (e4) {}
      try { if (typeof opts.onStroke === 'function') opts.onStroke(0, strokes.length); } catch (e5) {}
      try { if (typeof opts.onReset === 'function') opts.onReset(); } catch (e6) {}
      try { draw(); armHint(); } catch (e7) {}
    };
    /* واجهة الاختبار */
    wrap.__state = function () { return { si: si, idx: idx, won: won, grab: grab, progress: +cv.getAttribute('data-progress') || 0, strokes: strokes.length, totalW: totalW }; };
    wrap.__demo = function () { return strokes.map(function (s) { return s.dot ? 'dot' : s.pts.length + 'pts/' + Math.round(s.len); }); };
    /* مساعدات للاختبار: إحداثيات الشاشة لنقاط المسار */
    wrap.__pt = function (u) { var r = cv.getBoundingClientRect(); var p = u2p(u); return [r.left + p[0], r.top + p[1]]; };
    wrap.__pts = function (k) {
      var s = strokes[k]; if (!s) return [];
      if (s.dot) return [wrap.__pt(s.dot)];
      return s.pts.map(function (p) { return wrap.__pt(p); });
    };
    wrap.__count = function () { return strokes.length; };
    wrap.__mark = function (k) { var st = strokes[k]; return !!(st && (st.dot || st.mark || st.len < 22)); };

    /* مخرج للطفل اللي مش قادر يرسم: بعد ٣ محاولات ناقصة يظهر «كمّل من غير رسم».
       نفس منطق «قلتها ✓» في خطوة النطق: المخرج موجود، بس مش بديل عن النجاح —
       النجمة والمدح للرسم الكامل بس. */
    var gtTries = 0;
    var gtSkip = el('button', 'btn ghost sm gt-skip', 'كمّل من غير رسم ←');
    gtSkip.type = 'button';
    gtSkip.id = 'gtSkipBtn';
    gtSkip.setAttribute('data-testid', 'gtSkipBtn');
    gtSkip.style.display = 'none';
    gtSkip.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      gtSkip.style.display = 'none';
      try { cv.setAttribute('data-skipped', '1'); } catch (e1) {}
      try { cv.setAttribute('data-progress', '100'); } catch (e1b) {}
      try { wrap.classList.add('gt-won'); } catch (e1c) {}
      try { var _sw = document.querySelector('.steps'); if (_sw && _sw.__refresh) _sw.__refresh(); } catch (eRf) {}
      try { cv.setAttribute('data-traced', '0'); } catch (e2) {}
      try { window.__writeSkipped = { lesson: opts.guide || 'free', tries: gtTries, comp: 'guided' }; } catch (e3) {}
      if (typeof opts.onSkip === 'function') { try { opts.onSkip(); } catch (e4) {} }
      /* التقدّم من غير finishLetter(): مفيش نجمة ومفيش «برافو كتبت الحرف» */
      if (opts.onDone) setTimeout(function () { try { opts.onDone(); } catch (e5) {} }, 0);
    };
    wrap.appendChild(gtSkip);
    function gtIncomplete() {
      if (won) return;
      gtTries++;
      try { wrap.setAttribute('data-tries', String(gtTries)); } catch (e6) {}
      if (gtTries >= 3) gtSkip.style.display = '';
    }
    wrap.__gtSkip = gtSkip;
    armHint();
    return wrap;
  }

  window.GuidedTrace = GuidedTrace;
  window.GuidedData = { mergeStrokes: mergeStrokes, prep: prep };
})();
